import { useState } from 'react'

interface EditableTitleProps {
  value: string
  onSave: (value: string) => void
  /** Accessible name, e.g. "Rename column Backlog". */
  label: string
  className?: string
}

/** Shows a title as a button; clicking it turns it into an input. Enter/blur saves, Escape cancels. */
export function EditableTitle({ value, onSave, label, className = '' }: EditableTitleProps) {
  const [draft, setDraft] = useState<string | null>(null)

  if (draft === null) {
    return (
      <button
        type="button"
        onClick={() => setDraft(value)}
        aria-label={label}
        title="Click to rename"
        className={`min-w-0 truncate rounded px-1 text-left hover:bg-slate-900/5 ${className}`}
      >
        {value}
      </button>
    )
  }

  function commit() {
    const trimmed = (draft ?? '').trim()
    if (trimmed && trimmed !== value) onSave(trimmed)
    setDraft(null)
  }

  return (
    <input
      autoFocus
      value={draft}
      aria-label={label}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === 'Enter') commit()
        if (event.key === 'Escape') setDraft(null)
      }}
      className={`min-w-0 rounded border border-indigo-400 bg-white px-1 outline-none ring-2 ring-indigo-200 ${className}`}
    />
  )
}
