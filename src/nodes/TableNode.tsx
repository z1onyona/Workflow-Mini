
import React from 'react'
import { Handle, Position } from 'reactflow'
import { TableData } from '@/types'

function previewTable(data: any) {
  if (!Array.isArray(data)) return <div className="muted">No array data at path</div>
  const rows = data.slice(0, 10)
  const headers = Object.keys(rows[0] || {})
  return (
    <div style={{ maxHeight: 220, overflow: 'auto', marginTop: 6 }}>
      <table className="table">
        <thead>
          <tr>{headers.map(h => <th key={h}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>{headers.map(h => <td key={h}>{String(r[h])}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function TableNode({ data, selected }: { data: any, selected: boolean }) {
  const path = data.dataPath || 'data'
  let value = data.__ctx
  for (const seg of path.split('.')) {
    if (value && typeof value === 'object' && seg in value) value = value[seg]
    else { value = undefined; break }
  }
  return (
    <div className="node">
      <div className="title">Table</div>
      <div className="subtitle">Preview from <code>{path}</code></div>
      {selected ? previewTable(value) : <div style={{ marginTop: 6 }} className="muted">Select to preview first 10 rows</div>}
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  )
}
