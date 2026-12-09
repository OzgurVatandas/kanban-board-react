import type { KanbanState } from '../state/types'
import { useBoard } from '../state/useBoard'
import { PlusIcon, UndoIcon } from './Icons'

interface HeaderProps {
  state: KanbanState
  onNewBoard: () => void
}

export function Header({ state, onNewBoard }: HeaderProps) {
  const { dispatch, undoLabel } = useBoard()

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
        <div className="mr-auto flex items-center gap-2">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="size-7" />
          <span className="text-lg font-bold tracking-tight text-slate-900">Kanban</span>
        </div>

        <label htmlFor="board-select" className="sr-only">
          Current board
        </label>
        <select
          id="board-select"
          value={state.activeBoardId}
          onChange={(event) => dispatch({ type: 'SET_ACTIVE_BOARD', boardId: event.target.value })}
          className="max-w-44 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 shadow-sm"
        >
          {state.boards.map((board) => (
            <option key={board.id} value={board.id}>
              {board.title}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onNewBoard}
          className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
        >
          <PlusIcon />
          New board
        </button>

        <button
          type="button"
          onClick={() => dispatch({ type: 'UNDO' })}
          disabled={!undoLabel}
          title={undoLabel ? `Undo: ${undoLabel} (Ctrl+Z)` : 'Nothing to undo'}
          className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <UndoIcon />
          Undo
          {undoLabel && (
            <span className="hidden font-normal text-slate-500 md:inline">· {undoLabel}</span>
          )}
        </button>
      </div>
    </header>
  )
}
