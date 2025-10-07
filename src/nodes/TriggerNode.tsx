
import React from 'react'
import { Handle, Position } from 'reactflow'
import { TriggerData } from '@/types'
export default function TriggerNode({ data }: { data: TriggerData }) {
  return (
    <div className="node">
      <div className="title">Trigger</div>
      <div className="subtitle">Starts the flow</div>
      <div style={{ marginTop: 6, fontSize: 12 }}>
        <span className="pill">Payload Keys:</span>{' '}
        <code>{Object.keys(data.payload || {}).join(', ') || '—'}</code>
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  )
}
