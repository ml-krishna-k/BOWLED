// Minimal ESM resolve hook so plain `node --experimental-strip-types` can
// follow this project's `@/*` → `src/*` path alias (configured for
// Vite/TypeScript in tsconfig.json + vite.config.ts, but meaningless to
// Node's own resolver). Only used by scripts/prerender.mjs at build time —
// never shipped to the browser or the server.
import { existsSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const SRC_DIR = path.resolve(import.meta.dirname, '..', 'src')

export function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith('@/')) {
    const withoutPrefix = specifier.slice(2)
    const base = path.join(SRC_DIR, withoutPrefix)
    const candidate = ['.ts', '.tsx'].map((ext) => `${base}${ext}`).find(existsSync) ?? base
    return nextResolve(pathToFileURL(candidate).href, context)
  }
  return nextResolve(specifier, context)
}
