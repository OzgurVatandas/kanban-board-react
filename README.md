# Kanban Board (React + TypeScript)

A drag-and-drop task board in the style of Trello: multiple boards, columns and cards
that can be reordered with the mouse, touch **or keyboard**. Built with React,
TypeScript, Tailwind CSS and [dnd-kit](https://dndkit.com/). All data stays in the
browser (`localStorage`), so there is no backend and no sign-up.

**Live demo:** https://ozgurvatandas.github.io/kanban-board-react/

## Features

- **Multiple boards** – create, rename (click the title), switch and delete boards
- **Columns** – add, rename, delete and reorder columns by dragging their handle
- **Cards** – add cards inline; drag them within a column or to another column
- **Card details** – modal with title, description, labels, due date and priority;
  overdue dates are highlighted
- **Search and filters** – free-text search plus label and priority filters
- **Undo** – undo the last changes (button or <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>Z</kbd>);
  this is why deleting doesn't ask "Are you sure?"
- **Persistence** – everything is saved to `localStorage` automatically
- **Empty states** – for empty boards, empty columns and filters with no results
- **Responsive** – columns snap to the screen width on phones and scroll horizontally
- **Accessible**
  - keyboard drag and drop: focus a card, <kbd>Space</kbd> to pick it up, arrow keys
    to move, <kbd>Space</kbd> to drop, <kbd>Esc</kbd> to cancel; <kbd>Enter</kbd> opens it
  - screen reader announcements use card and column titles
  - modal dialog with focus trap, <kbd>Esc</kbd> to close and focus returned to the opener
  - labelled controls, visible focus ring, respects `prefers-reduced-motion`

## Tech stack

| Area          | Choice                                                   |
| ------------- | -------------------------------------------------------- |
| UI            | React 19, TypeScript                                     |
| Build         | Vite                                                     |
| Styling       | Tailwind CSS v4                                          |
| Drag and drop | @dnd-kit/core + @dnd-kit/sortable                        |
| State         | `useReducer` + React Context (no external state library) |
| Unit tests    | Vitest + React Testing Library + jsdom                   |
| E2E tests     | Cypress                                                  |
| Quality       | ESLint (typescript-eslint, react-hooks), Prettier        |
| CI/CD         | GitHub Actions → GitHub Pages                            |

## Getting started

Requires Node.js 22.12+ (developed with Node 24).

```bash
npm install
npm run dev        # http://localhost:5173/kanban-board-react/
```

| Script               | What it does                                            |
| -------------------- | ------------------------------------------------------- |
| `npm run dev`        | Start the dev server                                    |
| `npm run build`      | Type-check and build to `dist/`                         |
| `npm run preview`    | Serve the production build locally                      |
| `npm run lint`       | Run ESLint                                              |
| `npm run format`     | Format all files with Prettier                          |
| `npm test`           | Run unit and component tests once                       |
| `npm run test:watch` | Run tests in watch mode                                 |
| `npm run test:e2e`   | Start the dev server and run the Cypress specs headless |
| `npm run cy:open`    | Open the Cypress UI (dev server must be running)        |

## Testing

- **Reducer tests** (`src/state/*.test.ts`) cover every board/column/card action,
  the undo history and `localStorage` loading.
- **Component tests** (`src/App.test.tsx`, `src/components/Modal.test.tsx`) use
  React Testing Library the way a user would: add a card, edit it in the modal,
  delete and undo, filter, create a board, and check the modal's focus handling.
- **End-to-end** (`cypress/e2e/kanban.cy.ts`) runs in a real browser: creates a card
  (and checks it survives a reload), then moves a card to another column with the
  keyboard and undoes the move.

The GitHub Actions workflow runs lint, unit tests and the build on every push and
pull request, and deploys `main` to GitHub Pages. Cypress runs locally only.

## Project structure

```
src/
├── state/                 # all data logic, no JSX except the provider
│   ├── types.ts           # Board, Column, Card and the action union
│   ├── reducer.ts         # pure boardReducer + small helpers
│   ├── history.ts         # undo wrapper around boardReducer
│   ├── storage.ts         # localStorage load/save with fallback
│   ├── initialState.ts    # demo data for the first visit
│   ├── constants.ts       # labels, priorities, default columns
│   ├── boardContext.ts    # React context
│   ├── BoardProvider.tsx  # useReducer + persistence
│   └── useBoard.ts        # hook to read state / dispatch
├── components/
│   ├── Board.tsx          # DndContext, drag handlers, column list
│   ├── BoardColumn.tsx    # sortable column with its cards
│   ├── TaskCard.tsx       # sortable card
│   ├── CardModal.tsx      # card details form
│   ├── Modal.tsx          # reusable accessible dialog
│   ├── Header.tsx, FilterBar.tsx, NewBoardModal.tsx,
│   └── EditableTitle.tsx, InlineAddForm.tsx, Icons.tsx
├── utils/                 # filter, date and id helpers
├── App.tsx                # page layout and UI-only state (filters, open modal)
└── main.tsx
cypress/e2e/               # Cypress specs
.github/workflows/         # CI + GitHub Pages deployment
```

## Design decisions

**`useReducer` + Context instead of Redux/Zustand.** The app has one store and a dozen
actions, which React handles well on its own. Every change goes through a single pure
reducer, so the logic is easy to unit test without rendering anything.

**Normalized cards.** Columns keep an ordered list of card ids, and the cards live in one
`cards` object keyed by id. Moving a card only changes two id arrays, and editing a card
doesn't require walking through boards and columns.

**Ids are created outside the reducer.** Components generate ids (`crypto.randomUUID`)
and pass them in the action, which keeps the reducer pure and the tests deterministic.

**Undo as a reducer wrapper.** `historyReducer` wraps `boardReducer`: before each
data-changing action it pushes the current state onto a stack (max 30 entries), and
`UNDO` pops it. Because the state is immutable, a snapshot is just a reference, not a
copy. Actions that change nothing return the same object and are not recorded;
switching boards is not recorded either.

**One drag = one action.** While a card is being dragged, `Board` keeps a temporary copy
of the column order in local state (so the card can visually jump between columns). The
global state is updated once on drop with a single `MOVE_CARD`, which means the undo
history isn't flooded with intermediate positions and a cancelled drag needs no cleanup.

**Drag is paused while filtering.** With filters on, a column only shows some of its
cards, so a drop position in the visible list doesn't map cleanly to a position in the
full list. Instead of guessing, drag and drop is disabled and a hint is shown.

**UI state stays local.** Search filters and which modal is open live in `App` with
`useState`. They aren't saved or undone, so they don't belong in the reducer.

**No component or icon library.** The modal, inline forms and icons are small and
written by hand, which keeps the bundle small and shows how focus management works.

## License

[MIT](LICENSE) © Özgür Vatandaş
