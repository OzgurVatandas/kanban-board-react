import { addDays } from '../utils/date'
import type { Card, KanbanState } from './types'

function card(id: string, title: string, extra: Partial<Card> = {}): Card {
  return { id, title, description: '', labels: [], dueDate: null, priority: 'medium', ...extra }
}

/** Demo content shown on the first visit (or after localStorage is cleared). */
export function createDemoState(): KanbanState {
  const cards: Card[] = [
    card('c1', 'Write landing page copy', {
      description: 'Headline, three feature blurbs and a call to action.',
      labels: ['docs'],
      priority: 'medium',
      dueDate: addDays(5),
    }),
    card('c2', 'Design pricing page', {
      description: 'Two tiers, monthly/yearly toggle. Check contrast on the highlighted plan.',
      labels: ['design'],
      priority: 'high',
      dueDate: addDays(2),
    }),
    card('c3', 'Compare analytics providers', {
      description: 'Privacy-friendly options only. Summarize pricing and data retention.',
      labels: ['research'],
      priority: 'low',
    }),
    card('c4', 'Sign-up form validation', {
      description: 'Inline errors, accessible error messages, disable submit while sending.',
      labels: ['feature'],
      priority: 'high',
      dueDate: addDays(1),
    }),
    card('c5', 'Fix layout shift on mobile nav', {
      labels: ['bug'],
      priority: 'medium',
      dueDate: addDays(-1),
    }),
    card('c6', 'Set up CI pipeline', {
      description: 'Lint, unit tests and build on every push. Deploy main to GitHub Pages.',
      labels: ['feature', 'docs'],
      priority: 'low',
    }),
    card('p1', 'Book dentist appointment', { priority: 'medium', dueDate: addDays(7) }),
    card('p2', 'Read "Refactoring UI"', { labels: ['research'], priority: 'low' }),
    card('p3', 'Renew passport', { priority: 'high', dueDate: addDays(14) }),
  ]

  return {
    activeBoardId: 'b-launch',
    boards: [
      {
        id: 'b-launch',
        title: 'Product launch',
        columns: [
          { id: 'col-backlog', title: 'Backlog', cardIds: ['c1', 'c3'] },
          { id: 'col-progress', title: 'In progress', cardIds: ['c2', 'c4'] },
          { id: 'col-review', title: 'Review', cardIds: ['c5'] },
          { id: 'col-done', title: 'Done', cardIds: ['c6'] },
        ],
      },
      {
        id: 'b-personal',
        title: 'Personal',
        columns: [
          { id: 'col-p-todo', title: 'To do', cardIds: ['p1', 'p3'] },
          { id: 'col-p-doing', title: 'Doing', cardIds: ['p2'] },
          { id: 'col-p-done', title: 'Done', cardIds: [] },
        ],
      },
    ],
    cards: Object.fromEntries(cards.map((c) => [c.id, c])),
  }
}
