
import React, { useState } from 'react'
import { Node } from 'reactflow'
import { WorkflowMeta } from '@/types'

export default function TopBar({ meta, setMeta, nodes, onRun, onReset }:
  { meta: WorkflowMeta, setMeta: (m: WorkflowMeta)=>void, nodes: Node[], onRun: ()=>Promise<void>, onReset: ()=>void }) {
  const [open, setOpen] = useState(false)
  const [local, setLocal] = useState<WorkflowMeta>(meta)
  const hasTrigger = nodes.some(n => n.data?.kind === 'trigger')
  return (
    <div className="topbar">
      <button className="btn" onClick={()=>setOpen(true)}>Create Workflow</button>
      <button className="btn primary" disabled={!hasTrigger} onClick={onRun}>Run Workflow</button>
      <button className="btn ghost" onClick={onReset}>Reset</button>
      <div style={{marginLeft:'auto'}}><span className="pill">Workflow:</span> <strong>{meta.name || 'Untitled'}</strong></div>
      {open && (
        <div style={{position:'fixed', inset:0, display:'flex', alignItems:'center', justifyContent:'center', background:'rgba(0,0,0,.5)'}}
             onClick={()=>setOpen(false)}>
          <div className="card" style={{width:520}} onClick={e=>e.stopPropagation()}>
            <h3 style={{marginTop:0}}>Create Workflow</h3>
            <input className="input" placeholder="Name" value={local.name} onChange={e=>setLocal({...local, name:e.target.value})} />
            <div style={{height:8}}/>
            <textarea className="textarea" rows={4} placeholder="Description" value={local.description||''} onChange={e=>setLocal({...local, description:e.target.value})} />
            <div style={{display:'flex', gap:8, justifyContent:'flex-end', marginTop:8}}>
              <button className="btn ghost" onClick={()=>setOpen(false)}>Cancel</button>
              <button className="btn primary" onClick={()=>{ setMeta(local); setOpen(false) }}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
