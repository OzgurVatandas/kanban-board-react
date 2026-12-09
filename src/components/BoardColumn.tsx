import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Card, Column } from '../state/types'
import { useBoard } from '../state/useBoard'
import { createId } from '../utils/id'
import { EditableTitle } from './EditableTitle'
import { GripIcon, TrashIcon } from './Icons'
import { InlineAddForm } from './InlineAddForm'
import { TaskCard } from './TaskCard'

interface BoardColumnProps {
  boardId: string
  column: Column
  /** Cards to show (already filtered). */
  cards: Card[]
  isFiltering: boolean
  onOpenCard: (cardId: string) => void
}

export function BoardColumn({ boardId, column, cards, isFiltering, onOpenCard }: BoardColumnProps) {
  const { dispatch } = useBoard()
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: column.id, data: { type: 'column' } })

  function addCard(title: string) {
    dispatch({
      type: 'ADD_CARD',
      columnId: column.id,
      card: {
        id: createId(),
        title,
        description: '',
        labels: [],
        dueDate: null,
        priority: 'medium',
      },
    })
  }

  const hiddenCount = column.cardIds.length - cards.length

  return (
    <section
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      aria-label={`Column ${column.title}`}
      data-testid="column"
      className={`flex max-h-full w-[85vw] shrink-0 snap-center flex-col rounded-2xl bg-slate-200/70 sm:w-72 ${
        isDragging ? 'opacity-40' : ''
      }`}
    >
      <header className="flex items-center gap-1 px-2 pt-2 pb-1">
        <button
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={`Move column ${column.title}`}
          className="cursor-grab touch-none rounded p-1 text-slate-400 hover:bg-slate-900/5 hover:text-slate-700 active:cursor-grabbing"
        >
          <GripIcon />
        </button>
        <h2 className="flex min-w-0 flex-1 items-center text-sm font-semibold text-slate-800">
          <EditableTitle
            value={column.title}
            label={`Rename column ${column.title}`}
            onSave={(title) =>
              dispatch({ type: 'RENAME_COLUMN', boardId, columnId: column.id, title })
            }
          />
        </h2>
        <span
          className="rounded-full bg-white/70 px-2 py-0.5 text-xs font-medium text-slate-600"
          aria-label={`${column.cardIds.length} cards`}
        >
          {column.cardIds.length}
        </span>
        <button
          type="button"
          onClick={() => dispatch({ type: 'DELETE_COLUMN', boardId, columnId: column.id })}
          aria-label={`Delete column ${column.title}`}
          title="Delete column (can be undone)"
          className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
        >
          <TrashIcon />
        </button>
      </header>

      <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        <ul className="flex min-h-16 flex-1 flex-col gap-2 overflow-y-auto px-2 py-1">
          {cards.map((card) => (
            <TaskCard
              key={card.id}
              card={card}
              columnId={column.id}
              onOpen={onOpenCard}
              dragDisabled={isFiltering}
            />
          ))}
          {cards.length === 0 && (
            <li className="flex flex-1 items-center justify-center rounded-xl border-2 border-dashed border-slate-300 px-3 py-6 text-center text-xs text-slate-500">
              {hiddenCount > 0 ? 'No cards match the filters' : 'No cards yet — drop one here'}
            </li>
          )}
        </ul>
      </SortableContext>

      <div className="p-2">
        <InlineAddForm
          buttonLabel="Add card"
          inputLabel={`New card title in ${column.title}`}
          placeholder="What needs to be done?"
          onAdd={addCard}
        />
      </div>
    </section>
  )
}
