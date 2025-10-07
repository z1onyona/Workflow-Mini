
import React, { useMemo, useState } from 'react'
const ACTIONS = [
  { type: 'trigger', label: 'Trigger', desc: 'Start execution' },
  { type: 'fetch', label: 'Fetch', desc: 'Fetch JSON to ctx.data' },
  { type: 'aiagent', label: 'AI Agent', desc: 'LLM over context (mock or OpenAI)' },
  { type: 'table', label: 'Table', desc: 'Preview array (first 10 rows)' },
  { type: 'findContact', label: 'Find Contact', desc: 'Visual-only' },
  { type: 'createContact', label: 'Create Contact', desc: 'Visual-only' },
  { type: 'updateContact', label: 'Update Contact', desc: 'Visual-only' },
]
export default function LeftPanel() {
  const [q,setQ]=useState('')
  const list = useMemo(()=>{
    const qq=q.toLowerCase()
    return ACTIONS.filter(a=>a.label.toLowerCase().includes(qq)||a.desc.toLowerCase().includes(qq))
  },[q])
  function onDragStart(e:React.DragEvent, type:string){ e.dataTransfer.setData('application/reactflow', type); e.dataTransfer.effectAllowed='move' }
  return (
    <div className="panel">
      <div className="section-title">Actions</div>
      <input className="search" placeholder="Add Action · Search..." value={q} onChange={e=>setQ(e.target.value)} />
      <div className="card" style={{marginTop:8}}>
        {list.map(a=>(
          <div key={a.type} className="action-item" draggable onDragStart={(e)=>onDragStart(e,a.type)}>
            <div><div style={{fontWeight:700}}>{a.label}</div><div className="muted">{a.desc}</div></div>
            <span className="pill">Drag</span>
          </div>
        ))}
      </div>
    </div>
  )
}
