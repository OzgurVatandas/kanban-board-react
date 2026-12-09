import { useState, type FormEvent } from 'react'
import { useBoard } from '../state/useBoard'
import { createId } from '../utils/id'
import { Modal } from './Modal'

export function NewBoardModal({ onClose }: { onClose: () => void }) {
  const { dispatch } = useBoard()
  const [title, setTitle] = useState('')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!title.trim()) return
    dispatch({
      type: 'ADD_BOARD',
      boardId: createId(),
      title: title.trim(),
      columnIds: [createId(), createId(), createId()],
    })
    onClose()
  }

  return (
    <Modal title="New board" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="board-title" className="mb-1 block text-sm font-medium text-slate-700">
            Board name
          </label>
          <input
            id="board-title"
            data-autofocus
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Website redesign"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
          />
          <p className="mt-1 text-xs text-slate-500">
            Starts with “To do”, “In progress” and “Done” columns.
          </p>
        </div>
        <div className="flex justify-end gap-2">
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
            Create board
          </button>
        </div>
      </form>
    </Modal>
  )
}
