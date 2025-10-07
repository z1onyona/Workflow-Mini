
import { WorkflowState } from '@/types'
const KEY = 'workflow-state-v2'
export function saveState(state: WorkflowState) {
  localStorage.setItem(KEY, JSON.stringify(state))
}
export function loadState(): WorkflowState | null {
  const raw = localStorage.getItem(KEY)
  if (!raw) return null
  try { return JSON.parse(raw) as WorkflowState } catch { return null }
}
