
import React from 'react'
import { Handle, Position } from 'reactflow'
import { AIAgentData } from '@/types'
export default function AIAgentNode({ data }: { data: AIAgentData }) {
  return (
    <div className="node">
      <div className="title">AI Agent</div>
      <div className="subtitle">Runs LLM (mock/OpenAI)</div>
      <div style={{ marginTop: 6, fontSize: 12 }}>
        <div><span className="pill">Model</span> <code>{data.model}</code></div>
        <div><span className="pill">Input</span> <code>{data.inputPath || 'data'}</code></div>
        <div><span className="pill">Output</span> <code>{data.outputPath || 'ai.output'}</code></div>
        {data.lastError && <div style={{ color: 'var(--danger)' }}>Err: {data.lastError}</div>}
        {data.lastOutputPreview && <div className="muted">Preview: {data.lastOutputPreview.slice(0,80)}...</div>}
      </div>
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  )
}
