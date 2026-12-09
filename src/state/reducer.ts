import { DEFAULT_COLUMN_TITLES } from './constants'
import type { Board, BoardAction, Column, KanbanState } from './types'

/**
 * Pure reducer for all board data. Ids are created by the caller (not here),
 * which keeps the reducer deterministic and easy to unit test.
 *
 * Convention: when an action changes nothing, the *same* state object is
 * returned. The undo history relies on this to skip no-op actions.
 */
export function boardReducer(state: KanbanState, action: BoardAction): KanbanState {
  switch (action.type) {
    case 'ADD_BOARD': {
      const columns = DEFAULT_COLUMN_TITLES.map((title, i) => ({
        id: action.columnIds[i],
        title,
        cardIds: [],
      }))
      const board: Board = { id: action.boardId, title: action.title, columns }
      return { ...state, boards: [...state.boards, board], activeBoardId: board.id }
    }

    case 'RENAME_BOARD':
      return updateBoard(state, action.boardId, (board) => ({ ...board, title: action.title }))

    case 'DELETE_BOARD': {
      const board = findBoard(state, action.boardId)
      // There must always be at least one board.
      if (!board || state.boards.length === 1) return state

      const boards = state.boards.filter((b) => b.id !== action.boardId)
      const activeBoardId =
        state.activeBoardId === action.boardId ? boards[0].id : state.activeBoardId
      return {
        ...state,
        boards,
        cards: omitKeys(
          state.cards,
          board.columns.flatMap((c) => c.cardIds),
        ),
        activeBoardId,
      }
    }

    case 'SET_ACTIVE_BOARD':
      if (state.activeBoardId === action.boardId || !findBoard(state, action.boardId)) return state
      return { ...state, activeBoardId: action.boardId }

    case 'ADD_COLUMN':
      return updateBoard(state, action.boardId, (board) => ({
        ...board,
        columns: [...board.columns, { id: action.columnId, title: action.title, cardIds: [] }],
      }))

    case 'RENAME_COLUMN':
      return updateColumn(state, action.boardId, action.columnId, (column) => ({
        ...column,
        title: action.title,
      }))

    case 'DELETE_COLUMN': {
      const column = findBoard(state, action.boardId)?.columns.find((c) => c.id === action.columnId)
      if (!column) return state
      const withoutColumn = updateBoard(state, action.boardId, (board) => ({
        ...board,
        columns: board.columns.filter((c) => c.id !== action.columnId),
      }))
      // Cards belong to exactly one column, so they are deleted with it.
      return { ...withoutColumn, cards: omitKeys(state.cards, column.cardIds) }
    }

    case 'MOVE_COLUMN':
      return updateBoard(state, action.boardId, (board) => {
        const from = board.columns.findIndex((c) => c.id === action.columnId)
        if (from === -1 || from === action.toIndex) return board
        return { ...board, columns: moveItem(board.columns, from, action.toIndex) }
      })

    case 'ADD_CARD': {
      const board = findBoardOfColumn(state, action.columnId)
      if (!board) return state
      const withCard = updateColumn(state, board.id, action.columnId, (column) => ({
        ...column,
        cardIds: [...column.cardIds, action.card.id],
      }))
      return { ...withCard, cards: { ...state.cards, [action.card.id]: action.card } }
    }

    case 'UPDATE_CARD': {
      const card = state.cards[action.cardId]
      if (!card) return state
      return { ...state, cards: { ...state.cards, [card.id]: { ...card, ...action.changes } } }
    }

    case 'DELETE_CARD': {
      if (!state.cards[action.cardId]) return state
      return {
        ...state,
        boards: state.boards.map((board) => ({
          ...board,
          columns: board.columns.map((column) =>
            column.cardIds.includes(action.cardId)
              ? { ...column, cardIds: column.cardIds.filter((id) => id !== action.cardId) }
              : column,
          ),
        })),
        cards: omitKeys(state.cards, [action.cardId]),
      }
    }

    case 'MOVE_CARD': {
      const board = findBoardOfColumn(state, action.toColumnId)
      const source = board?.columns.find((c) => c.cardIds.includes(action.cardId))
      if (!board || !source) return state

      // Same position: nothing to do (and nothing to undo).
      if (
        source.id === action.toColumnId &&
        source.cardIds.indexOf(action.cardId) === action.toIndex
      ) {
        return state
      }

      // Remove the card from its column, then insert it at the target index.
      // Within one column this is exactly an "array move".
      const columns = board.columns.map((column) => ({
        ...column,
        cardIds: column.cardIds.filter((id) => id !== action.cardId),
      }))
      const target = columns.find((c) => c.id === action.toColumnId)!
      const index = clamp(action.toIndex, 0, target.cardIds.length)
      target.cardIds.splice(index, 0, action.cardId)

      return updateBoard(state, board.id, (b) => ({ ...b, columns }))
    }

    default:
      return state
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export function findBoard(state: KanbanState, boardId: string): Board | undefined {
  return state.boards.find((b) => b.id === boardId)
}

export function getActiveBoard(state: KanbanState): Board {
  return findBoard(state, state.activeBoardId) ?? state.boards[0]
}

function findBoardOfColumn(state: KanbanState, columnId: string): Board | undefined {
  return state.boards.find((b) => b.columns.some((c) => c.id === columnId))
}

function updateBoard(
  state: KanbanState,
  boardId: string,
  update: (board: Board) => Board,
): KanbanState {
  let changed = false
  const boards = state.boards.map((board) => {
    if (board.id !== boardId) return board
    const next = update(board)
    changed = next !== board
    return next
  })
  return changed ? { ...state, boards } : state
}

function updateColumn(
  state: KanbanState,
  boardId: string,
  columnId: string,
  update: (column: Column) => Column,
): KanbanState {
  return updateBoard(state, boardId, (board) => {
    if (!board.columns.some((c) => c.id === columnId)) return board
    return {
      ...board,
      columns: board.columns.map((c) => (c.id === columnId ? update(c) : c)),
    }
  })
}

export function moveItem<T>(items: T[], from: number, to: number): T[] {
  const result = [...items]
  const [item] = result.splice(from, 1)
  result.splice(clamp(to, 0, result.length), 0, item)
  return result
}

function omitKeys<T>(record: Record<string, T>, keys: string[]): Record<string, T> {
  const result = { ...record }
  for (const key of keys) delete result[key]
  return result
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}
