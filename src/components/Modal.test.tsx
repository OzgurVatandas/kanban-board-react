import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { Modal } from './Modal'

function ModalExample() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(true)}>Open</button>
      {open && (
        <Modal title="Example" onClose={() => setOpen(false)}>
          <input aria-label="Name" data-autofocus />
          <button>Save</button>
        </Modal>
      )}
    </>
  )
}

describe('Modal', () => {
  it('is an accessible dialog that focuses the autofocus field', async () => {
    const user = userEvent.setup()
    render(<ModalExample />)

    await user.click(screen.getByRole('button', { name: 'Open' }))

    expect(screen.getByRole('dialog', { name: 'Example' })).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByLabelText('Name')).toHaveFocus()
  })

  it('keeps focus inside the dialog when tabbing', async () => {
    const user = userEvent.setup()
    render(<ModalExample />)
    await user.click(screen.getByRole('button', { name: 'Open' }))

    await user.tab() // Save
    await user.tab() // wraps to the close button (first focusable element)
    expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus()

    await user.tab({ shift: true }) // wraps back to the last element
    expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus()
  })

  it('closes on Escape and returns focus to the opener', async () => {
    const user = userEvent.setup()
    render(<ModalExample />)
    const opener = screen.getByRole('button', { name: 'Open' })
    await user.click(opener)

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(opener).toHaveFocus()
  })
})
