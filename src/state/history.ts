import { boardReducer } from './reducer'
import type { BoardAction, KanbanState } from './types'

/** How many steps can be undone. Older entries are dropped. */
export const HISTORY_LIMIT = 30

export interface HistoryEntry {
  state: KanbanState
  /** Human readable name of the action that replaced this state, e.g. "Delete card". */
  label: string
}

export interface HistoryState {
  past: HistoryEntry[]
  present: KanbanState
}

export type HistoryAction = BoardAction | { type: 'UNDO' }

const ACTION_LABELS: Record<BoardAction['type'], string> = {
  ADD_BOARD: 'Add board',
  RENAME_BOARD: 'Rename board',
  DELETE_BOARD: 'Delete board',
  SET_ACTIVE_BOARD: 'Switch board',
  ADD_COLUMN: 'Add column',
  RENAME_COLUMN: 'Rename column',
  DELETE_COLUMN: 'Delete column',
  MOVE_COLUMN: 'Move column',
  ADD_CARD: 'Add card',
  UPDATE_CARD: 'Edit card',
  DELETE_CARD: 'Delete card',
  MOVE_CARD: 'Move card',
}

/** Actions that only change what the user is looking at, not their data. */
const NOT_UNDOABLE = new Set<BoardAction['type']>(['SET_ACTIVE_BOARD'])

export function createHistory(present: KanbanState): HistoryState {
  return { past: [], present }
}

/**
 * Wraps `boardReducer` with a simple undo stack: before every data-changing
 * action the current state is pushed onto `past`, and UNDO pops it back.
 */
export function historyReducer(history: HistoryState, action: HistoryAction): HistoryState {
  if (action.type === 'UNDO') {
    const previous = history.past.at(-1)
    if (!previous) return history
    return { past: history.past.slice(0, -1), present: previous.state }
  }

  const next = boardReducer(history.present, action)
  if (next === history.present) return history

  if (NOT_UNDOABLE.has(action.type)) {
    return { ...history, present: next }
  }

  const entry: HistoryEntry = { state: history.present, label: ACTION_LABELS[action.type] }
  return {
    past: [...history.past, entry].slice(-HISTORY_LIMIT),
    present: next,
  }
}
