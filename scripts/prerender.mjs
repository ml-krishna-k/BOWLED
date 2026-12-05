// Static generation for crawlers that don't execute JavaScript (most
// current AI/LLM crawlers, and a safety net for anything else). Runs as a
// `postbuild` step — see package.json — after `vite build` (client) and
// `vite build --ssr src/entry-server.tsx` (server bundle) have both run.
//
// For every public route — Home, the corporate page, every SEO landing
// page — this writes a real dist/<route>/index.html containing the ACTUAL
// rendered page markup (the real <h1>, the real body copy, the real JSON-LD
// the component emits), not a metadata-only shell or a noscript summary.
// Real browsers still get the identical built SPA bundle and re-render on
// top of this (see entry-server.tsx's docblock on why that's a flash, not a
// hydration mismatch). Vercel serves a literal dist/<route>/index.html
// ahead of the SPA catch-all rewrite, so this reaches production without
// any change to the deploy workflow.
//
// Deliberately NOT a headless-browser render (e.g. Playwright): this needs
// to run inside Vercel's build container, where installing Chromium's
// system dependencies is unreliable. A second Vite SSR build (plain
// Rollup/Rolldown output, no browser) has none of that risk and reuses the
// exact same component source as the client build — so this can never
// drift from what actually ships.
//
// Validation is intentionally strict: a route that fails to produce a
// real, unique, substantive <h1> plus title/canonical/JSON-LD fails the
// whole build (non-zero exit). A silently-passing prerender step is worse
// than no prerender step, because nothing else would ever catch it.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'

const { LANDINGS } = await import('../src/data/seo-landings.ts')
const { renderPage } = await import('../dist-ssr/entry-server.js')

const DIST = path.resolve(import.meta.dirname, '..', 'dist')
const SSR_BUNDLE = path.resolve(import.meta.dirname, '..', 'dist-ssr', 'entry-server.js')
const SITE_ORIGIN = 'https://bowled.store'

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function fail(message) {
  const err = new Error(message)
  err.isPrerenderFailure = true
  throw err
}

function replaceTag(html, pattern, replacement, label) {
  if (!pattern.test(html)) fail(`template is missing the ${label} tag it should already have`)
  return html.replace(pattern, replacement)
}

/** Sets this route's own title/description/keywords/canonical/OG/Twitter tags. */
function applyMeta(template, { title, description, keywords, canonical, ogType }) {
  let html = template
  html = replaceTag(html, /<title>.*?<\/title>/s, `<title>${escapeHtml(title)}</title>`, 'title')
  html = replaceTag(
    html,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    'meta description',
  )
  if (keywords) {
    html = replaceTag(
      html,
      /<meta\s+name="keywords"\s+content="[^"]*"\s*\/>/,
      `<meta name="keywords" content="${escapeHtml(keywords)}" />`,
      'meta keywords',
    )
  }
  html = replaceTag(
    html,
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    'canonical link',
  )
  html = replaceTag(
    html,
    /<meta property="og:title" content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    'og:title',
  )
  html = replaceTag(
    html,
    /<meta property="og:description" content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    'og:description',
  )
  html = replaceTag(
    html,
    /<meta property="og:url" content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    'og:url',
  )
  if (ogType) {
    html = replaceTag(
      html,
      /<meta property="og:type" content="[^"]*"\s*\/>/,
      `<meta property="og:type" content="${escapeHtml(ogType)}" />`,
      'og:type',
    )
  }
  html = replaceTag(
    html,
    /<meta name="twitter:title" content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    'twitter:title',
  )
  html = replaceTag(
    html,
    /<meta name="twitter:description" content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    'twitter:description',
  )
  return html
}

const HOISTED_TAG = new RegExp(
  '^\\s*(' +
    [
      '<title>.*?</title>',
      '<meta\\b[^>]*/?>',
      '<link\\b[^>]*/?>',
      '<base\\b[^>]*/?>',
      '<script type="application/ld\\+json">.*?</script>',
    ].join('|') +
    ')',
  's',
)

/**
 * React hoists <title>/<meta>/<link>/<script type=ld+json> rendered
 * anywhere in the tree to the very start of a renderToStaticMarkup() string
 * — there's no real <head> for it to move them into. This walks those
 * leading tags off one at a time, keeping the JSON-LD blocks (the single
 * source of truth for this page's structured data — moved into <head>
 * as-is, never rebuilt from a second copy of the schema logic) and
 * discarding the rest (title/meta/canonical/OG — regenerated by
 * applyMeta() from this route's own metadata instead, so every route's
 * <head> values are set in exactly one place). What's left is the real
 * page body: Navbar, <main>, Footer.
 */
function splitHoisted(ssrHtml) {
  const schemas = []
  let rest = ssrHtml
  while (true) {
    const m = rest.match(HOISTED_TAG)
    if (!m) break
    const tag = m[0].trim()
    if (tag.startsWith('<script')) schemas.push(tag)
    rest = rest.slice(m[0].length)
  }
  return { schemas, body: rest }
}

/**
 * The hand-authored dist/index.html template carries one static JSON-LD
 * block (LocalBusiness/FoodEstablishment) so crawlers always see something
 * even before this script runs. Once SSR-extracted schemas are available
 * for every route (Home included — Home.tsx renders the equivalent schema
 * itself, now sourced dynamically), this static copy becomes a second,
 * stale-prone source of the same data and would otherwise leak into every
 * non-home route's <head> too (they share one template). Removed here,
 * unconditionally, before any per-route schema is inserted.
 */
