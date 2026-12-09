import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MeasuringStrategy,
  PointerSensor,
  closestCenter,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import {
  SortableContext,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable'
import { useState } from 'react'
import type { Board as BoardType, Column } from '../state/types'
import { useBoard } from '../state/useBoard'
import { isFilterActive, matchesFilter, type CardFilter } from '../utils/filter'
import { createId } from '../utils/id'
import { BoardColumn } from './BoardColumn'
import { InlineAddForm } from './InlineAddForm'
import { CardContent } from './TaskCard'

interface BoardProps {
  board: BoardType
  filter: CardFilter
  onOpenCard: (cardId: string) => void
}

/**
 * Collision detection:
 * - a dragged column only collides with other columns
 * - a dragged card prefers the card under the pointer, then the column under it
 *   (so cards can be dropped into empty columns). Keyboard dragging has no
 *   pointer, so it falls back to rectangle intersection.
 */
const collisionDetection: CollisionDetection = (args) => {
  if (args.active.data.current?.type === 'column') {
    return closestCenter({
      ...args,
      droppableContainers: args.droppableContainers.filter(
        (container) => container.data.current?.type === 'column',
      ),
    })
  }
  const pointerHits = pointerWithin(args)
  const hits = pointerHits.length > 0 ? pointerHits : rectIntersection(args)
  const cardHit = hits.find((hit) => hit.data?.droppableContainer.data.current?.type === 'card')
  return cardHit ? [cardHit] : hits
}

export function Board({ board, filter, onOpenCard }: BoardProps) {
  const { state, dispatch } = useBoard()
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null)
  // While a card is dragged, its position is tracked in this local copy of the
  // columns. The global state is updated once, on drop, so a whole drag is a
  // single MOVE_CARD action (and a single undo step).
  const [dragColumns, setDragColumns] = useState<Column[] | null>(null)

  const sensors = useSensors(
    // A small distance lets a simple click open the card instead of starting a drag.
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      // Enter is used to open a card, so only Space picks it up.
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter'] },
    }),
  )

  const columns = dragColumns ?? board.columns
  const isFiltering = isFilterActive(filter)

  function findColumn(cols: Column[], id: UniqueIdentifier) {
    return cols.find((c) => c.id === id) ?? cols.find((c) => c.cardIds.includes(String(id)))
  }

  function handleDragStart({ active }: DragStartEvent) {
    setActiveId(active.id)
    if (active.data.current?.type === 'card') setDragColumns(board.columns)
  }

  // Moves the dragged card into another column as soon as it hovers over it.
  // Reordering inside a column is animated by dnd-kit and applied on drop.
  function handleDragOver({ active, over }: DragOverEvent) {
    if (!dragColumns || !over || active.data.current?.type !== 'card') return

    const cardId = String(active.id)
    const from = findColumn(dragColumns, cardId)
    const to = findColumn(dragColumns, over.id)
    if (!from || !to || from.id === to.id) return

    const overIndex = to.cardIds.indexOf(String(over.id))
    const insertAt = overIndex === -1 ? to.cardIds.length : overIndex

    setDragColumns(
      dragColumns.map((column) => {
        if (column.id === from.id) {
          return { ...column, cardIds: column.cardIds.filter((id) => id !== cardId) }
        }
        if (column.id === to.id) {
          const cardIds = [...column.cardIds]
          cardIds.splice(insertAt, 0, cardId)
          return { ...column, cardIds }
        }
        return column
      }),
    )
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    const type = active.data.current?.type

    if (type === 'column' && over) {
      const toIndex = board.columns.findIndex((c) => c.id === over.id)
      if (toIndex !== -1) {
        dispatch({ type: 'MOVE_COLUMN', boardId: board.id, columnId: String(active.id), toIndex })
      }
    }

    if (type === 'card' && dragColumns) {
      const cardId = String(active.id)
      const column = findColumn(dragColumns, cardId)
      if (column) {
        const overIndex = over ? column.cardIds.indexOf(String(over.id)) : -1
        const toIndex = overIndex !== -1 ? overIndex : column.cardIds.indexOf(cardId)
        dispatch({ type: 'MOVE_CARD', cardId, toColumnId: column.id, toIndex })
      }
    }

    resetDrag()
  }

  function resetDrag() {
    setActiveId(null)
    setDragColumns(null)
  }

  // Screen reader announcements use titles instead of internal ids.
  function nameOf(id: UniqueIdentifier | undefined) {
    if (id === undefined) return ''
    const card = state.cards[String(id)]
    if (card) return `card "${card.title}"`
    const column = board.columns.find((c) => c.id === id)
    return column ? `column "${column.title}"` : ''
  }

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${nameOf(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over
        ? `${nameOf(active.id)} is over ${nameOf(over.id)}.`
        : `${nameOf(active.id)} is not over a drop area.`,
    onDragEnd: ({ active, over }) =>
      over
        ? `Dropped ${nameOf(active.id)} at ${nameOf(over.id)}.`
        : `Dropped ${nameOf(active.id)}.`,
    onDragCancel: ({ active }) => `Moving cancelled. ${nameOf(active.id)} is back in place.`,
  }

  const activeCard = activeId ? state.cards[String(activeId)] : undefined
  const activeColumn = activeId ? board.columns.find((c) => c.id === activeId) : undefined

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={resetDrag}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable:
            'Press Enter to open. To move, press Space to pick up, use the arrow keys to move, Space to drop, or Escape to cancel.',
        },
      }}
    >
      <div className="flex h-full snap-x snap-mandatory items-start gap-4 overflow-x-auto px-4 pb-6 sm:snap-none sm:px-6">
        <SortableContext items={columns.map((c) => c.id)} strategy={horizontalListSortingStrategy}>
          {columns.map((column) => (
            <BoardColumn
              key={column.id}
              boardId={board.id}
              column={column}
              cards={column.cardIds
                .map((id) => state.cards[id])
                .filter((card) => card && matchesFilter(card, filter))}
              isFiltering={isFiltering}
              onOpenCard={onOpenCard}
            />
          ))}
        </SortableContext>

        <div className="w-[85vw] shrink-0 snap-center rounded-2xl bg-slate-200/40 p-2 sm:w-72">
          {columns.length === 0 && (
            <p className="px-2 pt-1 pb-2 text-sm text-slate-600">
              This board has no columns yet. Add one to get started.
            </p>
          )}
          <InlineAddForm
            buttonLabel="Add column"
            inputLabel="New column title"
            placeholder="Column title"
            onAdd={(title) =>
              dispatch({ type: 'ADD_COLUMN', boardId: board.id, columnId: createId(), title })
            }
          />
        </div>
      </div>

      <DragOverlay>
        {activeCard && (
          <div className="cursor-grabbing rounded-xl border border-indigo-300 bg-white p-3 shadow-xl ring-2 ring-indigo-200">
            <CardContent card={activeCard} />
          </div>
        )}
        {activeColumn && (
          <div className="h-32 w-72 rounded-2xl border-2 border-indigo-300 bg-slate-200/90 p-3 text-sm font-semibold text-slate-800 shadow-xl">
            {activeColumn.title}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
