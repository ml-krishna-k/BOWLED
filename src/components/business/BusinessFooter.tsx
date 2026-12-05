/**
 * Corporate footer.
 *
 * Deliberately leaner than the student footer — a corporate visitor who has
 * reached the bottom either wants to make contact or wants the student site.
 * So: contact, the section index, the lineage line, and the cross-link back.
 * No SEO link farm, no social grid, no newsletter.
 */
import { Link } from 'react-router-dom'
import { Container } from '@/components/ui/Container'
import { Logo } from '@/components/ui/Logo'
import { BRAND } from '@/lib/constants'
import { BIZ_NAV_LINKS, BIZ_ZONES } from '@/data/business'
import { trackPhoneClick } from '@/lib/analytics'
import { BizCta } from './BizCta'

const PHONE_TEL = BRAND.phone.replace(/[^\d+]/g, '')
const BUSINESS_SUBJECT = encodeURIComponent('Corporate catering enquiry — Bowled for Business')

export function BusinessFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative overflow-hidden border-t border-ivory-200/10 bg-forest-950 text-ivory-100">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grain-dark opacity-70" />

      <Container size="xl" className="relative">
        {/* Contact rail */}
        <div className="grid gap-10 py-14 sm:py-16 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-20">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <Logo size="h-11 w-11" />
              <span className="flex flex-col leading-none">
                <span className="font-display text-lg tracking-tight text-ivory-50">Bowled</span>
                <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-brass-300">
                  for Business
                </span>
              </span>
            </div>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ivory-200/70">
              Workplace meals for Chennai offices, cooked each morning by{' '}
              {BRAND.parentCompany} — in {BRAND.city} since {BRAND.parentSince}.
            </p>

            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <BizCta intent="tasting" size="md" arrow>
                Book a Tasting
              </BizCta>
              <BizCta intent="pricing" variant="onDark" size="md">
                Request Pricing
              </BizCta>
            </div>
          </div>

          {/* Direct contact — a corporate buyer will often skip the form. */}
          <div className="grid content-start gap-3">
            <p className="text-eyebrow-biz">Talk to us directly</p>
            <a
              href={`mailto:${BRAND.email}?subject=${BUSINESS_SUBJECT}`}
              className="group flex min-h-[64px] items-center justify-between gap-4 rounded-2xl border border-ivory-200/12 bg-ivory-50/[0.04] px-5 py-4 transition-colors hover:border-brass-300/40 hover:bg-ivory-50/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950"
            >
              <span className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory-200/50">
                  Email
                </span>
                <span className="mt-1 block truncate font-display text-[16px] tracking-tight text-ivory-50">
                  {BRAND.email}
                </span>
              </span>
              <span aria-hidden className="shrink-0 text-ivory-200/40 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-brass-300">
                →
              </span>
            </a>
            <a
              href={`tel:${PHONE_TEL}`}
              onClick={() => trackPhoneClick('business_footer')}
              className="group flex min-h-[64px] items-center justify-between gap-4 rounded-2xl border border-ivory-200/12 bg-ivory-50/[0.04] px-5 py-4 transition-colors hover:border-brass-300/40 hover:bg-ivory-50/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950"
            >
              <span className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory-200/50">
                  Call
                </span>
                <span className="mt-1 block font-display text-[16px] tracking-tight text-ivory-50">
                  {BRAND.phone}
                </span>
              </span>
              <span aria-hidden className="shrink-0 text-ivory-200/40 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-brass-300">
                →
              </span>
            </a>
            <p className="mt-1 text-xs text-ivory-200/45">
              Mon–Sun · 9 AM to 9 PM
            </p>
          </div>
        </div>

        <div className="hairline-dark" />

        {/* Section index + cross-links */}
        <div className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-eyebrow-biz">On this page</p>
            <ul className="mt-4 space-y-2">
              {BIZ_NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="text-[15px] text-ivory-200/65 transition-colors hover:text-ivory-50"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-eyebrow-biz">Enquire about</p>
            <ul className="mt-4 space-y-2">
              {[
                { label: 'Daily workplace meals', intent: 'daily-meals' as const },
                { label: 'Corporate team lunches', intent: 'team-lunch' as const },
                { label: 'Coworking partnerships', intent: 'coworking' as const },
                { label: 'Meetings & events', intent: 'event' as const },
              ].map((item) => (
                <li key={item.intent}>
                  <BizCta intent={item.intent} variant="quiet" className="text-[15px] !text-ivory-200/65 !decoration-ivory-200/25 hover:!text-ivory-50">
                    {item.label}
                  </BizCta>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-eyebrow-biz">Coverage</p>
            <ul className="mt-4 space-y-2 text-[15px] text-ivory-200/65">
              {BIZ_ZONES.map((zone) => (
                <li key={zone.name}>{zone.name}</li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-ivory-200/45">
              Citywide across Chennai — ask us about your office.
            </p>
          </div>

          <div>
            <p className="text-eyebrow-biz">Bowled for students</p>
            <p className="mt-4 text-[15px] leading-relaxed text-ivory-200/65">
              Looking for a personal daily meal plan rather than an office programme?
            </p>
            <Link
              to="/"
              className="mt-3 inline-flex items-center gap-1.5 text-[15px] text-brass-300 underline decoration-brass-300/40 decoration-1 underline-offset-[6px] transition-colors hover:text-brass-200"
            >
              <span aria-hidden>←</span> Go to the student site
            </Link>
          </div>
        </div>

        <div className="hairline-dark" />

        <div className="flex flex-col-reverse gap-3 py-7 text-xs text-ivory-200/45 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {BRAND.name} · A {BRAND.parentCompany} venture · {BRAND.city}.
          </p>
          <p>Indicative rates; final quotation subject to menu, quantity and delivery. Pilot terms subject to confirmation.</p>
        </div>
      </Container>
    </footer>
  )
}
