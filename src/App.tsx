import { useEffect, useState } from 'react'
import { Board } from './components/Board'
import { CardModal } from './components/CardModal'
import { EditableTitle } from './components/EditableTitle'
import { FilterBar } from './components/FilterBar'
import { Header } from './components/Header'
import { TrashIcon } from './components/Icons'
import { NewBoardModal } from './components/NewBoardModal'
import { getActiveBoard } from './state/reducer'
import { useBoard } from './state/useBoard'
import { EMPTY_FILTER, type CardFilter } from './utils/filter'

export default function App() {
  const { state, dispatch } = useBoard()
  const board = getActiveBoard(state)

  // UI-only state lives in components, not in the reducer (it isn't saved or undone).
  const [filter, setFilter] = useState<CardFilter>(EMPTY_FILTER)
  const [openCardId, setOpenCardId] = useState<string | null>(null)
  const [isNewBoardOpen, setIsNewBoardOpen] = useState(false)

  const openCard = openCardId ? state.cards[openCardId] : undefined
  const isModalOpen = Boolean(openCard) || isNewBoardOpen
  const cardCount = board.columns.reduce((sum, column) => sum + column.cardIds.length, 0)

  // Ctrl+Z / Cmd+Z undoes the last change, unless the user is typing in a field.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement
      const isTyping = target.closest('input, textarea, select, [contenteditable="true"]')
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === 'z' &&
        !isTyping &&
        !isModalOpen
      ) {
        event.preventDefault()
        dispatch({ type: 'UNDO' })
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [dispatch, isModalOpen])

  return (
    <div className="flex h-dvh flex-col">
      <Header state={state} onNewBoard={() => setIsNewBoardOpen(true)} />

      <main className="flex min-h-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:px-6">
          <div className="mr-auto flex min-w-0 items-center gap-2">
            <h1 className="flex min-w-0 items-center text-xl font-semibold text-slate-900">
              <EditableTitle
                value={board.title}
                label={`Rename board ${board.title}`}
                onSave={(title) => dispatch({ type: 'RENAME_BOARD', boardId: board.id, title })}
              />
            </h1>
            <span className="shrink-0 text-sm text-slate-500">
              {cardCount} {cardCount === 1 ? 'card' : 'cards'}
            </span>
            <button
              type="button"
              onClick={() => dispatch({ type: 'DELETE_BOARD', boardId: board.id })}
              disabled={state.boards.length === 1}
              aria-label={`Delete board ${board.title}`}
              title={
                state.boards.length === 1
                  ? 'The last board cannot be deleted'
                  : 'Delete board (can be undone)'
              }
              className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:pointer-events-none disabled:opacity-40"
            >
              <TrashIcon />
            </button>
          </div>
          <FilterBar filter={filter} onChange={setFilter} />
        </div>

        <div className="min-h-0 flex-1">
          <Board board={board} filter={filter} onOpenCard={setOpenCardId} />
        </div>
      </main>

      {openCard && (
        <CardModal key={openCard.id} card={openCard} onClose={() => setOpenCardId(null)} />
      )}
      {isNewBoardOpen && <NewBoardModal onClose={() => setIsNewBoardOpen(false)} />}
    </div>
  )
}
