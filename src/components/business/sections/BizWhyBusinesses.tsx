/**
 * 04 — Why businesses choose Bowled.
 *
 * Structured as an objection ledger, not icon cards. Each row leads with the
 * concern a facilities or HR manager actually raises — set in italic display
 * type, as a quote — and answers it directly underneath. Hairline rules
 * separate the rows, so the section reads as a single argument rather than
 * seven interchangeable tiles.
 *
 * The heading column is sticky from lg, so the proposition stays on screen
 * while the ledger scrolls past it.
 */
import { BizSection } from '../BizSection'
import { BizCta } from '../BizCta'
import { Reveal } from '../Reveal'
import { BIZ_REASONS } from '@/data/business'

export function BizWhyBusinesses() {
  return (
    <BizSection id="why" chapter="04" tone="light" spacing="lg">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        {/* ---------- Sticky proposition ---------- */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <Reveal>
              <p className="text-eyebrow-biz text-forest-500">Why businesses choose Bowled</p>
            </Reveal>
            <Reveal as="h2" delay={80}>
              <span className="mt-4 block text-display text-[2.125rem] leading-[1.06] tracking-tight text-forest-900 sm:text-[2.75rem] lg:text-[3.25rem]">
                The seven things
                <br className="hidden sm:block" /> that{' '}
                <span className="font-light italic text-forest-600">actually go wrong.</span>
              </span>
            </Reveal>
            <Reveal delay={150}>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-forest-800/70 sm:text-base">
                Most offices have already tried a caterer. The programme rarely
                fails on day one — it fails on consistency, timing, coordination
                or billing. So this is what we built around.
              </p>
            </Reveal>
            <Reveal delay={210}>
              <div className="mt-8 hidden lg:block">
                <BizCta intent="pricing" variant="onLight" size="md" arrow>
                  Request Corporate Pricing
                </BizCta>
              </div>
            </Reveal>
          </div>
        </div>

        {/* ---------- Ledger ---------- */}
        <div className="lg:col-span-7">
          <div className="hairline" />
          <dl>
            {BIZ_REASONS.map((r, i) => (
              <Reveal key={r.id} delay={Math.min(i * 50, 200)}>
                <div className="border-b border-forest-900/10 py-7 sm:py-8">
                  <div className="flex items-baseline gap-4 sm:gap-6">
                    <span
                      aria-hidden
                      className="text-chapter-biz shrink-0 text-xs tabular-nums text-forest-500/70"
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      {/* The concern, quoted. */}
                      <p className="font-display text-[1.0625rem] font-light italic leading-snug tracking-tight text-saffron-700 sm:text-[1.1875rem]">
                        {r.concern}
                      </p>
                      <dt className="mt-3 font-display text-lg tracking-tight text-forest-900 sm:text-xl">
                        {r.title}
                      </dt>
                      <dd className="mt-2 text-[14px] leading-relaxed text-forest-800/70 sm:text-[15px]">
                        {r.body}
                      </dd>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </dl>

          {/* Mobile CTA — the sticky desktop one is hidden below lg. */}
          <Reveal delay={120}>
            <div className="mt-8 lg:hidden">
              <BizCta intent="pricing" variant="onLight" size="md" arrow className="w-full sm:w-auto">
                Request Corporate Pricing
              </BizCta>
            </div>
          </Reveal>
        </div>
      </div>
    </BizSection>
  )
}
