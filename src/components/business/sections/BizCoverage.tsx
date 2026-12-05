/**
 * 09 — Chennai workplace coverage.
 *
 * Positions Bowled citywide — the corporate service rides on the same
 * delivery network the student subscription already runs daily, not a
 * separate, narrower one. Naming real zones (rather than a vague "we
 * deliver everywhere") is still the honest, specific version.
 *
 * Composition: the zones as an indexed list on the left against a wide
 * establishing frame on the right, on a forest-50 tint so it reads as a
 * distinct chapter between two heavier sections.
 */
import { BizSection, BizHeading } from '../BizSection'
import { BizImage } from '../BizImage'
import { BizCta } from '../BizCta'
import { Reveal } from '../Reveal'
import { BIZ_ASSETS, BIZ_COVERAGE_NOTE, BIZ_ZONES } from '@/data/business'

export function BizCoverage() {
  return (
    <BizSection id="coverage" chapter="09" tone="light" className="!bg-forest-50">
      <BizHeading
        eyebrow="Chennai workplace coverage"
        title={
          <>
            Built to run{' '}
            <span className="font-light italic text-forest-600">across Chennai.</span>
          </>
        }
        standfirst="The same kitchen and the same delivery network that already run daily across Chennai carry the corporate programme too — not a separate, narrower service."
      />

      <div className="mt-14 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-14">
        {/* ---------- Zones ---------- */}
        <div className="lg:col-span-5">
          <ol className="divide-y divide-forest-900/10 border-y border-forest-900/10">
            {BIZ_ZONES.map((z, i) => (
              <Reveal as="li" key={z.name} delay={i * 70}>
                <div className="flex items-baseline gap-5 py-5 sm:py-6">
                  <span
                    aria-hidden
                    className="text-chapter-biz shrink-0 text-xs tabular-nums text-forest-500/70"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl tracking-tight text-forest-900 sm:text-2xl">
                      {z.name}
                    </h3>
                    <p className="mt-1 text-[14px] leading-relaxed text-forest-800/65 sm:text-[15px]">
                      {z.context}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>

          <Reveal delay={120}>
            <p className="mt-7 text-[14px] leading-relaxed text-forest-800/70 sm:text-[15px]">
              {BIZ_COVERAGE_NOTE}
            </p>
          </Reveal>

          <Reveal delay={170}>
            <div className="mt-7">
              <BizCta intent="pricing" variant="onLight" size="md" arrow>
                Check if we reach your office
              </BizCta>
            </div>
          </Reveal>
        </div>

        {/* ---------- Corridor frame ---------- */}
        <div className="lg:col-span-7">
          <Reveal variant="slow" delay={100}>
            <BizImage
              asset={BIZ_ASSETS.coverage}
              tone="light"
              sizes="(max-width: 1024px) 92vw, 54vw"
              caption="Bowled's delivery network across Chennai"
              frameClassName="rounded-[1.25rem] shadow-biz ring-1 ring-forest-900/[0.07] sm:rounded-[1.75rem]"
            />
          </Reveal>

          {/* Supporting detail — kept to facts about our own operation. */}
          <Reveal delay={180}>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                { k: 'One network', v: 'The same routes that already run daily, citywide' },
                { k: 'One kitchen', v: 'Every box on the route leaves the same line' },
                { k: 'One contact', v: 'The same person owns your account' },
              ].map((d) => (
                <div
                  key={d.k}
                  className="rounded-2xl border border-forest-900/10 bg-ivory-50/70 p-5"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-saffron-600">
                    {d.k}
                  </p>
                  <p className="mt-2 text-[13px] leading-relaxed text-forest-800/75">{d.v}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </BizSection>
  )
}
