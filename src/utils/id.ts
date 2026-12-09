/** Short random id. `crypto.randomUUID` is available in all modern browsers and in Node. */
export function createId(): string {
  return crypto.randomUUID()
}
