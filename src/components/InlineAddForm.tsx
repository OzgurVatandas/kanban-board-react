import { useState, type FormEvent } from 'react'
import { PlusIcon } from './Icons'

interface InlineAddFormProps {
  /** Text of the button that opens the form, e.g. "Add card". */
  buttonLabel: string
  /** Accessible label of the text field. */
  inputLabel: string
  placeholder: string
  onAdd: (title: string) => void
  className?: string
}

/**
 * "+ Add something" button that expands into a one-field form.
 * After adding, the field stays open so several items can be added quickly.
 */
export function InlineAddForm({
  buttonLabel,
  inputLabel,
  placeholder,
  onAdd,
  className = '',
}: InlineAddFormProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [title, setTitle] = useState('')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    onAdd(trimmed)
    setTitle('')
  }

  function close() {
    setIsOpen(false)
    setTitle('')
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`flex w-full items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 ${className}`}
      >
        <PlusIcon />
        {buttonLabel}
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className={`space-y-2 ${className}`}>
      <input
        autoFocus
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') close()
        }}
        aria-label={inputLabel}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
      />
      <div className="flex gap-2">
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          disabled={!title.trim()}
        >
          {buttonLabel}
        </button>
        <button
          type="button"
          onClick={close}
          className="rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-900/5"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
