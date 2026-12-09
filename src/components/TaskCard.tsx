import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { LABELS, PRIORITIES } from '../state/constants'
import type { Card } from '../state/types'
import { formatDueDate, isOverdue } from '../utils/date'
import { CalendarIcon, TextIcon } from './Icons'

interface TaskCardProps {
  card: Card
  columnId: string
  onOpen: (cardId: string) => void
  dragDisabled?: boolean
}

/**
 * A card in a column. The whole card is the drag handle:
 * - mouse/touch: drag it (a click without movement opens the details)
 * - keyboard: Space picks it up, arrow keys move it, Space drops, Escape cancels;
 *   Enter opens the details
 */
export function TaskCard({ card, columnId, onOpen, dragDisabled = false }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: 'card', columnId },
    disabled: dragDisabled,
  })

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={isDragging ? 'opacity-40' : undefined}
    >
      <div
        {...attributes}
        {...listeners}
        data-testid="card"
        onClick={() => onOpen(card.id)}
        onKeyDown={(event) => {
          listeners?.onKeyDown?.(event)
          if (event.key === 'Enter' && !isDragging) onOpen(card.id)
        }}
        className="cursor-pointer touch-manipulation rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-shadow hover:border-slate-300 hover:shadow-md"
      >
        <CardContent card={card} />
      </div>
    </li>
  )
}

/** Visual content of a card. Also used for the floating preview while dragging. */
export function CardContent({ card }: { card: Card }) {
  const overdue = isOverdue(card.dueDate)
  const priority = PRIORITIES[card.priority]

  return (
    <>
      {card.labels.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-1" aria-label="Labels">
          {card.labels.map((label) => (
            <li
              key={label}
              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${LABELS[label].className}`}
            >
              {LABELS[label].name}
            </li>
          ))}
        </ul>
      )}

      <p className="text-sm font-medium break-words text-slate-800">{card.title}</p>

      <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
        <span className="flex items-center gap-1.5" title={`${priority.name} priority`}>
          <span className={`size-2 rounded-full ${priority.className}`} aria-hidden="true" />
          {priority.name}
        </span>
        {card.dueDate && (
          <span
            className={`flex items-center gap-1 ${overdue ? 'font-medium text-red-600' : ''}`}
            title={overdue ? 'Overdue' : 'Due date'}
          >
            <CalendarIcon className="size-3.5" />
            {formatDueDate(card.dueDate)}
            {overdue && <span className="sr-only">(overdue)</span>}
          </span>
        )}
        {card.description && (
          <span title="Has description">
            <TextIcon className="size-3.5" />
            <span className="sr-only">Has description</span>
          </span>
        )}
      </div>
    </>
  )
}
