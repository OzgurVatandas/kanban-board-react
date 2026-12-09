export type Priority = 'low' | 'medium' | 'high'

export type LabelId = 'bug' | 'feature' | 'design' | 'docs' | 'research'

export interface Card {
  id: string
  title: string
  description: string
  labels: LabelId[]
  /** ISO date string (YYYY-MM-DD) or null when the card has no due date. */
  dueDate: string | null
  priority: Priority
}

export interface Column {
  id: string
  title: string
  /** Card ids in display order. The cards themselves live in `KanbanState.cards`. */
  cardIds: string[]
}

export interface Board {
  id: string
  title: string
  columns: Column[]
}

export interface KanbanState {
  boards: Board[]
  /** All cards of all boards, keyed by id (normalized so updates don't need deep nesting). */
  cards: Record<string, Card>
  activeBoardId: string
}

export type BoardAction =
  | { type: 'ADD_BOARD'; boardId: string; title: string; columnIds: [string, string, string] }
  | { type: 'RENAME_BOARD'; boardId: string; title: string }
  | { type: 'DELETE_BOARD'; boardId: string }
  | { type: 'SET_ACTIVE_BOARD'; boardId: string }
  | { type: 'ADD_COLUMN'; boardId: string; columnId: string; title: string }
  | { type: 'RENAME_COLUMN'; boardId: string; columnId: string; title: string }
  | { type: 'DELETE_COLUMN'; boardId: string; columnId: string }
  | { type: 'MOVE_COLUMN'; boardId: string; columnId: string; toIndex: number }
  | { type: 'ADD_CARD'; columnId: string; card: Card }
  | { type: 'UPDATE_CARD'; cardId: string; changes: Partial<Omit<Card, 'id'>> }
  | { type: 'DELETE_CARD'; cardId: string }
  | { type: 'MOVE_CARD'; cardId: string; toColumnId: string; toIndex: number }
