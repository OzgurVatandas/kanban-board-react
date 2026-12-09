import { LABEL_IDS, LABELS, PRIORITIES, PRIORITY_IDS } from '../state/constants'
import type { LabelId, Priority } from '../state/types'
import { EMPTY_FILTER, isFilterActive, type CardFilter } from '../utils/filter'
import { SearchIcon } from './Icons'

interface FilterBarProps {
  filter: CardFilter
  onChange: (filter: CardFilter) => void
}

const selectClass =
  'rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 shadow-sm'

export function FilterBar({ filter, onChange }: FilterBarProps) {
  const active = isFilterActive(filter)

  return (
    <div role="search" className="flex flex-wrap items-center gap-2">
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={filter.query}
          onChange={(event) => onChange({ ...filter, query: event.target.value })}
          placeholder="Search cards"
          aria-label="Search cards"
          className="w-48 rounded-lg border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-sm shadow-sm sm:w-60"
        />
      </div>

      <select
        aria-label="Filter by label"
        value={filter.label}
        onChange={(event) => onChange({ ...filter, label: event.target.value as LabelId | 'all' })}
        className={selectClass}
      >
        <option value="all">All labels</option>
        {LABEL_IDS.map((label) => (
          <option key={label} value={label}>
            {LABELS[label].name}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by priority"
        value={filter.priority}
        onChange={(event) =>
          onChange({ ...filter, priority: event.target.value as Priority | 'all' })
        }
        className={selectClass}
      >
        <option value="all">All priorities</option>
        {PRIORITY_IDS.map((priority) => (
          <option key={priority} value={priority}>
            {PRIORITIES[priority].name}
          </option>
        ))}
      </select>

      {active && (
        <>
          <button
            type="button"
            onClick={() => onChange(EMPTY_FILTER)}
            className="rounded-lg px-2 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
          >
            Clear filters
          </button>
          <p className="w-full text-xs text-slate-500 lg:w-auto">
            Drag and drop is paused while filters are active.
          </p>
        </>
      )}
    </div>
  )
}
