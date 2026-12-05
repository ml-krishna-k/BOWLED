/**
 * 10 — Final conversion: the corporate enquiry interface.
 *
 * Every CTA on the page lands here with its intent pre-selected via the URL
 * (`?intent=pilot#enquire`), so the form opens already describing what the
 * visitor clicked.
 *
 * ---------------------------------------------------------------------------
 * ON SUBMISSION — read before changing.
 *
 * This now POSTs to /api/business/enquiries (validated server-side, rate
 * limited, persisted to Mongo, best-effort emailed to the business inbox).
 * On success it shows a real "we've got it" confirmation with a WhatsApp
 * and phone fallback for anyone who wants a faster reply. On network/5xx
 * failure it falls back to opening the visitor's mail client with the same
 * details pre-composed — so a backend hiccup never turns into a dead button.
 *
 * The `website` field is a honeypot: visually hidden from real users
 * (tabIndex -1, aria-hidden, off-screen), but a blind bot filling every
 * input will populate it, and the server silently drops anything that does.
 * ---------------------------------------------------------------------------
 *
 * Accessibility: every field is labelled and linked to its error text via
 * aria-describedby, invalid fields carry aria-invalid, and a focusable error
 * summary is rendered above the form on a failed submit so keyboard and
 * screen-reader users are told what went wrong without hunting for it.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Container } from '@/components/ui/Container'
import { Reveal } from '../Reveal'
import {
  ENQUIRY_ANCHOR,
  ENQUIRY_INTENTS,
  MEAL_VOLUME_OPTIONS,
  OFFICE_LOCATION_OPTIONS,
  buildWhatsAppLink,
  whatsappMessageFor,
  type EnquiryIntent,
} from '@/data/business'
import { BRAND } from '@/lib/constants'
import { cn } from '@/lib/cn'
import { api, ApiError } from '@/lib/api'
import { trackEnquirySubmit, trackPhoneClick, trackWhatsAppClick } from '@/lib/analytics'

const PHONE_TEL = BRAND.phone.replace(/[^\d+]/g, '')

interface FormState {
  company: string
  person: string
  email: string
  phone: string
  location: string
  volume: string
  notes: string
  website: string
}

type FieldKey = keyof FormState
type Errors = Partial<Record<FieldKey, string>>

const EMPTY: FormState = {
  company: '',
  person: '',
  email: '',
  phone: '',
  location: '',
  volume: '',
  notes: '',
  website: '',
}

/** Matches the server's own phone rule (10-digit Indian mobile). */
const PHONE_RE = /^[6-9]\d{9}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(f: FormState): Errors {
  const e: Errors = {}
  if (f.company.trim().length < 2) e.company = 'Tell us which company this is for.'
  if (f.person.trim().length < 2) e.person = 'Who should we reply to?'
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email address.'
  if (!PHONE_RE.test(f.phone.replace(/[\s-]/g, '')))
    e.phone = 'Enter a 10-digit Indian mobile number.'
  if (!f.location) e.location = 'Pick the closest location.'
  if (!f.volume) e.volume = 'An approximate volume is enough.'
  return e
}

function isIntent(v: string | null): v is EnquiryIntent {
  return !!v && ENQUIRY_INTENTS.some((i) => i.id === v)
}

