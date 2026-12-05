/**
 * Build-time static rendering entry point.
 *
 * Bundled by a secondary Vite SSR build (see package.json's "build:ssr"
 * script → vite build --ssr) into dist-ssr/entry-server.js, a plain Node
 * ESM module with JSX/TS already compiled — no browser, no new runtime
 * dependency. scripts/prerender.mjs imports that compiled output and calls
 * renderPage() once per public route to get the actual component tree as
 * static HTML (the real <h1>, not a noscript summary), which it splices
 * into the built client index.html.
 *
 * `createRoot` (used by src/main.tsx) fully replaces this markup on the
 * client rather than hydrating it — so a mismatch between this render and
 * the client's first paint is a visual flash at worst, never a hydration
 * warning. See CLAUDE.md note in scripts/prerender.mjs for why.
 */
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { SubscriptionProvider } from '@/context/SubscriptionContext'
import { AdminProvider } from '@/context/AdminContext'
import { Home } from '@/pages/Home'
import { LocalSeoLanding } from '@/pages/seo/LocalSeoLanding'
import { BusinessLanding } from '@/pages/business/BusinessLanding'
import { findLanding } from '@/data/seo-landings'

/**
 * Mirrors the provider nesting in src/App.tsx so these page components see
 * the same context shape they do in the browser. Every provider's network/
 * storage access is effect-gated (see AuthContext etc.), so this is inert
 * during a static render — no fetches, no localStorage reads, just the
 * logged-out/loading initial state, same as a cold client load.
 */
export function renderPage(routePath: string): string {
  const element = pageFor(routePath)
  return renderToStaticMarkup(
    <AuthProvider>
      <SubscriptionProvider>
        <AdminProvider>
          <StaticRouter location={routePath}>{element}</StaticRouter>
        </AdminProvider>
      </SubscriptionProvider>
    </AuthProvider>,
  )
}

function pageFor(routePath: string) {
  if (routePath === '/') return <Home />
  if (routePath === '/business') return <BusinessLanding />

  const slug = routePath.replace(/^\//, '')
  if (!findLanding(slug)) {
    throw new Error(`entry-server: no static page registered for "${routePath}"`)
  }
  return <LocalSeoLanding slug={slug} />
}
