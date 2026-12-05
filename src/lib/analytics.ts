/**
 * GA4 event tracking — a thin wrapper around gtag.js.
 *
 * Loading itself happens once in <Analytics /> (mounted at the App root),
 * gated on VITE_GA4_MEASUREMENT_ID being set. This module only knows how to
 * fire events; if gtag was never loaded (no measurement ID configured),
 * every call here is a silent no-op — nothing breaks in dev or in a fork
 * that hasn't set up GA4 yet.
 */
declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

export const GA4_MEASUREMENT_ID = import.meta.env.VITE_GA4_MEASUREMENT_ID as
  | string
  | undefined

export function isAnalyticsEnabled(): boolean {
  return Boolean(GA4_MEASUREMENT_ID)
}

/** Fire a GA4 event. Safe to call unconditionally — no-ops if GA4 isn't configured. */
export function trackEvent(name: string, params?: Record<string, unknown>): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return
  window.gtag('event', name, params)
}

/* ---------- Named events used across the site ---------------------------
 * Keeping these as named helpers (rather than calling trackEvent ad hoc at
 * every call site) means the event vocabulary lives in one place and is
 * easy to audit against what's actually wired up. */

export function trackEnquirySubmit(intent: string): void {
  trackEvent('generate_lead', { lead_type: 'corporate_enquiry', intent })
}

export function trackWhatsAppClick(context: string): void {
  trackEvent('contact_click', { method: 'whatsapp', context })
}

export function trackPhoneClick(context: string): void {
  trackEvent('contact_click', { method: 'phone', context })
}

export function trackMenuDownload(document: string): void {
  trackEvent('file_download', { file_name: document, link_type: 'menu_pdf' })
}

export function trackPilotEnquiry(context: string): void {
  trackEvent('generate_lead', { lead_type: 'pilot_enquiry', context })
}
