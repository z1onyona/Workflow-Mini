
import React from 'react'
import { Handle, Position } from 'reactflow'
import { FetchData } from '@/types'
export default function FetchNode({ data }: { data: FetchData }) {
  return (
    <div className="node">
      <div className="title">Fetch</div>
      <div className="subtitle">GET JSON</div>
      <div style={{ marginTop: 6, fontSize: 12 }}>
        <div>URL: <code style={{ wordBreak:'break-all' }}>{data.url}</code></div>
        {data.lastError && <div style={{ color: 'var(--danger)' }}>Err: {data.lastError}</div>}
        {typeof data.lastStatus === 'number' && <div>Status: {data.lastStatus}</div>}
      </div>
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  )
}
