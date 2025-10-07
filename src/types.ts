
import { Edge, Node } from 'reactflow'

export type WorkflowMeta = {
  name: string
  description?: string
  params?: Record<string, any>
}

export type WorkflowState = {
  nodes: Node[]
  edges: Edge[]
  meta: WorkflowMeta
}

export type ExecContext = {
  data?: any
  [k: string]: any
}

export type NodeKind =
  | 'trigger'
  | 'fetch'
  | 'table'
  | 'aiagent'
  | 'findContact'
  | 'createContact'
  | 'updateContact'

export type TriggerData = {
  kind: 'trigger'
  label?: string
  payload: ExecContext
}

export type FetchData = {
  kind: 'fetch'
  url: string
  lastError?: string | null
  lastStatus?: number | null
}

export type TableData = {
  kind: 'table'
  dataPath: string
}

export type AIAgentData = {
  kind: 'aiagent'
  model: string
  memory: boolean
  tools: string[]
  inputPath?: string
  outputPath?: string
  promptTemplate?: string
  system?: string
  lastError?: string | null
  lastModel?: string | null
  lastTokenUsage?: number | null
  lastOutputPreview?: string | null
}

export type ContactVisData = {
  kind: 'findContact' | 'createContact' | 'updateContact'
}

export type AnyNodeData = TriggerData | FetchData | TableData | AIAgentData | ContactVisData
