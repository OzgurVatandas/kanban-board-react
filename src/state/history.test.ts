import { describe, expect, it } from 'vitest'
import { makeState } from '../test/fixtures'
import { createHistory, HISTORY_LIMIT, historyReducer } from './history'

describe('historyReducer', () => {
  it('undoes the last change', () => {
    const initial = createHistory(makeState())
    const changed = historyReducer(initial, { type: 'DELETE_CARD', cardId: 'a1' })

    expect(changed.present.cards.a1).toBeUndefined()
    expect(changed.past.at(-1)?.label).toBe('Delete card')

    const undone = historyReducer(changed, { type: 'UNDO' })
    expect(undone.present).toBe(initial.present)
    expect(undone.past).toHaveLength(0)
  })

  it('does not record actions that change nothing', () => {
    const initial = createHistory(makeState())
    const next = historyReducer(initial, { type: 'DELETE_CARD', cardId: 'missing' })
    expect(next).toBe(initial)
  })

  it('does not record switching boards', () => {
    const next = historyReducer(createHistory(makeState()), {
      type: 'SET_ACTIVE_BOARD',
      boardId: 'board-2',
    })
    expect(next.present.activeBoardId).toBe('board-2')
    expect(next.past).toHaveLength(0)
  })

  it('does nothing when there is nothing to undo', () => {
    const initial = createHistory(makeState())
    expect(historyReducer(initial, { type: 'UNDO' })).toBe(initial)
  })

  it(`keeps at most ${HISTORY_LIMIT} steps`, () => {
    let history = createHistory(makeState())
    for (let i = 0; i < HISTORY_LIMIT + 5; i++) {
      history = historyReducer(history, {
        type: 'RENAME_BOARD',
        boardId: 'board-1',
        title: `Title ${i}`,
      })
    }
    expect(history.past).toHaveLength(HISTORY_LIMIT)
  })
})
