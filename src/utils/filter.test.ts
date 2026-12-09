import { describe, expect, it } from 'vitest'
import { makeCard } from '../test/fixtures'
import { EMPTY_FILTER, isFilterActive, matchesFilter } from './filter'

const card = makeCard('1', {
  title: 'Fix login bug',
  description: 'Happens on Safari only',
  labels: ['bug'],
  priority: 'high',
})

describe('matchesFilter', () => {
  it('matches everything with an empty filter', () => {
    expect(isFilterActive(EMPTY_FILTER)).toBe(false)
    expect(matchesFilter(card, EMPTY_FILTER)).toBe(true)
  })

  it('searches title and description, case-insensitively', () => {
    expect(matchesFilter(card, { ...EMPTY_FILTER, query: 'LOGIN' })).toBe(true)
    expect(matchesFilter(card, { ...EMPTY_FILTER, query: 'safari' })).toBe(true)
    expect(matchesFilter(card, { ...EMPTY_FILTER, query: 'chrome' })).toBe(false)
  })

  it('filters by label and priority together', () => {
    expect(matchesFilter(card, { ...EMPTY_FILTER, label: 'bug', priority: 'high' })).toBe(true)
    expect(matchesFilter(card, { ...EMPTY_FILTER, label: 'bug', priority: 'low' })).toBe(false)
    expect(matchesFilter(card, { ...EMPTY_FILTER, label: 'design' })).toBe(false)
  })
})
