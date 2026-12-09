import { useEffect, useMemo, useReducer, type ReactNode } from 'react'
import { BoardContext } from './boardContext'
import { createHistory, historyReducer } from './history'
import { loadState, saveState } from './storage'
import type { KanbanState } from './types'

interface BoardProviderProps {
  children: ReactNode
  /** Optional starting state, mainly for tests. Defaults to localStorage / demo data. */
  initialState?: KanbanState
}

export function BoardProvider({ children, initialState }: BoardProviderProps) {
  const [history, dispatch] = useReducer(historyReducer, initialState, (initial) =>
    createHistory(initial ?? loadState()),
  )

  // Persist every change. Only the current state is saved, not the undo history.
  useEffect(() => {
    saveState(history.present)
  }, [history.present])

  const value = useMemo(
    () => ({
      state: history.present,
      dispatch,
      undoLabel: history.past.at(-1)?.label ?? null,
    }),
    [history],
  )

  return <BoardContext.Provider value={value}>{children}</BoardContext.Provider>
}
