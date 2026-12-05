/**
 * 06 — How it works.
 *
 * Four steps, kept deliberately compact: it sits between two heavy sections
 * (the menu grid and the pilot offer), so its job is to reassure quickly and
 * get out of the way.
 *
 * Desktop lays the steps along a single horizontal rule with the numerals
 * sitting on it, which reads as a journey. Mobile switches to a vertical
 * spine with the rule running down the left, because four columns on a
 * 375px screen is four unreadable columns.
 */
import { BizSection, BizHeading } from '../BizSection'
import { BizCta } from '../BizCta'
import { Reveal } from '../Reveal'
import { BIZ_STEPS } from '@/data/business'

export function BizHowItWorks() {
  return (
    <BizSection id="how" chapter="06" tone="light">
      <BizHeading
        eyebrow="How it works"
        title={
          <>
            From a first call to a standing{' '}
            <span className="font-light italic text-forest-600">programme.</span>
          </>
        }
        standfirst="Four steps, no procurement theatre. You taste the food before you commit to anything, and you run it for a week before you run it for a year."
      />

      {/* ---------- Steps ---------- */}
      <ol className="relative mt-14 sm:mt-16 lg:mt-20">
        {/* The rule. Vertical on mobile (left spine), horizontal from lg. */}
        <span
          aria-hidden
          className="absolute left-[1.0625rem] top-2 bottom-2 w-px bg-forest-900/12 lg:left-0 lg:right-0 lg:top-[1.0625rem] lg:bottom-auto lg:h-px lg:w-auto"
        />

        <div className="grid gap-9 lg:grid-cols-4 lg:gap-8">
          {BIZ_STEPS.map((s, i) => (
            <Reveal as="li" key={s.index} delay={i * 90} className="relative flex gap-5 lg:block">
              {/* Numeral sits on the rule. */}
              <span
                aria-hidden
                className="relative z-10 grid h-[2.125rem] w-[2.125rem] shrink-0 place-items-center rounded-full border border-forest-900/15 bg-ivory-50 text-chapter-biz text-[13px] tabular-nums text-forest-700"
              >
                {s.index}
              </span>

              <div className="min-w-0 lg:mt-6 lg:pr-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-saffron-600">
                  {s.meta}
                </p>
                <h3 className="mt-2 font-display text-lg tracking-tight text-forest-900 sm:text-xl">
                  {s.title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-forest-800/70 sm:text-[15px]">
                  {s.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </ol>

      <Reveal delay={120}>
        <div className="mt-12 flex flex-col gap-3 sm:mt-14 sm:flex-row sm:items-center">
          <BizCta intent="tasting" size="md" arrow className="w-full sm:w-auto">
            Start with a tasting
          </BizCta>
          <BizCta intent="pilot" variant="quiet" className="sm:ml-3">
            or skip ahead to the five-day pilot
          </BizCta>
        </div>
      </Reveal>
    </BizSection>
  )
}
