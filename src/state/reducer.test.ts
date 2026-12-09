import { describe, expect, it } from 'vitest'
import { makeCard, makeState } from '../test/fixtures'
import { boardReducer, getActiveBoard } from './reducer'

const cardIdsOf = (state: ReturnType<typeof makeState>, columnId: string) =>
  state.boards.flatMap((b) => b.columns).find((c) => c.id === columnId)?.cardIds

describe('boardReducer', () => {
  describe('cards', () => {
    it('adds a card to the end of a column', () => {
      const card = makeCard('new', { title: 'New card' })
      const next = boardReducer(makeState(), { type: 'ADD_CARD', columnId: 'B', card })

      expect(cardIdsOf(next, 'B')).toEqual(['b1', 'new'])
      expect(next.cards.new).toEqual(card)
    })

    it('updates card fields without touching other cards', () => {
      const state = makeState()
      const next = boardReducer(state, {
        type: 'UPDATE_CARD',
        cardId: 'a1',
        changes: { title: 'Renamed', priority: 'high', labels: ['bug'] },
      })

      expect(next.cards.a1).toMatchObject({ title: 'Renamed', priority: 'high', labels: ['bug'] })
      expect(next.cards.a2).toBe(state.cards.a2)
    })

    it('deletes a card and removes it from its column', () => {
      const next = boardReducer(makeState(), { type: 'DELETE_CARD', cardId: 'a2' })

      expect(cardIdsOf(next, 'A')).toEqual(['a1', 'a3'])
      expect(next.cards.a2).toBeUndefined()
    })

    it('moves a card within the same column', () => {
      const next = boardReducer(makeState(), {
        type: 'MOVE_CARD',
        cardId: 'a1',
        toColumnId: 'A',
        toIndex: 2,
      })
      expect(cardIdsOf(next, 'A')).toEqual(['a2', 'a3', 'a1'])
    })

    it('moves a card to another column at the given index', () => {
      const next = boardReducer(makeState(), {
        type: 'MOVE_CARD',
        cardId: 'a2',
        toColumnId: 'B',
        toIndex: 0,
      })
      expect(cardIdsOf(next, 'A')).toEqual(['a1', 'a3'])
      expect(cardIdsOf(next, 'B')).toEqual(['a2', 'b1'])
    })

    it('clamps an out-of-range index to the end of the column', () => {
      const next = boardReducer(makeState(), {
        type: 'MOVE_CARD',
        cardId: 'a1',
        toColumnId: 'B',
        toIndex: 99,
      })
      expect(cardIdsOf(next, 'B')).toEqual(['b1', 'a1'])
    })

    it('returns the same state when a card is "moved" to its current position', () => {
      const state = makeState()
      const next = boardReducer(state, {
        type: 'MOVE_CARD',
        cardId: 'a2',
        toColumnId: 'A',
        toIndex: 1,
      })
      expect(next).toBe(state)
    })
  })

  describe('columns', () => {
    it('adds, renames and reorders columns', () => {
      let state = boardReducer(makeState(), {
        type: 'ADD_COLUMN',
        boardId: 'board-1',
        columnId: 'N',
        title: 'New',
      })
      state = boardReducer(state, {
        type: 'RENAME_COLUMN',
        boardId: 'board-1',
        columnId: 'N',
        title: 'Later',
      })
      state = boardReducer(state, {
        type: 'MOVE_COLUMN',
        boardId: 'board-1',
        columnId: 'N',
        toIndex: 0,
      })

      expect(getActiveBoard(state).columns.map((c) => c.title)).toEqual([
        'Later',
        'Column A',
        'Column B',
      ])
    })

    it('deletes a column together with its cards', () => {
      const next = boardReducer(makeState(), {
        type: 'DELETE_COLUMN',
        boardId: 'board-1',
        columnId: 'A',
      })

      expect(getActiveBoard(next).columns.map((c) => c.id)).toEqual(['B'])
      expect(Object.keys(next.cards).sort()).toEqual(['b1', 'c1'])
    })
  })

  describe('boards', () => {
    it('adds a board with default columns and makes it active', () => {
      const next = boardReducer(makeState(), {
        type: 'ADD_BOARD',
        boardId: 'board-3',
        title: 'Roadmap',
        columnIds: ['x', 'y', 'z'],
      })

      const board = getActiveBoard(next)
      expect(board.title).toBe('Roadmap')
      expect(board.columns.map((c) => c.title)).toEqual(['To do', 'In progress', 'Done'])
    })

    it('deletes the active board and its cards, then activates another board', () => {
      const next = boardReducer(makeState(), { type: 'DELETE_BOARD', boardId: 'board-1' })

      expect(next.boards.map((b) => b.id)).toEqual(['board-2'])
      expect(next.activeBoardId).toBe('board-2')
      expect(Object.keys(next.cards)).toEqual(['c1'])
    })

    it('never deletes the last board', () => {
      const single = boardReducer(makeState(), { type: 'DELETE_BOARD', boardId: 'board-2' })
      expect(boardReducer(single, { type: 'DELETE_BOARD', boardId: 'board-1' })).toBe(single)
    })

    it('ignores switching to a board that does not exist', () => {
      const state = makeState()
      expect(boardReducer(state, { type: 'SET_ACTIVE_BOARD', boardId: 'missing' })).toBe(state)
    })
  })
})
