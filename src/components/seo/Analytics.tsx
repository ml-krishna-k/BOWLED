/**
 * Site-wide measurement + search-console verification.
 *
 * Mounted once at the App root (src/App.tsx) rather than per-page, since
 * both concerns are global: gtag.js should load exactly once regardless of
 * route, and the verification meta tags identify the whole site, not a
 * page. All three pieces are opt-in via env vars — with none set, this
 * component renders nothing and loads nothing (no analytics cookie, no
 * third-party script, no unverifiable meta tag shipped by default).
 */
import { useEffect } from 'react'
import { GA4_MEASUREMENT_ID } from '@/lib/analytics'

const GSC_VERIFICATION = import.meta.env.VITE_GSC_VERIFICATION as string | undefined
const BING_VERIFICATION = import.meta.env.VITE_BING_VERIFICATION as string | undefined

let gtagLoaded = false

function loadGtag(measurementId: string) {
  if (gtagLoaded) return
  gtagLoaded = true

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`
  document.head.appendChild(script)

  window.dataLayer = window.dataLayer || []
  function gtag(...args: unknown[]) {
    window.dataLayer!.push(args)
  }
  window.gtag = gtag
  gtag('js', new Date())
  gtag('config', measurementId)
}

export function Analytics() {
  useEffect(() => {
    if (GA4_MEASUREMENT_ID) loadGtag(GA4_MEASUREMENT_ID)
  }, [])

  return (
    <>
      {GSC_VERIFICATION && (
        <meta name="google-site-verification" content={GSC_VERIFICATION} />
      )}
      {BING_VERIFICATION && <meta name="msvalidate.01" content={BING_VERIFICATION} />}
    </>
  )
}
