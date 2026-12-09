import type { Card, KanbanState } from '../state/types'

export function makeCard(id: string, overrides: Partial<Card> = {}): Card {
  return {
    id,
    title: `Card ${id}`,
    description: '',
    labels: [],
    dueDate: null,
    priority: 'medium',
    ...overrides,
  }
}

/** Small, predictable state: one board with columns A (a1, a2, a3) and B (b1), plus a second board. */
export function makeState(): KanbanState {
  return {
    activeBoardId: 'board-1',
    boards: [
      {
        id: 'board-1',
        title: 'Board 1',
        columns: [
          { id: 'A', title: 'Column A', cardIds: ['a1', 'a2', 'a3'] },
          { id: 'B', title: 'Column B', cardIds: ['b1'] },
        ],
      },
      {
        id: 'board-2',
        title: 'Board 2',
        columns: [{ id: 'C', title: 'Column C', cardIds: ['c1'] }],
      },
    ],
    cards: {
      a1: makeCard('a1'),
      a2: makeCard('a2'),
      a3: makeCard('a3'),
      b1: makeCard('b1'),
      c1: makeCard('c1'),
    },
  }
}