function stripTemplateSchema(template) {
  return template.replace(/<script type="application\/ld\+json">.*?<\/script>\s*/s, '')
}

function insertSchemas(html, schemaScriptTags) {
  if (schemaScriptTags.length === 0) return html
  return html.replace('</head>', `    ${schemaScriptTags.join('\n    ')}\n  </head>`)
}

function insertBody(html, bodyHtml) {
  if (!html.includes('<div id="root"></div>')) {
    fail('template\'s <div id="root"></div> placeholder was not found (template shape changed?)')
  }
  return html.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`)
}

/**
 * Hard gate. Every one of these must hold for every route, or the whole
 * build fails — see file docblock on why this doesn't degrade to a warning.
 */
function validate(routePath, html) {
  const errors = []

  const h1s = [...html.matchAll(/<h1[^>]*>(.*?)<\/h1>/gs)]
  if (h1s.length === 0) errors.push('no <h1> found in the rendered HTML')
  else if (h1s.length > 1) errors.push(`${h1s.length} <h1> tags found — must be exactly one`)
  else {
    const text = h1s[0][1].replace(/<[^>]+>/g, '').trim()
    if (text.length < 8) errors.push(`<h1> text is too short to be a real heading: "${text}"`)
  }

  const titleMatch = html.match(/<title>(.*?)<\/title>/s)
  if (!titleMatch || titleMatch[1].trim().length === 0) errors.push('missing or empty <title>')

  const canonicalMatch = html.match(/<link rel="canonical" href="([^"]*)"/)
  if (!canonicalMatch) errors.push('missing <link rel="canonical">')
  else if (!canonicalMatch[1].endsWith(routePath === '/' ? '/' : routePath)) {
    errors.push(`canonical "${canonicalMatch[1]}" does not match route "${routePath}"`)
  }

  const schemaBlocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)]
  if (schemaBlocks.length === 0) errors.push('no schema.org JSON-LD found')
  for (const block of schemaBlocks) {
    try {
      JSON.parse(block[1])
    } catch (e) {
      errors.push(`invalid JSON-LD: ${e.message}`)
    }
  }

  const rootMatch = html.match(/<div id="root">(.*)<\/div>\s*<\/body>/s)
  const visibleText = (rootMatch ? rootMatch[1] : '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  if (visibleText.length < 500) {
    errors.push(`rendered body has only ${visibleText.length} chars of text — looks empty, not real content`)
  }

  if (errors.length > 0) {
    fail(`${routePath} failed prerender validation:\n  - ${errors.join('\n  - ')}`)
  }
}

async function writeRoute(routePath, html) {
  const dir = routePath === '/' ? DIST : path.join(DIST, routePath)
  await mkdir(dir, { recursive: true })
  await writeFile(path.join(dir, 'index.html'), html, 'utf8')
}

function buildPage(template, routePath, meta) {
  const ssrHtml = renderPage(routePath)
  const { schemas, body } = splitHoisted(ssrHtml)
  let html = applyMeta(template, meta)
  html = insertSchemas(html, schemas)
  html = insertBody(html, body)
  validate(routePath, html)
  return html
}

async function main() {
  if (!existsSync(DIST)) fail('dist/ not found — run `vite build` before this script')
  if (!existsSync(SSR_BUNDLE)) {
    fail('dist-ssr/entry-server.js not found — run `vite build --ssr src/entry-server.tsx --outDir dist-ssr` first')
  }

  const template = stripTemplateSchema(await readFile(path.join(DIST, 'index.html'), 'utf8'))
  let count = 0

  // ---- Home -------------------------------------------------------------
  {
    const html = buildPage(template, '/', {
      title: 'Bowled — Home-Style Daily Meals in Chennai | Tamil Tiffin',
      description:
        'Bowled delivers three home-cooked Tamil meals a day across Chennai. PG, hostel, office or home — from ₹69/meal. By Sree Krishna Catering since 2006.',
      keywords:
        'meal subscription chennai, home cooked food chennai, tiffin service chennai, hostel food chennai, pg food chennai, student meals chennai, healthy meals chennai, office lunch chennai, tamil home cooking chennai',
      canonical: `${SITE_ORIGIN}/`,
      ogType: 'website',
    })
    await writeRoute('/', html)
    count++
  }

  // ---- /business ----------------------------------------------------------
  {
    const html = buildPage(template, '/business', {
      title: 'Bowled for Business — Corporate Catering & Office Lunch, Chennai',
      description:
        'Workplace meals for Chennai offices, citywide. Daily meal programmes, team lunches, coworking partnerships and event catering. Book a tasting or start a five-day pilot.',
      keywords:
        'corporate catering chennai, office lunch chennai, workplace meals chennai, bulk lunch delivery chennai, corporate food service chennai, office catering omr, team lunch catering chennai, coworking meal partner chennai, corporate meal subscription chennai',
      canonical: `${SITE_ORIGIN}/business`,
      ogType: 'website',
    })
    await writeRoute('business', html)
    count++
  }

  // ---- SEO landing pages ----------------------------------------------------
  for (const landing of LANDINGS) {
    const html = buildPage(template, `/${landing.slug}`, {
      title: landing.title,
      description: landing.metaDescription,
      keywords: landing.keywords,
      canonical: `${SITE_ORIGIN}/${landing.slug}`,
      ogType: 'article',
    })
    await writeRoute(landing.slug, html)
    count++
  }

  console.log(`[prerender] wrote and validated ${count} static route shells in dist/`)
}

main().catch((err) => {
  console.error('[prerender] BUILD FAILED:', err.message)
  process.exitCode = 1
})
