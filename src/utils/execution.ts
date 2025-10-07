
import { Edge, Node } from 'reactflow'
import { ExecContext, FetchData, AIAgentData } from '@/types'
import { runChat } from '@/utils/llm'

function nextNodeFor(nodeId: string, edges: Edge[], nodes: Node[]) {
  const e = edges.find((ed) => ed.source === nodeId)
  if (!e) return null
  return nodes.find((n) => n.id === e.target) || null
}

async function runFetch(node: Node, ctx: ExecContext): Promise<ExecContext> {
  const data = node.data as FetchData
  const url = data.url
  try {
    const res = await fetch(url)
    const status = res.status
    const json = await res.json()
    return { ...ctx, data: json, _status: status }
  } catch (err: any) {
    return { ...ctx, _error: String(err) }
  }
}

function readAtPath(obj: any, path: string): any {
  let v = obj
  for (const seg of path.split('.')) {
    if (v && typeof v === 'object' && seg in v) v = v[seg]
    else return undefined
  }
  return v
}

function writeAtPath(obj: any, path: string, value: any) {
  const segs = path.split('.')
  const last = segs.pop()!
  let cur = obj
  for (const s of segs) {
    if (!cur[s] || typeof cur[s] !== 'object') cur[s] = {}
    cur = cur[s]
  }
  cur[last] = value
}

function safeJson(v: any) { try { return JSON.stringify(v, null, 2) } catch { return String(v) } }

async function runAIAgent(node: Node, ctx: ExecContext): Promise<ExecContext> {
  const conf = node.data as AIAgentData
  const inputPath = conf.inputPath || 'data'
  const outputPath = conf.outputPath || 'ai.output'
  const tpl = conf.promptTemplate || 'Summarize the following JSON for a quick preview: {{json}}'
  const source = readAtPath(ctx, inputPath)
  const jsonStr = safeJson(source)
  const prompt = tpl.replace('{{json}}', jsonStr)

  const result = await runChat({ model: conf.model || 'gpt-4o-mini', system: conf.system || 'You are concise.', prompt })

  const nextCtx = { ...ctx }
  if (result.ok) {
    writeAtPath(nextCtx, outputPath, result.text)
    Object.assign(node.data, { lastError: null, lastModel: result.model || null, lastTokenUsage: result.tokens || null, lastOutputPreview: result.text.slice(0,160) })
  } else {
    Object.assign(node.data, { lastError: result.error, lastModel: null, lastTokenUsage: null, lastOutputPreview: null })
    writeAtPath(nextCtx, outputPath, `ERROR: ${result.error}`)
  }
  return nextCtx
}

export async function runFromTrigger(trigger: Node, nodes: Node[], edges: Edge[]) {
  let ctx: ExecContext = { ...(trigger.data?.payload || {}) }
  let cur: Node | null = trigger
  const visited = new Set<string>()
  while (cur) {
    if (visited.has(cur.id)) break
    visited.add(cur.id)
    const kind = cur.data?.kind as string
    if (kind === 'fetch') ctx = await runFetch(cur, ctx)
    else if (kind === 'aiagent') ctx = await runAIAgent(cur, ctx)
    const nxt = nextNodeFor(cur.id, edges, nodes)
    cur = nxt
  }
  return ctx
}
