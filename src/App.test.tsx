import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'
import { BoardProvider } from './state/BoardProvider'
import { STORAGE_KEY } from './state/storage'
import { makeState } from './test/fixtures'

function renderApp() {
  const user = userEvent.setup()
  render(
    <BoardProvider initialState={makeState()}>
      <App />
    </BoardProvider>,
  )
  return { user }
}

const column = (name: string) => screen.getByRole('region', { name: `Column ${name}` })

describe('App', () => {
  it('renders the active board with its columns and cards', () => {
    renderApp()

    expect(screen.getByRole('button', { name: 'Rename board Board 1' })).toBeInTheDocument()
    expect(within(column('Column A')).getAllByTestId('card')).toHaveLength(3)
    expect(within(column('Column B')).getByText('Card b1')).toBeInTheDocument()
  })

  it('adds a card to a column and saves it to localStorage', async () => {
    const { user } = renderApp()
    const columnB = column('Column B')

    await user.click(within(columnB).getByRole('button', { name: 'Add card' }))
    await user.type(
      within(columnB).getByLabelText('New card title in Column B'),
      'Write tests{Enter}',
    )

    expect(within(columnB).getByText('Write tests')).toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEY)).toContain('Write tests')
  })

  it('edits a card in the details modal', async () => {
    const { user } = renderApp()

    await user.click(screen.getByText('Card a1'))
    const dialog = screen.getByRole('dialog', { name: 'Card details' })

    const title = within(dialog).getByLabelText('Title')
    await user.clear(title)
    await user.type(title, 'Ship it')
    await user.click(within(dialog).getByRole('button', { name: 'Bug' }))
    await user.selectOptions(within(dialog).getByLabelText('Priority'), 'high')
    await user.click(within(dialog).getByRole('button', { name: 'Save' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    const card = screen.getByText('Ship it').closest('[data-testid="card"]') as HTMLElement
    expect(within(card).getByText('Bug')).toBeInTheDocument()
    expect(within(card).getByText('High')).toBeInTheDocument()
  })

  it('deletes a column and restores it with undo', async () => {
    const { user } = renderApp()

    await user.click(screen.getByRole('button', { name: 'Delete column Column A' }))
    expect(screen.queryByRole('region', { name: 'Column Column A' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /undo/i }))
    expect(within(column('Column A')).getAllByTestId('card')).toHaveLength(3)
  })

  it('filters cards by search text and shows an empty state', async () => {
    const { user } = renderApp()

    await user.type(screen.getByRole('searchbox', { name: 'Search cards' }), 'a2')

    expect(within(column('Column A')).getAllByTestId('card')).toHaveLength(1)
    expect(within(column('Column B')).getByText('No cards match the filters')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(within(column('Column A')).getAllByTestId('card')).toHaveLength(3)
  })

  it('creates a new board and switches to it', async () => {
    const { user } = renderApp()

    await user.click(screen.getByRole('button', { name: 'New board' }))
    await user.type(screen.getByLabelText('Board name'), 'Roadmap{Enter}')

    expect(screen.getByRole('combobox', { name: 'Current board' })).toHaveDisplayValue('Roadmap')
    expect(screen.getByRole('region', { name: 'Column To do' })).toBeInTheDocument()
    expect(screen.getAllByText('No cards yet — drop one here')).toHaveLength(3)
  })
})
