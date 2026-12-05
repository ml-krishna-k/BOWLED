/**
 * Tailwind's `display` utilities (`hidden`, `flex`, `inline-flex`, etc.) all
 * have equal CSS specificity, so when two of them land on the same element
 * — e.g. a component hardcodes `inline-flex` and a caller passes `hidden
 * sm:inline-flex` to toggle visibility per breakpoint — the one that wins
 * depends on generated stylesheet order, not on which appears later in the
 * `class` attribute. That silently breaks responsive show/hide (a hardcoded
 * `inline-flex` can beat a later `hidden`, so both states render at once).
 *
 * This keeps only the last `display` utility per responsive variant (the
 * part before the final `:`), so a later class always wins as a developer
 * would expect — without pulling in the full tailwind-merge dependency for
 * one conflict class.
 */
const DISPLAY_UTILITIES = new Set([
  'hidden',
  'block',
  'inline',
  'inline-block',
  'flex',
  'inline-flex',
  'grid',
  'inline-grid',
  'table',
  'inline-table',
  'flow-root',
  'contents',
])

export function cn(...classes: Array<string | false | null | undefined>): string {
  const tokens = classes.filter(Boolean).join(' ').split(/\s+/).filter(Boolean)

  const lastDisplayIndexByVariant = new Map<string, number>()
  tokens.forEach((token, i) => {
    const bare = token.replace(/^!/, '')
    const lastColon = bare.lastIndexOf(':')
    const variant = lastColon === -1 ? '' : bare.slice(0, lastColon)
    const utility = lastColon === -1 ? bare : bare.slice(lastColon + 1)
    if (DISPLAY_UTILITIES.has(utility)) {
      lastDisplayIndexByVariant.set(variant, i)
    }
  })

  return tokens
    .filter((token, i) => {
      const bare = token.replace(/^!/, '')
      const lastColon = bare.lastIndexOf(':')
      const variant = lastColon === -1 ? '' : bare.slice(0, lastColon)
      const utility = lastColon === -1 ? bare : bare.slice(lastColon + 1)
      if (!DISPLAY_UTILITIES.has(utility)) return true
      return lastDisplayIndexByVariant.get(variant) === i
    })
    .join(' ')
}
