// Lightweight, browser-free static generation for crawlers that don't
// execute JavaScript (most current AI/LLM crawlers, and a safety net for
// anything else). Runs as a `postbuild` step — see package.json — after
// `vite build` has produced dist/.
//
// For each public route (the corporate page + every SEO landing page), this
// writes a real dist/<route>/index.html: the same built SPA shell (so real
// browsers still hydrate React and get the full interactive site), but with
// that route's own <title>/meta/canonical/Open Graph tags, its own
// schema.org JSON-LD, and a <noscript> block carrying the route's key facts
// in plain HTML. Vercel serves a literal dist/<route>/index.html ahead of
// the SPA catch-all rewrite, so this reaches production without any change
// to the deploy workflow.
//
// Deliberately NOT a full headless-browser render (e.g. Playwright): this
// needs to run inside Vercel's build container, where installing Chromium's
// system dependencies is unreliable. Pure Node + string templating has no
// such risk and needs nothing beyond the Node version already pinned in
// package.json's "engines" field.
//
// Data is imported directly from the real TypeScript source (via Node's
// native type-stripping, see package.json's postbuild script) rather than
// duplicated here, so this can never drift from what the React components
// actually render.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { register } from 'node:module'
import { pathToFileURL } from 'node:url'

// Registered before the dynamic imports below so this project's `@/*` alias
// (business.ts imports `@/lib/constants`) resolves under plain Node too.
register('./alias-loader.mjs', pathToFileURL(import.meta.filename))

const { LANDINGS } = await import('../src/data/seo-landings.ts')
const { BIZ_FAQS, BIZ_MENU, BIZ_PILOT, BIZ_ZONES, MENU_ORDERING_TERMS, PRICING_TIERS } =
  await import('../src/data/business.ts')
const { restaurantSchema, faqPageSchema, breadcrumbSchema } = await import(
  '../src/lib/schema-builders.ts'
)

const DIST = path.resolve(import.meta.dirname, '..', 'dist')
const SITE_ORIGIN = 'https://bowled.store'

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function replaceTag(html, pattern, replacement) {
  if (!pattern.test(html)) {
    throw new Error(`Template pattern not found: ${pattern}`)
  }
  return html.replace(pattern, replacement)
}

function applyMeta(template, { title, description, keywords, canonical, ogType }) {
  let html = template
  html = replaceTag(html, /<title>.*?<\/title>/s, `<title>${escapeHtml(title)}</title>`)
  html = replaceTag(
    html,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeHtml(description)}" />`,
  )
  if (keywords) {
    html = replaceTag(
      html,
      /<meta\s+name="keywords"\s+content="[^"]*"\s*\/>/,
      `<meta name="keywords" content="${escapeHtml(keywords)}" />`,
    )
  }
  html = replaceTag(
    html,
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
  )
  html = replaceTag(
    html,
    /<meta property="og:title" content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
  )
  html = replaceTag(
    html,
    /<meta property="og:description" content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
  )
  html = replaceTag(
    html,
    /<meta property="og:url" content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
  )
  if (ogType) {
    html = replaceTag(
      html,
      /<meta property="og:type" content="[^"]*"\s*\/>/,
      `<meta property="og:type" content="${escapeHtml(ogType)}" />`,
    )
  }
  html = replaceTag(
    html,
    /<meta name="twitter:title" content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
  )
  html = replaceTag(
    html,
    /<meta name="twitter:description" content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  )
  return html
}

function insertSchemas(html, schemas) {
  const blocks = schemas
    .map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`)
    .join('\n    ')
  return html.replace('</head>', `    ${blocks}\n  </head>`)
}

function insertNoscript(html, innerHtml) {
  const block = `<noscript><div>${innerHtml}</div></noscript>`
  return html.replace('<div id="root">', `${block}\n    <div id="root">`)
}

function faqNoscript(faqs) {
  return faqs
    .map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`)
    .join('')
}

