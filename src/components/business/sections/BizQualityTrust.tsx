/**
 * 08 — Quality & trust.
 *
 * The credibility section, and therefore the one most at risk of inventing
 * things. Rules applied here:
 *
 *   - No certification claims or licence numbers. FSSAI registration status
 *     has not been verified, so the pillars below lean on facts that are:
 *     years trading, current/scalable daily capacity, staff headcount and
 *     the largest order actually completed — all supplied by the business.
 *   - No audit badges, no "100% hygienic" guarantees, no fabricated awards.
 *   - No client logos and no testimonials. There is no corporate client base
 *     yet, and inventing one is the fastest way to lose a buyer who checks.
 *   - The kitchen photograph slot is explicitly reserved for a real Bowled
 *     kitchen. Stock imagery here would be a lie about our own premises.
 *
 * What the section leans on instead is lineage: a parent catering business
 * trading since 2006, and a daily subscription service already running in
 * Chennai. Both are verifiable.
 */
import { BizSection } from '../BizSection'
import { BizImage } from '../BizImage'
import { BizCta } from '../BizCta'
import { Reveal } from '../Reveal'
import { BIZ_ASSETS, BIZ_TRUST } from '@/data/business'
import { BRAND } from '@/lib/constants'

export function BizQualityTrust() {
  return (
    <BizSection id="quality" chapter="08" tone="light" spacing="lg">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        {/* ---------- Kitchen frame + lineage ---------- */}
        <div className="lg:col-span-5">
          <Reveal>
            <p className="text-eyebrow-biz text-forest-500">Quality & trust</p>
          </Reveal>
          <Reveal as="h2" delay={80}>
            <span className="mt-4 block text-display text-[2.125rem] leading-[1.06] tracking-tight text-forest-900 sm:text-[2.75rem] lg:text-[3.125rem]">
              A kitchen with
              <br className="hidden sm:block" /> a{' '}
              <span className="font-light italic text-forest-600">track record.</span>
            </span>
          </Reveal>
          <Reveal delay={150}>
            <p className="mt-5 text-[15px] leading-relaxed text-forest-800/70 sm:text-base">
              Bowled is the workplace arm of {BRAND.parentCompany}, cooking in{' '}
              {BRAND.city} since {BRAND.parentSince}. The daily subscription
              service has been running since {BRAND.launchedAt}. Your office
              programme is cooked by the same kitchen and the same people —
              not a new operation standing up to take the order.
            </p>
          </Reveal>

          <Reveal variant="slow" delay={200}>
            <div className="mt-8">
              <BizImage
                asset={BIZ_ASSETS.kitchen}
                tone="light"
                sizes="(max-width: 1024px) 92vw, 38vw"
                caption="Our kitchen during the morning cook"
                frameClassName="rounded-[1.25rem] shadow-biz ring-1 ring-forest-900/[0.07] sm:rounded-[1.75rem]"
              />
            </div>
          </Reveal>
        </div>

        {/* ---------- Pillars ---------- */}
        <div className="lg:col-span-7 lg:pl-6">
          <div className="hairline" />
          <dl>
            {BIZ_TRUST.map((p, i) => (
              <Reveal key={p.id} delay={Math.min(i * 60, 240)}>
                <div className="flex gap-5 border-b border-forest-900/10 py-7 sm:gap-7 sm:py-8">
                  <span
                    aria-hidden
                    className="text-chapter-biz shrink-0 pt-1 text-xs tabular-nums text-forest-500/70"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <dt className="font-display text-lg tracking-tight text-forest-900 sm:text-xl">
                      {p.title}
                    </dt>
                    <dd className="mt-2 text-[14px] leading-relaxed text-forest-800/70 sm:text-[15px]">
                      {p.body}
                    </dd>
                  </div>
                </div>
              </Reveal>
            ))}
          </dl>

          {/* Honesty note. Saying plainly that we will not invent references
              is itself a trust signal to anyone who has been sold to before. */}
          <Reveal delay={120}>
            <div className="mt-8 rounded-2xl border border-forest-900/12 bg-forest-50/60 p-6 sm:p-7">
              <p className="font-display text-[1.0625rem] leading-snug tracking-tight text-forest-900 sm:text-[1.1875rem]">
                We have not put client logos or testimonials on this page.
              </p>
              <p className="mt-2.5 text-[14px] leading-relaxed text-forest-800/70 sm:text-[15px]">
                Our corporate programme is new, and borrowed credibility is
                worth nothing to you. What we can offer instead is a tasting at
                your office and a five-day pilot — judge the food and the
                service, not a wall of logos.
              </p>
              <div className="mt-5">
                <BizCta intent="tasting" variant="onLight" size="sm" arrow>
                  Book a Tasting
                </BizCta>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </BizSection>
  )
}
