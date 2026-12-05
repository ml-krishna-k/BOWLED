/**
 * 09b — Corporate catering FAQ.
 *
 * Answers the handful of questions a corporate buyer (or an AI answer
 * engine reading this page) actually needs: minimum order, coverage, pilot
 * terms, lead time, registration, formats, capacity. Every answer restates
 * a fact already shown elsewhere on the page — see BIZ_FAQS in
 * src/data/business.ts for the trace back to BIZ_FACTS / BIZ_PILOT /
 * PRICING_TIERS / BIZ_ZONES. The matching FAQPage schema is emitted in
 * BusinessLanding.tsx from this same array, so schema and visible content
 * never drift apart.
 *
 * Rendered as plain, always-in-DOM text rather than a collapsed accordion —
 * crawlers that don't execute JS still get the full answer text.
 */
import { BizSection, BizHeading } from '../BizSection'
import { Reveal } from '../Reveal'
import { BIZ_FAQS } from '@/data/business'

export function BizFaq() {
  return (
    <BizSection id="faq" chapter="10" tone="light">
      <BizHeading
        eyebrow="Questions we get asked"
        title={
          <>
            Before you <span className="font-light italic text-forest-600">enquire.</span>
          </>
        }
        standfirst="Short, factual answers to the things a corporate buyer usually wants to know first."
      />

      <div className="mt-12 grid gap-x-10 gap-y-8 sm:mt-16 lg:grid-cols-2 lg:gap-y-10">
        {BIZ_FAQS.map((f, i) => (
          <Reveal key={f.q} delay={i * 60}>
            <div className="border-t border-forest-900/10 pt-5">
              <h3 className="font-display text-lg tracking-tight text-forest-900 sm:text-xl">
                {f.q}
              </h3>
              <p className="mt-2.5 text-[14px] leading-relaxed text-forest-800/70 sm:text-[15px]">
                {f.a}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </BizSection>
  )
}
