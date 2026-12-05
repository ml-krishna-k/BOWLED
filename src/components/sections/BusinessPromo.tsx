/**
 * Corporate promotion band on the student homepage.
 *
 * Deliberately the only dark, forest-green surface on an otherwise cream
 * page: a visitor scrolling the student site should register instantly that
 * there is a second, separate Bowled for workplaces.
 *
 * Kept typographic rather than photographic on purpose — the homepage
 * already shows /hero-spread.webp twice, and a third appearance would read
 * as padding. It also keeps the student bundle free of any corporate code:
 * nothing here imports from components/business or data/business, so the
 * landing page downloads no part of the corporate microsite.
 */
import { Link } from 'react-router-dom'
import { Container } from '@/components/ui/Container'

const OFFERINGS = [
  { i: '01', label: 'Daily workplace meals', note: 'A standing weekday programme' },
  { i: '02', label: 'Corporate team lunches', note: 'Sprint closes and offsites' },
  { i: '03', label: 'Coworking partnerships', note: 'A meal service on your floor' },
  { i: '04', label: 'Meetings & events', note: 'Catering timed to your agenda' },
]

export function BusinessPromo() {
  return (
    <section
      id="business"
      aria-labelledby="business-promo-heading"
      className="relative overflow-hidden bg-forest-950 py-16 text-ivory-100 sm:py-20 lg:py-28"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grain-dark opacity-60" />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-0 h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(217,179,108,0.18),transparent_70%)] sm:h-[520px] sm:w-[520px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-28 bottom-0 h-[300px] w-[300px] rounded-full bg-[radial-gradient(circle,rgba(51,107,68,0.5),transparent_70%)] sm:h-[460px] sm:w-[460px]"
      />

      <Container size="xl" className="relative">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          {/* ---------- Pitch ---------- */}
          <div className="lg:col-span-6">
            <p className="text-eyebrow-biz">Bowled for Business</p>

            <h2
              id="business-promo-heading"
              className="mt-4 text-display text-[2rem] leading-[1.05] tracking-[-0.025em] text-ivory-50 sm:text-[2.75rem] lg:text-[3.25rem]"
            >
              We also feed the
              <br className="hidden sm:block" /> whole{' '}
              <span className="font-light italic text-brass-300">office.</span>
            </h2>

            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-ivory-200/75 sm:text-base">
              The same kitchen that cooks your daily meals runs workplace meal
              programmes for Chennai offices — daily lunches, team spreads,
              coworking floors and meeting catering, with consolidated billing
              and one scheduled delivery window.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/business"
                className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-saffron-500 px-7 py-3.5 text-[15px] font-medium text-white shadow-biz transition-[background,box-shadow,transform] duration-300 hover:bg-saffron-600 hover:shadow-biz-glow active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950"
              >
                Explore Bowled for Business
                <span
                  aria-hidden
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                >
                  ↗
                </span>
              </Link>
              <Link
                to="/business?intent=tasting#enquire"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-ivory-200/25 px-6 py-3.5 text-[15px] font-medium text-ivory-100 transition-colors duration-300 hover:border-ivory-200/60 hover:bg-ivory-50/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950"
              >
                Book a tasting
              </Link>
            </div>

            <p className="mt-5 text-xs text-ivory-200/50">
              Serving offices across Chennai — Adyar, Velachery, T. Nagar,
              Anna Nagar, the OMR corridor and more.
            </p>
          </div>

          {/* ---------- Offerings ---------- */}
          <div className="lg:col-span-6 lg:pl-8">
            <ul className="divide-y divide-ivory-200/10 border-y border-ivory-200/10">
              {OFFERINGS.map((o) => (
                <li key={o.i}>
                  <Link
                    to="/business#solutions"
                    className="group flex items-baseline gap-4 py-4 transition-colors sm:gap-6 sm:py-5"
                  >
                    <span
                      aria-hidden
                      className="shrink-0 font-display text-xs tabular-nums text-brass-300/70"
                    >
                      {o.i}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-lg tracking-tight text-ivory-50 transition-colors group-hover:text-brass-300 sm:text-xl">
                        {o.label}
                      </span>
                      <span className="mt-0.5 block text-[13px] text-ivory-200/55">
                        {o.note}
                      </span>
                    </span>
                    <span
                      aria-hidden
                      className="shrink-0 text-ivory-200/30 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-brass-300"
                    >
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-6 rounded-2xl border border-ivory-200/12 bg-ivory-50/[0.04] p-5 sm:p-6">
              <p className="font-display text-[1.0625rem] leading-snug tracking-tight text-ivory-50 sm:text-[1.1875rem]">
                Five days. A better lunch experience.
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-ivory-200/65">
                A paid five-day workplace lunch pilot — real service, rotating
                menu, no long-term commitment.
              </p>
              <Link
                to="/business?intent=pilot#enquire"
                className="mt-3.5 inline-flex items-center gap-1.5 text-[14px] text-brass-300 underline decoration-brass-300/40 decoration-1 underline-offset-[6px] transition-colors hover:text-brass-200"
              >
                Request your workplace trial →
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
