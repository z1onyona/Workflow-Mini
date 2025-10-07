
import React from 'react'
import { Node } from 'reactflow'
import { AIAgentData, FetchData, TableData, TriggerData } from '@/types'

export default function RightPanel({ selected, onUpdateNode, onRunFromTrigger, onTestFetch }:
  { selected: Node|null, onUpdateNode: (id:string, patch:any)=>void, onRunFromTrigger:(id:string)=>void, onTestFetch:(id:string)=>Promise<void> }) {
  return (
    <div className="panel right">
      <div className="section-title">Node Config</div>
      {!selected && <div className="card muted">Select a node to edit its settings.</div>}
      {selected && (
        <div className="card">
          <div style={{display:'flex', justifyContent:'space-between'}}>
            <div><span className="pill">ID</span> <code>{selected.id}</code></div>
            <div><span className="pill">Type</span> <strong>{String(selected.data?.kind)}</strong></div>
          </div>

          {selected.data?.kind==='trigger' && <TriggerCfg node={selected} onUpdateNode={onUpdateNode} onRunFromTrigger={onRunFromTrigger} />}
          {selected.data?.kind==='fetch' && <FetchCfg node={selected} onUpdateNode={onUpdateNode} onTestFetch={onTestFetch} />}
          {selected.data?.kind==='table' && <TableCfg node={selected} onUpdateNode={onUpdateNode} />}
          {selected.data?.kind==='aiagent' && <AICfg node={selected} onUpdateNode={onUpdateNode} />}
          {(selected.data?.kind==='findContact' || selected.data?.kind==='createContact' || selected.data?.kind==='updateContact') && (
            <div className="muted" style={{marginTop:10}}>Visual-only node. No configuration required.</div>
          )}
        </div>
      )}
    </div>
  )
}

function TriggerCfg({ node, onUpdateNode, onRunFromTrigger }:{ node:Node, onUpdateNode:(id:string,patch:any)=>void, onRunFromTrigger:(id:string)=>void }){
  const data = node.data as TriggerData
  const [payload, setPayload] = React.useState(JSON.stringify(data.payload, null, 2))
  return (
    <div style={{marginTop:12}}>
      <div className="section-title">Trigger</div>
      <label className="muted">Payload (JSON)</label>
      <textarea className="textarea" rows={10} value={payload} onChange={e=>setPayload(e.target.value)} />
      <div style={{display:'flex', gap:8, justifyContent:'flex-end', marginTop:8}}>
        <button className="btn ghost" onClick={()=>{ try{ onUpdateNode(node.id, { payload: JSON.parse(payload||'{}') }) }catch{} }}>Save</button>
        <button className="btn primary" onClick={()=>onRunFromTrigger(node.id)}>Run from here</button>
      </div>
    </div>
  )
}

function FetchCfg({ node, onUpdateNode, onTestFetch }:{ node:Node, onUpdateNode:(id:string,patch:any)=>void, onTestFetch:(id:string)=>Promise<void> }){
  const data = node.data as FetchData
  const [url, setUrl] = React.useState(data.url)
  return (
    <div style={{marginTop:12}}>
      <div className="section-title">Fetch</div>
      <label className="muted">Endpoint URL</label>
      <input className="input" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://api.example.com/data.json" />
      <div style={{display:'flex', gap:8, justifyContent:'flex-end', marginTop:8}}>
        <button className="btn ghost" onClick={()=>onUpdateNode(node.id, { url })}>Save</button>
        <button className="btn" onClick={()=>onTestFetch(node.id)}>Test Fetch</button>
      </div>
      {typeof data.lastStatus==='number' && <div className="muted">Last status: {data.lastStatus}</div>}
      {data.lastError && <div className="muted" style={{color:'var(--danger)'}}>Error: {data.lastError}</div>}
    </div>
  )
}

function TableCfg({ node, onUpdateNode }:{ node:Node, onUpdateNode:(id:string,patch:any)=>void }){
  const data = node.data as TableData
  const [path, setPath] = React.useState(data.dataPath)
  return (
    <div style={{marginTop:12}}>
      <div className="section-title">Table</div>
      <label className="muted">Context Path</label>
      <input className="input" value={path} onChange={e=>setPath(e.target.value)} placeholder="data" />
      <div style={{display:'flex', gap:8, justifyContent:'flex-end', marginTop:8}}>
        <button className="btn ghost" onClick={()=>onUpdateNode(node.id, { dataPath: path })}>Save</button>
      </div>
    </div>
  )
}

