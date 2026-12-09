import type { LabelId, Priority } from './types'

// Tailwind only ships classes it can find as complete strings in the source,
// so colors are spelled out here instead of being built dynamically.
export const LABELS: Record<LabelId, { name: string; className: string }> = {
  bug: { name: 'Bug', className: 'bg-rose-100 text-rose-800 ring-rose-200' },
  feature: { name: 'Feature', className: 'bg-sky-100 text-sky-800 ring-sky-200' },
  design: { name: 'Design', className: 'bg-violet-100 text-violet-800 ring-violet-200' },
  docs: { name: 'Docs', className: 'bg-amber-100 text-amber-800 ring-amber-200' },
  research: { name: 'Research', className: 'bg-emerald-100 text-emerald-800 ring-emerald-200' },
}

export const LABEL_IDS = Object.keys(LABELS) as LabelId[]

export const PRIORITIES: Record<Priority, { name: string; className: string }> = {
  high: { name: 'High', className: 'bg-red-500' },
  medium: { name: 'Medium', className: 'bg-amber-400' },
  low: { name: 'Low', className: 'bg-slate-300' },
}

export const PRIORITY_IDS = Object.keys(PRIORITIES) as Priority[]

export const DEFAULT_COLUMN_TITLES = ['To do', 'In progress', 'Done'] as const
