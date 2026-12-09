/** Today's date as YYYY-MM-DD in the user's local time zone. */
export function todayISO(now = new Date()): string {
  return toISODate(now)
}

export function addDays(days: number, from = new Date()): string {
  const date = new Date(from)
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

export function isOverdue(dueDate: string | null, today = todayISO()): boolean {
  // ISO dates compare correctly as plain strings.
  return dueDate !== null && dueDate < today
}

export function formatDueDate(dueDate: string): string {
  const [year, month, day] = dueDate.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

function toISODate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}