async function writeRoute(routePath, html) {
  const dir = path.join(DIST, routePath)
  await mkdir(dir, { recursive: true })
  await writeFile(path.join(dir, 'index.html'), html, 'utf8')
}

async function main() {
  if (!existsSync(DIST)) {
    console.warn('[prerender] dist/ not found — skipping (run after `vite build`)')
    return
  }

  const template = await readFile(path.join(DIST, 'index.html'), 'utf8')
  let count = 0

  // ---- /business -----------------------------------------------------------
  {
    const canonical = `${SITE_ORIGIN}/business`
    const menuNoscript = BIZ_MENU.map(
      (m) =>
        `<li>${escapeHtml(m.name)} — ${escapeHtml(m.includes)} — ` +
        PRICING_TIERS.map((t) => `₹${m.pricing[t.id]}/meal (${t.label})`).join(', ') +
        '</li>',
    ).join('')
    const pilotNoscript = BIZ_PILOT.terms
      .map((t) => `<li>${escapeHtml(t.label)}: ${escapeHtml(t.value)} — ${escapeHtml(t.note)}</li>`)
      .join('')
    const zonesNoscript = BIZ_ZONES.map((z) => `<li>${escapeHtml(z.name)} — ${escapeHtml(z.context)}</li>`).join('')

    let html = applyMeta(template, {
      title: 'Bowled for Business — Corporate Catering & Office Lunch, Chennai',
      description:
        'Workplace meals for Chennai offices, citywide. Daily meal programmes, team lunches, coworking partnerships and event catering. Book a tasting or start a five-day pilot.',
      keywords:
        'corporate catering chennai, office lunch chennai, workplace meals chennai, bulk lunch delivery chennai, corporate food service chennai, office catering omr, team lunch catering chennai, coworking meal partner chennai, corporate meal subscription chennai',
      canonical,
      ogType: 'website',
    })
    html = insertSchemas(html, [
      faqPageSchema(BIZ_FAQS),
      breadcrumbSchema([
        { name: 'Bowled', path: '/' },
        { name: 'For Business', path: '/business' },
      ]),
    ])
    html = insertNoscript(
      html,
      `<h1>Bowled for Business — Corporate Catering in Chennai</h1>` +
        `<p>${escapeHtml(MENU_ORDERING_TERMS)}</p>` +
        `<h2>Menu and pricing</h2><ul>${menuNoscript}</ul>` +
        `<h2>Five-day pilot</h2><ul>${pilotNoscript}</ul>` +
        `<h2>Coverage</h2><ul>${zonesNoscript}</ul>` +
        `<h2>FAQ</h2>${faqNoscript(BIZ_FAQS)}`,
    )
    await writeRoute('business', html)
    count++
  }

  // ---- SEO landing pages -----------------------------------------------------
  for (const landing of LANDINGS) {
    const canonical = `${SITE_ORIGIN}/${landing.slug}`
    let html = applyMeta(template, {
      title: landing.title,
      description: landing.metaDescription,
      keywords: landing.keywords,
      canonical,
      ogType: 'article',
    })
    html = insertSchemas(html, [
      restaurantSchema(),
      faqPageSchema(landing.faqs),
      breadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: landing.eyebrow, path: `/${landing.slug}` },
      ]),
    ])
    html = insertNoscript(
      html,
      `<h1>${escapeHtml(landing.h1)}</h1>` +
        landing.intro.map((p) => `<p>${escapeHtml(p)}</p>`).join('') +
        landing.sections
          .map((s) => `<h2>${escapeHtml(s.heading)}</h2>` + s.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join(''))
          .join('') +
        `<h2>FAQ</h2>${faqNoscript(landing.faqs)}`,
    )
    await writeRoute(landing.slug, html)
    count++
  }

  console.log(`[prerender] wrote ${count} static route shells to dist/`)
}

main().catch((err) => {
  // Never fail the production build over a prerendering problem — the SPA
  // still works perfectly without these static shells; it just falls back
  // to client-rendered meta for non-JS crawlers until this is fixed.
  console.warn('[prerender] skipped due to error:', err.message)
})
