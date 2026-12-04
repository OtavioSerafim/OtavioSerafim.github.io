const SECRET = 'fantasma'

export function matchesSecret(input: string): boolean {
  return input.trim().toLowerCase() === SECRET
}
