import type { Card, LabelId, Priority } from '../state/types'

export interface CardFilter {
  query: string
  label: LabelId | 'all'
  priority: Priority | 'all'
}

export const EMPTY_FILTER: CardFilter = { query: '', label: 'all', priority: 'all' }

export function isFilterActive(filter: CardFilter): boolean {
  return filter.query.trim() !== '' || filter.label !== 'all' || filter.priority !== 'all'
}

export function matchesFilter(card: Card, filter: CardFilter): boolean {
  const query = filter.query.trim().toLowerCase()
  const matchesQuery =
    query === '' ||
    card.title.toLowerCase().includes(query) ||
    card.description.toLowerCase().includes(query)
  const matchesLabel = filter.label === 'all' || card.labels.includes(filter.label)
  const matchesPriority = filter.priority === 'all' || card.priority === filter.priority
  return matchesQuery && matchesLabel && matchesPriority
}
