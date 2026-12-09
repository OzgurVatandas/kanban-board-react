import { createContext, type Dispatch } from 'react'
import type { HistoryAction } from './history'
import type { KanbanState } from './types'

export interface BoardContextValue {
  state: KanbanState
  dispatch: Dispatch<HistoryAction>
  /** Label of the action that UNDO would revert, or null when there is nothing to undo. */
  undoLabel: string | null
}

export const BoardContext = createContext<BoardContextValue | null>(null)
