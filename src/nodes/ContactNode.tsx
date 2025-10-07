
import React from 'react'
import { Handle, Position } from 'reactflow'
export default function ContactNode({ data }: { data: { kind: 'findContact'|'createContact'|'updateContact' } }) {
  const label = data.kind==='findContact'?'Find Contact': data.kind==='createContact'?'Create Contact':'Update Contact'
  return (
    <div className="node">
      <div className="title">{label}</div>
      <div className="subtitle">Visual-only</div>
      <div className="muted" style={{marginTop:6}}>Link it with edges. No side-effects.</div>
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  )
}
