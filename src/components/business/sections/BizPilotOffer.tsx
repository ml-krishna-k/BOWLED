/**
 * 07 — Signature commercial offer: the five-day workplace pilot.
 *
 * This is the strongest conversion moment on the page and is composed to be
 * the strongest visual one too: full-bleed forest-950, an oversized "5"
 * drawn as a background figure, the headline at hero scale, and the terms
 * set as a spec sheet rather than prose so a buyer can scan the whole offer
 * in about six seconds.
 *
 * Every term is labelled as proposed where it is proposed, and the
 * confirmation disclaimer required by the brief sits directly beneath the
 * sheet rather than in small print at the foot of the page.
 */
import { Container } from '@/components/ui/Container'
import { BizCta } from '../BizCta'
import { Reveal } from '../Reveal'
import { BIZ_PILOT, ENQUIRY_INTENTS, buildWhatsAppLink, whatsappMessageFor } from '@/data/business'
import { trackWhatsAppClick } from '@/lib/analytics'

const PILOT_INTENT = ENQUIRY_INTENTS.find((i) => i.id === 'pilot') ?? ENQUIRY_INTENTS[0]

export function BizPilotOffer() {
  return (
    <section
      id="pilot"
      className="relative scroll-mt-24 overflow-hidden bg-forest-950 py-20 text-ivory-100 sm:scroll-mt-28 sm:py-28 lg:py-36"
    >
      {/* Oversized numeral — the section's visual signature. Positioned to
          bleed off the right edge and clipped by the section, so it reads as
          a typographic texture rather than a decorative blob. */}
      <span
        aria-hidden
        className="pointer-events-none absolute -right-8 top-1/2 -translate-y-1/2 select-none font-display text-[22rem] font-light leading-none text-ivory-50/[0.04] sm:-right-12 sm:text-[32rem] lg:text-[44rem]"
      >
        5
      </span>
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/4 top-0 h-[460px] w-[460px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(245,106,27,0.18),transparent_70%)]"
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grain-dark opacity-60" />

      <Container size="xl" className="relative">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          {/* ---------- Offer ---------- */}
          <div className="lg:col-span-6">
            <Reveal>
              <p className="text-eyebrow-biz">{BIZ_PILOT.eyebrow}</p>
            </Reveal>

            <Reveal as="h2" delay={90}>
              <span className="mt-5 block text-display text-[2.5rem] leading-[0.98] tracking-[-0.03em] text-ivory-50 sm:text-[3.5rem] lg:text-[4.25rem]">
                Five Days.
                <br />
                <span className="font-light italic text-brass-300">
                  A better lunch experience.
                </span>
              </span>
            </Reveal>

            <Reveal delay={170}>
              <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-ivory-200/75 sm:text-lg">
                {BIZ_PILOT.standfirst}
              </p>
            </Reveal>

            <Reveal delay={240}>
              <div className="mt-9 sm:mt-11">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <BizCta intent="pilot" size="lg" arrow className="w-full sm:w-auto">
                    {BIZ_PILOT.cta}
                  </BizCta>
                  <a
                    href={buildWhatsAppLink(whatsappMessageFor(PILOT_INTENT))}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackWhatsAppClick('pilot_offer')}
                    className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full border border-ivory-200/20 px-8 text-base font-medium text-ivory-100 transition-colors hover:border-brass-300/40 hover:bg-ivory-50/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950 sm:w-auto"
                  >
                    WhatsApp Us
                  </a>
                </div>
                <p className="mt-4 text-sm text-ivory-200/55">
                  Takes a minute. We reply with a proposed menu and window for
                  your office.
                </p>
              </div>
            </Reveal>
          </div>

          {/* ---------- Spec sheet ---------- */}
          <div className="lg:col-span-6">
            <Reveal variant="slow" delay={120}>
              <div className="rounded-[1.5rem] border border-ivory-200/12 bg-ivory-50/[0.035] p-6 backdrop-blur-sm sm:rounded-[2rem] sm:p-9">
                <div className="flex items-baseline justify-between gap-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory-200/50">
                    What the pilot is
                  </p>
                  <p className="text-chapter-biz text-sm text-brass-300">07</p>
                </div>

                <div className="mt-6 hairline-dark" />

                <dl>
                  {BIZ_PILOT.terms.map((t) => (
                    <div
                      key={t.label}
                      className="border-b border-ivory-200/10 py-5 last:border-b-0"
                    >
                      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                        <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory-200/50 sm:shrink-0">
                          {t.label}
                        </dt>
                        <dd className="font-display text-[1.0625rem] leading-snug tracking-tight text-ivory-50 sm:text-right sm:text-[1.1875rem]">
                          {t.value}
                        </dd>
                      </div>
                      <dd className="mt-1.5 text-[13px] leading-relaxed text-ivory-200/55 sm:text-right">
                        {t.note}
                      </dd>
                    </div>
                  ))}
                </dl>

                {/* Commercial-confirmation note — required, and kept legible
                    rather than buried. */}
                <p className="mt-6 flex gap-2.5 text-[12px] leading-relaxed text-ivory-200/50">
                  <span aria-hidden className="mt-[0.3rem] h-1 w-1 shrink-0 rounded-full bg-brass-300/70" />
                  <span>{BIZ_PILOT.disclaimer}</span>
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  )
}