function AICfg({ node, onUpdateNode }:{ node:Node, onUpdateNode:(id:string,patch:any)=>void }){
  const data = node.data as AIAgentData
  const [model, setModel] = React.useState(data.model||'gpt-4o-mini')
  const [memory, setMemory] = React.useState(!!data.memory)
  const [tools, setTools] = React.useState<string[]>(data.tools||[])
  const [system, setSystem] = React.useState(data.system||'You are a concise assistant.')
  const [promptTemplate, setPromptTemplate] = React.useState(data.promptTemplate||'Summarize the following JSON for a quick preview: {{json}}')
  const [inputPath, setInputPath] = React.useState(data.inputPath||'data')
  const [outputPath, setOutputPath] = React.useState(data.outputPath||'ai.output')

  const toggleTool = (t:string)=> setTools(prev=>prev.includes(t)?prev.filter(x=>x!==t):[...prev,t])

  return (
    <div style={{marginTop:12}}>
      <div className="section-title">AI Agent</div>
      <label className="muted">Model</label>
      <select className="select" value={model} onChange={e=>setModel(e.target.value)}>
        <option value="gpt-4o-mini">gpt-4o-mini</option>
        <option value="gpt-4.1">gpt-4.1</option>
        <option value="claude-3.5">claude-3.5</option>
        <option value="llama3.1-8b">llama3.1-8b</option>
      </select>

      <div style={{display:'flex', gap:8, alignItems:'center', marginTop:8}}>
        <label className="muted">Memory</label>
        <input type="checkbox" checked={memory} onChange={e=>setMemory(e.target.checked)} />
      </div>

      <div style={{marginTop:8}}>
        <label className="muted">Tools</label>
        <div style={{display:'flex', gap:6, flexWrap:'wrap'}}>
          {['web-search','code-run','file-read','email-send'].map(t=>(
            <label key={t} className="pill" style={{cursor:'pointer'}}>
              <input type="checkbox" checked={tools.includes(t)} onChange={()=>toggleTool(t)} style={{ marginRight: 6 }} />
              {t}
            </label>
          ))}
        </div>
      </div>

      <div style={{marginTop:10}}>
        <label className="muted">System</label>
        <textarea className="textarea" rows={3} value={system} onChange={e=>setSystem(e.target.value)} />
      </div>

      <div style={{marginTop:10}}>
        <label className="muted">Prompt Template</label>
        <textarea className="textarea" rows={6} value={promptTemplate} onChange={e=>setPromptTemplate(e.target.value)} />
        <div className="help">Use <code>{'{{json}}'}</code> to inject context from <code>inputPath</code>.</div>
      </div>

      <div style={{display:'flex', gap:8, marginTop:8}}>
        <div style={{flex:1}}>
          <label className="muted">Input Path</label>
          <input className="input" value={inputPath} onChange={e=>setInputPath(e.target.value)} placeholder="data" />
        </div>
        <div style={{flex:1}}>
          <label className="muted">Output Path</label>
          <input className="input" value={outputPath} onChange={e=>setOutputPath(e.target.value)} placeholder="ai.output" />
        </div>
      </div>

      <div style={{display:'flex', gap:8, justifyContent:'flex-end', marginTop:8}}>
        <button className="btn ghost" onClick={()=>onUpdateNode(node.id, { model, memory, tools, system, promptTemplate, inputPath, outputPath })}>Save</button>
      </div>

      {(data.lastModel || data.lastError) && (
        <div className="card" style={{marginTop:10}}>
          {data.lastError ? (
            <div className="muted" style={{color:'var(--danger)'}}>Last error: {data.lastError}</div>
          ) : (
            <>
              <div className="muted">Model: {data.lastModel}</div>
              <div className="muted">Tokens: {data.lastTokenUsage ?? '—'}</div>
              <div className="muted">Preview: {(data.lastOutputPreview || '').slice(0,160)}</div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
