
import React from 'react'
import ReactFlow, { Background, BackgroundVariant, Connection, Controls, Edge, MarkerType, MiniMap, Node, NodeTypes, OnConnect, addEdge, useEdgesState, useNodesState } from 'reactflow'

import TopBar from '@/components/TopBar'
import LeftPanel from '@/components/LeftPanel'
import RightPanel from '@/components/RightPanel'

import TriggerNode from '@/nodes/TriggerNode'
import FetchNode from '@/nodes/FetchNode'
import TableNode from '@/nodes/TableNode'
import AIAgentNode from '@/nodes/AIAgentNode'
import ContactNode from '@/nodes/ContactNode'

import { AIAgentData, FetchData, TableData, TriggerData, WorkflowMeta } from '@/types'
import { loadState, saveState } from '@/utils/storage'
import { runFromTrigger } from '@/utils/execution'

const nodeTypes: NodeTypes = {
  trigger: ({ data }) => <TriggerNode data={data} />,
  fetch:   ({ data }) => <FetchNode data={data} />,
  table:   ({ data, selected }) => <TableNode data={data} selected={selected} />,
  aiagent: ({ data }) => <AIAgentNode data={data} />,
  findContact: ({ data }) => <ContactNode data={data} />,
  createContact: ({ data }) => <ContactNode data={data} />,
  updateContact: ({ data }) => <ContactNode data={data} />,
}

const DEFAULT_META: WorkflowMeta = { name: 'My Workflow (AI)' }
const DEFAULT_TRIGGER: Node<TriggerData> = { id:'trigger-1', type:'trigger', position:{x:100,y:100}, data:{ kind:'trigger', payload:{ hello: 'world' } } }

export default function App() {
  const loaded = loadState()
  const [meta, setMeta] = React.useState<WorkflowMeta>(loaded?.meta || DEFAULT_META)
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(loaded?.nodes || [DEFAULT_TRIGGER])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(loaded?.edges || [])
  const [selected, setSelected] = React.useState<Node|null>(null)
  const [execContext, setExecContext] = React.useState<any>({})

  React.useEffect(()=>{ saveState({ meta, nodes, edges }) }, [meta, nodes, edges])

  const onConnect: OnConnect = (params: Edge|Connection) => setEdges(eds => addEdge({ ...params, markerEnd:{ type: MarkerType.ArrowClosed }, style:{ strokeWidth:2 } }, eds))
  const onDragOver = (e:React.DragEvent)=>{ e.preventDefault(); e.dataTransfer.dropEffect='move' }
  const onDrop = (e:React.DragEvent)=>{
    e.preventDefault()
    const type = e.dataTransfer.getData('application/reactflow')
    if (!type) return
    const pane = (e.target as HTMLDivElement).getBoundingClientRect()
    const position = { x: e.clientX - pane.left - 280, y: e.clientY - pane.top - 56 }
    const id = `${type}-${Math.random().toString(36).slice(2,8)}`

    let data:any = { kind: type }
    if (type==='fetch') data = { kind:'fetch', url:'https://microsoftedge.github.io/Demos/json-dummy-data/64KB.json' } as FetchData
    if (type==='table') data = { kind:'table', dataPath:'data' } as TableData
    if (type==='aiagent') data = { kind:'aiagent', model:'gpt-4o-mini', memory:true, tools:['web-search'], inputPath:'data', outputPath:'ai.output' } as AIAgentData
    if (type==='trigger') data = { kind:'trigger', payload:{ start:true } } as TriggerData

    const newNode: Node = { id, type, position, data }
    setNodes(nds => nds.concat(newNode))
  }

  function updateNode(nodeId:string, patch:any){ setNodes(nds => nds.map(n => n.id===nodeId ? { ...n, data: { ...n.data, ...patch } } : n)) }

  async function testFetch(nodeId:string){
    const node = nodes.find(n=>n.id===nodeId)
    if (!node || node.data?.kind!=='fetch') return
    const url = (node.data as FetchData).url
    try {
      const res = await fetch(url)
      const status = res.status
      const json = await res.json()
      setExecContext(ctx=>({ ...ctx, data: json, _status: status }))
      updateNode(nodeId, { lastError: null, lastStatus: status })
    } catch (err:any) {
      updateNode(nodeId, { lastError: String(err), lastStatus: null })
    }
  }

  async function runAll(){
    const trig = nodes.find(n=>n.data?.kind==='trigger')
    if (!trig) return
    const ctx = await runFromTrigger(trig, nodes, edges)
    setExecContext(ctx)
    // inject context into table nodes for preview
    setNodes(nds => nds.map(n => n.data?.kind==='table' ? ({ ...n, data: { ...n.data, __ctx: ctx } }) : n))
  }
  async function runFromTriggerId(id:string){
    const trig = nodes.find(n=>n.id===id)
    if (!trig) return
    const ctx = await runFromTrigger(trig, nodes, edges)
    setExecContext(ctx)
    setNodes(nds => nds.map(n => n.data?.kind==='table' ? ({ ...n, data: { ...n.data, __ctx: ctx } }) : n))
  }
  function resetAll(){
    localStorage.removeItem('workflow-state-v2')
    setMeta(DEFAULT_META); setNodes([DEFAULT_TRIGGER]); setEdges([]); setSelected(null); setExecContext({})
  }

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100vh' }}>
      <TopBar meta={meta} setMeta={setMeta} nodes={nodes} onRun={runAll} onReset={resetAll} />
      <div className="layout">
        <LeftPanel />
        <div onDragOver={onDragOver} onDrop={onDrop}>
          <div style={{ height:'100%' }}>
            <ReactFlow
              nodes={nodes.map(n=> n.data?.kind==='table' ? ({ ...n, data: { ...n.data, __ctx: execContext } }) : n)}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              nodeTypes={nodeTypes}
              onSelectionChange={(sel)=>setSelected(sel?.nodes?.[0]||null)}
              fitView panOnScroll zoomOnScroll selectionOnDrag snapToGrid snapGrid={[16,16]}
            >
              <MiniMap />
              <Controls />
              <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
            </ReactFlow>
          </div>
        </div>
        <RightPanel selected={selected} onUpdateNode={updateNode} onRunFromTrigger={runFromTriggerId} onTestFetch={testFetch} />
      </div>
    </div>
  )
}
