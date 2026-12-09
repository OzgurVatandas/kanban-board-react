import { createDemoState } from './initialState'
import type { KanbanState } from './types'

export const STORAGE_KEY = 'kanban-board-react:v1'

/**
 * Reads the saved board from localStorage. Falls back to demo data when
 * nothing is saved or the saved value is unreadable (e.g. edited by hand).
 */
export function loadState(): KanbanState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as KanbanState
      if (isValidState(parsed)) return parsed
    }
  } catch {
    // Invalid JSON or storage not available: use the demo data below.
  }
  return createDemoState()
}

export function saveState(state: KanbanState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage can be full or disabled (private mode). The app still works in memory.
  }
}

function isValidState(value: KanbanState): boolean {
  return (
    typeof value === 'object' &&
    value !== null &&
    Array.isArray(value.boards) &&
    value.boards.length > 0 &&
    typeof value.cards === 'object' &&
    typeof value.activeBoardId === 'string'
  )
}
