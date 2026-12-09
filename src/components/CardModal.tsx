import { useState, type FormEvent } from 'react'
import { LABEL_IDS, LABELS, PRIORITIES, PRIORITY_IDS } from '../state/constants'
import type { Card, LabelId, Priority } from '../state/types'
import { useBoard } from '../state/useBoard'
import { TrashIcon } from './Icons'
import { Modal } from './Modal'

interface CardModalProps {
  card: Card
  onClose: () => void
}

const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'

/** Edit form for all card details. Changes are only applied when the form is saved. */
export function CardModal({ card, onClose }: CardModalProps) {
  const { dispatch } = useBoard()
  const [title, setTitle] = useState(card.title)
  const [description, setDescription] = useState(card.description)
  const [labels, setLabels] = useState<LabelId[]>(card.labels)
  const [dueDate, setDueDate] = useState(card.dueDate ?? '')
  const [priority, setPriority] = useState<Priority>(card.priority)

  function toggleLabel(label: LabelId) {
    setLabels((current) =>
      current.includes(label) ? current.filter((l) => l !== label) : [...current, label],
    )
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!title.trim()) return
    dispatch({
      type: 'UPDATE_CARD',
      cardId: card.id,
      changes: {
        title: title.trim(),
        description: description.trim(),
        // Keep labels in the same order as the label picker.
        labels: LABEL_IDS.filter((l) => labels.includes(l)),
        dueDate: dueDate || null,
        priority,
      },
    })
    onClose()
  }

  function handleDelete() {
    dispatch({ type: 'DELETE_CARD', cardId: card.id })
    onClose()
  }

  return (
    <Modal title="Card details" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="card-title" className="mb-1 block text-sm font-medium text-slate-700">
            Title
          </label>
          <input
            id="card-title"
            data-autofocus
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="card-description"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Description
          </label>
          <textarea
            id="card-description"
            rows={4}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add more details…"
            className={`${inputClass} resize-y`}
          />
        </div>

        <fieldset>
          <legend className="mb-1 text-sm font-medium text-slate-700">Labels</legend>
          <div className="flex flex-wrap gap-2">
            {LABEL_IDS.map((label) => {
              const selected = labels.includes(label)
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleLabel(label)}
                  className={`rounded-full px-3 py-1 text-xs font-medium ring-1 transition ring-inset ${
                    selected
                      ? `${LABELS[label].className} ring-2`
                      : 'bg-white text-slate-500 ring-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {selected && <span aria-hidden="true">✓ </span>}
                  {LABELS[label].name}
                </button>
              )
            })}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="card-due" className="mb-1 block text-sm font-medium text-slate-700">
              Due date
            </label>
            <input
              id="card-due"
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="card-priority"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Priority
            </label>
            <select
              id="card-priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value as Priority)}
              className={inputClass}
            >
              {PRIORITY_IDS.map((p) => (
                <option key={p} value={p}>
                  {PRIORITIES[p].name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={handleDelete}
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <TrashIcon />
            Delete card
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              Save
            </button>
          </div>
        </div>
      </form>
    </Modal>
  )
}
