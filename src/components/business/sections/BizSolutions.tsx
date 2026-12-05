/**
 * 02 — Workplace solutions.
 *
 * Four offerings, presented as alternating editorial spreads rather than a
 * 2×2 card grid: each one gets a full-width row with the image and copy
 * swapping sides. That costs vertical space and buys distinctiveness — this
 * is the section where a generic catering site always shows four identical
 * icon cards, so it is the section worth composing properly.
 *
 * Each row's lead line is the customer outcome; the service description sits
 * underneath it. Every row ends in an enquiry CTA carrying its own intent, so
 * a visitor who only cares about one offering converts from here directly.
 */
import { BizSection, BizHeading } from '../BizSection'
import { BizImage } from '../BizImage'
import { BizCta } from '../BizCta'
import { Reveal } from '../Reveal'
import { BIZ_ASSETS, BIZ_SOLUTIONS } from '@/data/business'
import { cn } from '@/lib/cn'

export function BizSolutions() {
  return (
    <BizSection id="solutions" chapter="02" tone="light" spacing="lg">
      <BizHeading
        eyebrow="Workplace solutions"
        title={
          <>
            Four ways we feed
            <br className="hidden sm:block" /> a{' '}
            <span className="font-light italic text-forest-600">working day.</span>
          </>
        }
        standfirst="Whether it is every weekday for a year or one Friday that matters, the kitchen, the recipes and the packing are the same. Only the rhythm changes."
      />

      <div className="mt-16 space-y-20 sm:mt-20 sm:space-y-24 lg:space-y-32">
        {BIZ_SOLUTIONS.map((s, i) => {
          const flipped = i % 2 === 1
          return (
            <article key={s.id} className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
              {/* Image column. `order` flips on lg only — on mobile the image
                  always leads, because the photograph is what earns the scroll. */}
              <div
                className={cn(
                  'lg:col-span-6',
                  flipped ? 'lg:order-2' : 'lg:order-1',
                )}
              >
                <Reveal variant="slow">
                  <BizImage
                    asset={BIZ_ASSETS[s.asset]}
                    tone="light"
                    sizes="(max-width: 1024px) 92vw, 46vw"
                    frameClassName="rounded-[1.5rem] shadow-biz ring-1 ring-forest-900/[0.07] sm:rounded-[2rem]"
                  />
                </Reveal>
              </div>

              {/* Copy column */}
              <div
                className={cn(
                  'lg:col-span-6',
                  flipped ? 'lg:order-1 lg:pr-6' : 'lg:order-2 lg:pl-6',
                )}
              >
                <Reveal delay={60}>
                  <div className="flex items-center gap-3">
                    <span className="text-chapter-biz text-sm tabular-nums text-forest-500">
                      {s.index}
                    </span>
                    <span aria-hidden className="h-px w-8 bg-forest-500/30" />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-forest-500">
                      {s.title}
                    </span>
                  </div>
                </Reveal>

                <Reveal as="h3" delay={110}>
                  <span className="mt-5 block text-display text-[1.75rem] leading-[1.12] tracking-tight text-forest-900 sm:text-[2.125rem] lg:text-[2.5rem]">
                    {s.promise}
                  </span>
                </Reveal>

                <Reveal delay={160}>
                  <p className="mt-4 text-[15px] leading-relaxed text-forest-800/70 sm:text-base">
                    {s.body}
                  </p>
                </Reveal>

                <Reveal delay={210}>
                  <ul className="mt-7 space-y-3">
                    {s.points.map((p) => (
                      <li key={p} className="flex gap-3 text-[14px] text-forest-800/85 sm:text-[15px]">
                        <span
                          aria-hidden
                          className="mt-[0.5rem] h-1.5 w-1.5 shrink-0 rounded-full bg-saffron-500"
                        />
                        <span className="leading-relaxed">{p}</span>
                      </li>
                    ))}
                  </ul>
                </Reveal>

                <Reveal delay={260}>
                  <div className="mt-8">
                    <BizCta intent={s.enquiryIntent} variant="onLight" size="md" arrow>
                      Enquire about this
                    </BizCta>
                  </div>
                </Reveal>
              </div>
            </article>
          )
        })}
      </div>
    </BizSection>
  )
}
