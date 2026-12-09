// End-to-end flow against the real app: create a card, then move it to another
// column with the keyboard (the same code path dnd-kit uses for mouse drags).

const column = (name: string) => cy.get(`section[aria-label="Column ${name}"]`)

describe('Kanban board', () => {
  beforeEach(() => {
    // Start every test from the demo board.
    cy.clearLocalStorage()
    cy.visit('/')
  })

  it('creates a card in a column', () => {
    column('Backlog').within(() => {
      cy.contains('button', 'Add card').click()
      cy.get('input[aria-label="New card title in Backlog"]').type('Prepare release notes{enter}')
      cy.contains('[data-testid="card"]', 'Prepare release notes').should('be.visible')
    })

    // Persisted after a reload.
    cy.reload()
    column('Backlog').contains('[data-testid="card"]', 'Prepare release notes')
  })

  it('moves a card to the next column with the keyboard', () => {
    column('Backlog').contains('[data-testid="card"]', 'Write landing page copy').as('card')

    cy.get('@card').focus().type(' ') // pick up
    cy.wait(200)
    cy.focused().type('{rightArrow}') // move one column to the right
    cy.wait(300)
    // The card is re-rendered inside the new column, so the browser may move focus
    // to <body>. dnd-kit listens on the window while dragging, so typing there works.
    cy.get('body').type(' ') // drop

    column('In progress').contains('[data-testid="card"]', 'Write landing page copy')
    column('Backlog').should('not.contain', 'Write landing page copy')

    // The move is a single undo step.
    cy.contains('button', 'Undo').click()
    column('Backlog').contains('[data-testid="card"]', 'Write landing page copy')
  })
})
