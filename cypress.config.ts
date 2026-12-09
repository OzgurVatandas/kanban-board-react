import { defineConfig } from 'cypress'

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5173/kanban-board-react/',
    supportFile: false,
    video: false,
    viewportWidth: 1400,
    viewportHeight: 900,
  },
})
