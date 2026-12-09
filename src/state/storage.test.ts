import { describe, expect, it } from 'vitest'
import { makeState } from '../test/fixtures'
import { loadState, saveState, STORAGE_KEY } from './storage'

describe('storage', () => {
  it('round-trips the state through localStorage', () => {
    const state = makeState()
    saveState(state)
    expect(loadState()).toEqual(state)
  })

  it('falls back to demo data when the saved value is invalid', () => {
    localStorage.setItem(STORAGE_KEY, '{not json')
    expect(loadState().boards.length).toBeGreaterThan(0)

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ boards: [] }))
    expect(loadState().boards.length).toBeGreaterThan(0)
  })
})