export function BizEnquiry() {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlIntent = searchParams.get('intent')

  const [intent, setIntent] = useState<EnquiryIntent>(
    isIntent(urlIntent) ? urlIntent : 'tasting',
  )
  const [form, setForm] = useState<FormState>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'fallback'>('idle')
  const [serverError, setServerError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const summaryRef = useRef<HTMLDivElement>(null)

  // Follow the URL when a CTA elsewhere on the page changes the intent.
  useEffect(() => {
    if (isIntent(urlIntent)) setIntent(urlIntent)
  }, [urlIntent])

  const activeIntent = useMemo(
    () => ENQUIRY_INTENTS.find((i) => i.id === intent) ?? ENQUIRY_INTENTS[0],
    [intent],
  )

  function set<K extends FieldKey>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }))
    // Clear a field's error as soon as the user edits it.
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e))
  }

  function chooseIntent(next: EnquiryIntent) {
    setIntent(next)
    setSearchParams(
      (prev) => {
        const p = new URLSearchParams(prev)
        p.set('intent', next)
        return p
      },
      { replace: true },
    )
  }

  /** Compose the enquiry as plain text — used for both mail and clipboard. */
  function composeBody(): string {
    return [
      `Enquiry type: ${activeIntent.label}`,
      '',
      `Company: ${form.company.trim()}`,
      `Contact person: ${form.person.trim()}`,
      `Business email: ${form.email.trim()}`,
      `Phone: ${form.phone.trim()}`,
      `Office location: ${form.location}`,
      `Expected volume: ${form.volume}`,
      '',
      'Service requirements:',
      form.notes.trim() || '(none provided)',
      '',
      '— Sent from bowled.store/business',
    ].join('\n')
  }

  function fallbackToMail() {
    const subject = `${activeIntent.label} — ${form.company.trim()}`
    const href = `mailto:${BRAND.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(composeBody())}`
    window.location.href = href
    setStatus('fallback')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitted(true)
    const next = validate(form)
    setErrors(next)

    if (Object.keys(next).length > 0) {
      // Pull focus to the summary so the failure is announced.
      requestAnimationFrame(() => summaryRef.current?.focus())
      return
    }

    setStatus('sending')
    setServerError(null)
    try {
      await api('/api/business/enquiries', {
        method: 'POST',
        body: {
          intent,
          company: form.company.trim(),
          person: form.person.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          location: form.location,
          volume: form.volume,
          notes: form.notes.trim(),
          website: form.website,
        },
      })
      setStatus('sent')
      trackEnquirySubmit(intent)
    } catch (err) {
      // Backend unreachable/misconfigured — don't leave the visitor with a
      // dead button. Open their mail client with the same details instead.
      setServerError(err instanceof ApiError ? err.message : 'Could not reach the server')
      fallbackToMail()
    }
  }

  async function copyDetails() {
    try {
      await navigator.clipboard.writeText(composeBody())
      setCopied(true)
      setTimeout(() => setCopied(false), 2400)
    } catch {
      /* Clipboard denied — the details are visible on screen regardless. */
    }
  }

  const errorList = Object.entries(errors).filter(([, v]) => !!v) as Array<[FieldKey, string]>

  return (
    <section
      id={ENQUIRY_ANCHOR}
      // tabIndex lets BizCta move focus here after an in-page jump.
      tabIndex={-1}
      className="relative scroll-mt-20 overflow-hidden bg-forest-950 py-20 text-ivory-100 sm:scroll-mt-24 sm:py-28 lg:py-36"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-10 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(217,179,108,0.16),transparent_70%)] sm:h-[600px] sm:w-[600px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 bottom-0 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(245,106,27,0.14),transparent_70%)] sm:h-[520px] sm:w-[520px]"
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grain-dark opacity-60" />

      <Container size="xl" className="relative">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* ---------- Pitch column ---------- */}
          <div className="lg:col-span-5">
            <Reveal>
              <p className="text-eyebrow-biz">Let&apos;s talk</p>
            </Reveal>
            <Reveal as="h2" delay={80}>
              <span className="mt-5 block text-display text-[2.5rem] leading-[0.99] tracking-[-0.03em] text-ivory-50 sm:text-[3.25rem] lg:text-[4rem]">
                Let&apos;s feed
                <br />
                your <span className="font-light italic text-brass-300">team.</span>
              </span>
            </Reveal>
            <Reveal delay={150}>
              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ivory-200/75 sm:text-lg">
                Seven fields. We reply with a proposed menu, a delivery window
                and rates for your volume — usually the same working day.
              </p>
            </Reveal>

            <Reveal delay={210}>
              <div className="mt-9 space-y-3">
                <a
                  href={`tel:${PHONE_TEL}`}
                  onClick={() => trackPhoneClick('enquiry_header')}
                  className="group flex min-h-[64px] items-center justify-between gap-4 rounded-2xl border border-ivory-200/12 bg-ivory-50/[0.04] px-5 py-4 transition-colors hover:border-brass-300/40 hover:bg-ivory-50/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950"
                >
                  <span className="min-w-0">
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory-200/50">
                      Prefer to call
                    </span>
                    <span className="mt-1 block font-display text-[17px] tracking-tight text-ivory-50">
                      {BRAND.phone}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className="shrink-0 text-ivory-200/40 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-brass-300"
                  >
                    →
                  </span>
                </a>
                <p className="text-xs text-ivory-200/45">Mon–Sun · 9 AM to 9 PM</p>
              </div>
            </Reveal>
          </div>

          {/* ---------- Form column ---------- */}
          <div className="lg:col-span-7">
            <Reveal variant="slow" delay={100}>
              <div className="rounded-[1.5rem] border border-ivory-200/12 bg-ivory-50/[0.035] p-5 backdrop-blur-sm sm:rounded-[2rem] sm:p-8 lg:p-10">
                {/* ---- Intent selector ---- */}
                <fieldset>
                  <legend className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory-200/50">
                    What do you need?
                  </legend>
                  <div
                    role="radiogroup"
                    aria-label="Enquiry type"
                    className="mt-3.5 flex flex-wrap gap-2"
                  >
                    {ENQUIRY_INTENTS.map((opt) => {
                      const active = opt.id === intent
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => chooseIntent(opt.id)}
                          className={cn(
                            'rounded-full border px-4 py-2.5 text-[13px] font-medium transition-all duration-300 sm:text-sm',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950',
                            active
                              ? 'border-saffron-500 bg-saffron-500 text-white shadow-biz'
                              : 'border-ivory-200/20 text-ivory-200/75 hover:border-ivory-200/45 hover:text-ivory-50',
                          )}
                        >
                          {opt.label}
                        </button>
                      )
                    })}
                  </div>
                  {/* Contextual standfirst — changes with the selection. */}
                  <p
                    aria-live="polite"
                    className="mt-3.5 text-[13px] leading-relaxed text-brass-300/90"
                  >
                    {activeIntent.context}
                  </p>
                </fieldset>

                <div className="my-7 hairline-dark" />

                {/* ---- Error summary ---- */}
                {submitted && errorList.length > 0 && (
                  <div
                    ref={summaryRef}
                    tabIndex={-1}
                    role="alert"
                    className="mb-6 rounded-2xl border border-spice-500/40 bg-spice-500/10 p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400"
                  >
                    <p className="text-sm font-semibold text-ivory-50">
                      {errorList.length === 1
                        ? 'One field needs attention'
                        : `${errorList.length} fields need attention`}
                    </p>
                    <ul className="mt-2 space-y-1">
                      {errorList.map(([key, msg]) => (
                        <li key={key} className="text-[13px] text-ivory-200/80">
                          <a href={`#biz-${key}`} className="underline underline-offset-2">
                            {msg}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* ---- Fields ---- */}
                <form onSubmit={handleSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
                  <Field
                    id="company"
                    label="Company name"
                    value={form.company}
                    onChange={(v) => set('company', v)}
                    error={errors.company}
                    autoComplete="organization"
                    placeholder="Acme Technologies"
                    required
                  />
                  <Field
                    id="person"
                    label="Contact person"
                    value={form.person}
                    onChange={(v) => set('person', v)}
                    error={errors.person}
                    autoComplete="name"
                    placeholder="Your name"
                    required
                  />
                  <Field
                    id="email"
                    label="Business email"
                    type="email"
                    inputMode="email"
                    value={form.email}
                    onChange={(v) => set('email', v)}
                    error={errors.email}
                    autoComplete="email"
                    placeholder="you@company.com"
                    required
                  />
                  <Field
                    id="phone"
                    label="Phone"
                    type="tel"
                    inputMode="tel"
                    value={form.phone}
                    onChange={(v) => set('phone', v)}
                    error={errors.phone}
                    autoComplete="tel-national"
                    placeholder="98765 43210"
                    required
                  />
                  <SelectField
                    id="location"
                    label="Office location"
                    value={form.location}
                    onChange={(v) => set('location', v)}
                    error={errors.location}
                    placeholder="Select a location"
                    options={[...OFFICE_LOCATION_OPTIONS]}
                    required
                  />
                  <SelectField
                    id="volume"
                    label="Expected meal volume"
                    value={form.volume}
                    onChange={(v) => set('volume', v)}
                    error={errors.volume}
                    placeholder="Select a range"
                    options={[...MEAL_VOLUME_OPTIONS]}
                    required
                  />

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="biz-notes"
                      className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory-200/55"
                    >
                      Service requirements{' '}
                      <span className="font-normal normal-case tracking-normal text-ivory-200/35">
                        — optional
                      </span>
                    </label>
                    <textarea
                      id="biz-notes"
                      name="notes"
                      rows={4}
                      value={form.notes}
                      onChange={(e) => set('notes', e.target.value)}
                      placeholder="Delivery window, dietary split, days of the week, anything we should know."
                      className={inputClass}
                    />
                  </div>

                  {/* ---- Honeypot ----
                      Real users never see or reach this field: off-screen,
                      aria-hidden, and excluded from tab order. A blind bot
                      filling every input populates it; the server silently
                      drops any submission where it's non-empty. */}
                  <div aria-hidden className="absolute left-[-9999px] top-auto h-0 w-0 overflow-hidden">
                    <label htmlFor="biz-website">Leave this field empty</label>
                    <input
                      id="biz-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website}
                      onChange={(e) => set('website', e.target.value)}
                    />
                  </div>

                  {/* ---- Submit ---- */}
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={status === 'sending'}
                      className="inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-saffron-500 px-8 text-base font-medium text-white shadow-biz transition-[background,box-shadow,transform] duration-300 hover:bg-saffron-600 hover:shadow-biz-glow active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:px-10"
                    >
                      {status === 'sending' ? 'Sending…' : 'Send this enquiry'}
                      <svg
                        aria-hidden
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M5 12h14" />
                        <path d="m13 5 7 7-7 7" />
                      </svg>
                    </button>

                    <p className="mt-4 text-[12px] leading-relaxed text-ivory-200/50">
                      Sent straight to our team — no account, no spam. Prefer
                      WhatsApp or a call? Use the links below instead.
                    </p>

                    {status === 'sent' && (
                      <div
                        role="status"
                        className="mt-5 rounded-2xl border border-brass-300/35 bg-brass-300/[0.08] p-5"
                      >
                        <p className="font-display text-[1.0625rem] tracking-tight text-ivory-50">
                          Enquiry received.
                        </p>
                        <p className="mt-2 text-[13px] leading-relaxed text-ivory-200/70">
                          We usually reply the same working day with a proposed
                          menu, delivery window and rates for your volume. For
                          a faster first response, message us on WhatsApp.
                        </p>
                        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                          <a
                            href={buildWhatsAppLink(whatsappMessageFor(activeIntent, form.company))}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => trackWhatsAppClick('enquiry_confirmation')}
                            className="inline-flex h-11 items-center justify-center rounded-full bg-[#25D366] px-5 text-sm font-medium text-forest-950 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950"
                          >
                            WhatsApp us
                          </a>
                          <a
                            href={`tel:${PHONE_TEL}`}
                            onClick={() => trackPhoneClick('enquiry_confirmation')}
                            className="inline-flex h-11 items-center justify-center rounded-full border border-ivory-200/25 px-5 text-sm text-ivory-100 transition-colors hover:border-ivory-200/60 hover:bg-ivory-50/10"
                          >
                            Call {BRAND.phone}
                          </a>
                        </div>
                      </div>
                    )}

                    {status === 'fallback' && (
                      <div
                        role="status"
                        className="mt-5 rounded-2xl border border-brass-300/35 bg-brass-300/[0.08] p-5"
                      >
                        <p className="font-display text-[1.0625rem] tracking-tight text-ivory-50">
                          Your email app should now be open.
                        </p>
                        <p className="mt-2 text-[13px] leading-relaxed text-ivory-200/70">
                          {serverError
                            ? `We couldn't reach our server just now (${serverError}), so your enquiry is composed and ready — press send in your mail app to reach us.`
                            : 'Your enquiry is composed and ready — press send in your mail app to reach us.'}{' '}
                          Nothing has been sent from this page yet.
                        </p>
                        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                          <a
                            href={buildWhatsAppLink(whatsappMessageFor(activeIntent, form.company))}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => trackWhatsAppClick('enquiry_fallback')}
                            className="inline-flex h-11 items-center justify-center rounded-full bg-[#25D366] px-5 text-sm font-medium text-forest-950 transition-opacity hover:opacity-90"
                          >
                            WhatsApp us instead
                          </a>
                          <button
                            type="button"
                            onClick={copyDetails}
                            className="inline-flex h-11 items-center justify-center rounded-full border border-ivory-200/25 px-5 text-sm text-ivory-100 transition-colors hover:border-ivory-200/60 hover:bg-ivory-50/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950"
                          >
                            {copied ? 'Copied ✓' : 'Copy enquiry details'}
                          </button>
                          <a
                            href={`tel:${PHONE_TEL}`}
                            onClick={() => trackPhoneClick('enquiry_fallback')}
                            className="inline-flex h-11 items-center justify-center rounded-full border border-ivory-200/25 px-5 text-sm text-ivory-100 transition-colors hover:border-ivory-200/60 hover:bg-ivory-50/10"
                          >
                            Call {BRAND.phone}
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </form>
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  )
}

/* ---------- Field primitives --------------------------------------------- */

const inputClass =
  'mt-2 w-full rounded-xl border border-ivory-200/18 bg-forest-950/40 px-4 py-3.5 text-[15px] text-ivory-50 placeholder:text-ivory-200/30 transition-colors ' +
  'focus:border-brass-300/60 focus:outline-none focus:ring-2 focus:ring-saffron-400/40 ' +
  'aria-[invalid=true]:border-spice-500/70'

const labelClass =
  'block text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory-200/55'

interface FieldProps {
  id: FieldKey
  label: string
  value: string
  onChange: (v: string) => void
  error?: string
  type?: string
  inputMode?: 'text' | 'email' | 'tel' | 'numeric'
  autoComplete?: string
  placeholder?: string
  required?: boolean
}

function Field({
  id,
  label,
  value,
  onChange,
  error,
  type = 'text',
  inputMode,
  autoComplete,
  placeholder,
  required,
}: FieldProps) {
  const domId = `biz-${id}`
  const errId = `${domId}-error`
  return (
    <div>
      <label htmlFor={domId} className={labelClass}>
        {label}
        {required && (
          <span aria-hidden className="ml-1 text-saffron-400">
            *
          </span>
        )}
      </label>
      <input
        id={domId}
        name={id}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? errId : undefined}
        aria-required={required}
        className={inputClass}
      />
      {error && (
        <p id={errId} className="mt-1.5 text-[12px] text-spice-500">
          {error}
        </p>
      )}
    </div>
  )
}

interface SelectFieldProps {
  id: FieldKey
  label: string
  value: string
  onChange: (v: string) => void
  options: string[]
  placeholder: string
  error?: string
  required?: boolean
}

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  placeholder,
  error,
  required,
}: SelectFieldProps) {
  const domId = `biz-${id}`
  const errId = `${domId}-error`
  return (
    <div>
      <label htmlFor={domId} className={labelClass}>
        {label}
        {required && (
          <span aria-hidden className="ml-1 text-saffron-400">
            *
          </span>
        )}
      </label>
      <div className="relative">
        <select
          id={domId}
          name={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? errId : undefined}
          aria-required={required}
          className={cn(inputClass, 'appearance-none pr-10', !value && 'text-ivory-200/40')}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o} value={o} className="text-ink-900">
              {o}
            </option>
          ))}
        </select>
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="pointer-events-none absolute right-4 top-1/2 mt-1 h-4 w-4 -translate-y-1/2 text-ivory-200/40"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
      {error && (
        <p id={errId} className="mt-1.5 text-[12px] text-spice-500">
          {error}
        </p>
      )}
    </div>
  )
}
