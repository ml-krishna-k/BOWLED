// Notifies IndexNow (https://www.indexnow.org) after a successful Bowled
// production deployment. Triggered by .github/workflows/indexnow.yml on
// GitHub's `deployment_status` event — see that file for why, and
// docs/INDEXNOW.md for the full design writeup.
//
// Zero npm dependencies: uses Node's built-in `fetch` (stable since Node
// 18) and shells out to the `git` already present on the runner. Only
// needs `--experimental-strip-types` (native to Node >=22.6, already
// pinned in package.json's "engines") to import seo-landings.ts directly,
// so the indexable-route list can never drift from the real sitemap/router.
//
// State (which commit was last notified, and the URL set at that point) is
// persisted by the workflow via actions/cache — nothing here talks to a
// database or external service beyond the single IndexNow POST.
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import path from 'node:path'

const REPO_ROOT = path.resolve(import.meta.dirname, '..')
const SITE_ORIGIN = 'https://bowled.store'
const STATE_PATH = path.join(REPO_ROOT, 'indexnow', 'state.json')
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow'

/**
 * Directory/file prefixes (relative to repo root) that determine each
 * route's content. A route is treated as "updated" when git reports a
 * changed file under one of its prefixes between the last-notified commit
 * and the current one. Landings share one data file and one template, so
 * either one touches every landing slug — over-notifying a sibling page is
 * harmless; under-notifying a real change is the failure mode to avoid.
 */
const HOME_OWNERS = [
  'src/pages/Home.tsx',
  'src/components/sections/',
  'src/components/layout/',
  'src/data/faq.ts',
  'src/data/testimonials.ts',
  'src/data/menu.ts',
  'src/lib/constants.ts',
  'src/lib/schema-builders.ts',
  'src/components/seo/',
]
const BUSINESS_OWNERS = ['src/pages/business/', 'src/components/business/', 'src/data/business.ts']
const LANDING_OWNERS = ['src/data/seo-landings.ts', 'src/pages/seo/LocalSeoLanding.tsx']

function ownedBy(changedFiles, prefixes) {
  return changedFiles.some((f) => prefixes.some((p) => f === p || f.startsWith(p)))
}

/** Finds the IndexNow key from its verification file in public/ — the key
 *  itself, not a copy of it, so rotating the file is the only update needed. */
async function readIndexNowKey() {
  const publicDir = path.join(REPO_ROOT, 'public')
  const entries = await readdir(publicDir)
  const keyFile = entries.find((f) => /^[a-f0-9]{32}\.txt$/i.test(f))
  if (!keyFile) throw new Error('No IndexNow key file (32 hex chars + .txt) found in public/')
  const key = (await readFile(path.join(publicDir, keyFile), 'utf8')).trim()
  return { key, keyLocation: `${SITE_ORIGIN}/${keyFile}` }
}

async function readLandingSlugs() {
  const { LANDINGS } = await import('../src/data/seo-landings.ts')
  return LANDINGS.map((l) => l.slug)
}

function currentUrlList(slugs) {
  return [`${SITE_ORIGIN}/`, `${SITE_ORIGIN}/business`, ...slugs.map((s) => `${SITE_ORIGIN}/${s}`)]
}

async function loadState() {
  if (!existsSync(STATE_PATH)) return { lastSha: null, urls: [] }
  try {
    return JSON.parse(await readFile(STATE_PATH, 'utf8'))
  } catch {
    console.warn('[indexnow] state.json was unreadable — treating as first run')
    return { lastSha: null, urls: [] }
  }
}

async function saveState(state) {
  await mkdir(path.dirname(STATE_PATH), { recursive: true })
  await writeFile(STATE_PATH, JSON.stringify(state, null, 2) + '\n', 'utf8')
}

function changedFilesSince(lastSha, currentSha) {
  if (!lastSha || lastSha === currentSha) return null
  try {
    const out = execFileSync('git', ['diff', '--name-only', lastSha, currentSha], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    })
    return out.split('\n').map((l) => l.trim()).filter(Boolean)
  } catch (e) {
    // Shallow clone, force-push, or unknown SHA — can't diff. Caller treats
    // this as "diff unavailable" and conservatively resubmits everything.
    console.warn(`[indexnow] git diff ${lastSha}..${currentSha} failed (${e.message}) — will resubmit all routes`)
    return null
  }
}

async function submit(urls, key, keyLocation) {
  const host = new URL(SITE_ORIGIN).host
  const res = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key, keyLocation, urlList: urls }),
  })
  const body = await res.text().catch(() => '')
  return { ok: res.ok, status: res.status, body }
}

async function main() {
  const currentSha = process.env.INDEXNOW_SHA
  if (!currentSha) throw new Error('INDEXNOW_SHA env var is required (the deployed commit SHA)')

  const state = await loadState()

  if (state.lastSha === currentSha) {
    console.log(`[indexnow] commit ${currentSha} was already notified — skipping (duplicate trigger guard)`)
    return
  }

  const slugs = await readLandingSlugs()
  const currentUrls = currentUrlList(slugs)
  const previousUrls = new Set(state.urls ?? [])
  const currentUrlSet = new Set(currentUrls)

  const added = currentUrls.filter((u) => !previousUrls.has(u))
  const removed = [...previousUrls].filter((u) => !currentUrlSet.has(u))

  const changedFiles = changedFilesSince(state.lastSha, currentSha)
  let updated
  if (changedFiles === null) {
    // First run, or no usable diff — every known URL counts as "updated"
    // (added already covers brand-new ones; this just avoids double-counting).
    updated = currentUrls.filter((u) => previousUrls.has(u))
  } else {
    const homeChanged = ownedBy(changedFiles, HOME_OWNERS)
    const businessChanged = ownedBy(changedFiles, BUSINESS_OWNERS)
    const landingsChanged = ownedBy(changedFiles, LANDING_OWNERS)
    updated = currentUrls.filter((u) => {
      if (!previousUrls.has(u)) return false
      if (u === `${SITE_ORIGIN}/`) return homeChanged
      if (u === `${SITE_ORIGIN}/business`) return businessChanged
      return landingsChanged
    })
  }

  const submission = [...new Set([...added, ...updated, ...removed])]

  console.log(
    `[indexnow] commit ${state.lastSha ?? '(none)'} -> ${currentSha}: ` +
      `${added.length} added, ${updated.length} updated, ${removed.length} removed`,
  )

  if (submission.length === 0) {
    console.log('[indexnow] nothing to notify — skipping API call')
    await saveState({ lastSha: currentSha, urls: currentUrls })
    return
  }

  try {
    const { key, keyLocation } = await readIndexNowKey()
    const result = await submit(submission, key, keyLocation)
    if (result.ok) {
      console.log(`[indexnow] submitted ${submission.length} URL(s) — HTTP ${result.status}`)
      submission.forEach((u) => console.log(`  - ${u}`))
    } else {
      // Graceful failure: log and move on. A missed IndexNow ping is not a
      // deployment failure — search engines still discover the pages via
      // the sitemap on their normal crawl schedule either way.
      console.error(`[indexnow] API returned HTTP ${result.status}: ${result.body.slice(0, 300)}`)
    }
  } catch (err) {
    console.error('[indexnow] submission failed:', err.message)
  }

  // State is saved regardless of API outcome — a failed ping shouldn't
  // cause the same diff to be recomputed and resubmitted every run.
  await saveState({ lastSha: currentSha, urls: currentUrls })
}

main().catch((err) => {
  console.error('[indexnow] unexpected error:', err.message)
  process.exitCode = 1
})
