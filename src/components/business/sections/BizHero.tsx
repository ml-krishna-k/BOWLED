/**
 * 01 — Hero.
 *
 * Composition: an asymmetric 12-column split. Copy holds seven columns on
 * the left at full editorial scale; the right five carry a stacked, slightly
 * overlapping pair of food frames so the first thing a visitor registers is
 * food, not a layout.
 *
 * The hero runs on forest-950 because it is the one surface that has to
 * separate this page from the student brand within the first second.
 *
 * The three facts in the base rail are the only claims made above the fold:
 * the parent kitchen's trading year, its current and scalable daily
 * capacity, and the delivery coverage. All supplied by the business, none
 * invented.
 */
import { Container } from '@/components/ui/Container'
import { BizCta } from '../BizCta'
import { BizImage } from '../BizImage'
import { Reveal } from '../Reveal'
import { BIZ_ASSETS, BIZ_FACTS } from '@/data/business'
import { BRAND } from '@/lib/constants'

const FACTS = [
  { k: 'Kitchen since', v: String(BRAND.parentSince), note: BRAND.parentCompany },
  {
    k: 'Daily capacity',
    v: `${BIZ_FACTS.capacityPerDayCurrent} → ${BIZ_FACTS.capacityPerDayScalableTo}`,
    note: `Scalable, ${BIZ_FACTS.operationalStaff}-person kitchen team`,
  },
  { k: 'Delivering across', v: 'Chennai', note: 'Adyar, Velachery, T. Nagar, Anna Nagar, OMR and more' },
]

export function BizHero() {
  return (
    <section className="relative overflow-hidden bg-forest-950 pb-16 pt-28 sm:pb-20 sm:pt-36 lg:pb-28 lg:pt-44">
      {/* Ambient depth. Warm pool behind the food, cool wash top-left, so the
          dark ground reads as lit rather than flat. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-28 top-0 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(217,179,108,0.20),transparent_68%)] sm:h-[620px] sm:w-[620px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 top-1/3 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(51,107,68,0.45),transparent_70%)] sm:h-[560px] sm:w-[560px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-forest-950"
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grain-dark opacity-60" />

      <Container size="xl" className="relative">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10 xl:gap-14">
          {/* ---------- Copy ---------- */}
          <div className="lg:col-span-7">
            <Reveal>
              <p className="text-eyebrow-biz">Bowled for Business · Chennai</p>
            </Reveal>

            {/* h1 is the only one on the page. Scales from 2.5rem on a 375px
                phone to 5.5rem at xl without ever wrapping mid-word. */}
            <Reveal as="h1" delay={90}>
              <span className="mt-5 block text-display text-[2.625rem] leading-[1.02] tracking-[-0.03em] text-ivory-50 sm:text-[3.5rem] lg:text-[4.5rem] xl:text-[5.25rem]">
                Great teams
                <br />
                deserve{' '}
                <span className="font-light italic text-brass-300">great food.</span>
              </span>
            </Reveal>

            <Reveal delay={180}>
              <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-ivory-200/75 sm:mt-7 sm:text-lg">
                Freshly prepared workplace meals, thoughtfully designed for
                modern businesses. One kitchen, one delivery window, one
                invoice — and a lunch your team actually looks forward to.
              </p>
            </Reveal>

            <Reveal delay={260}>
              <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:items-center">
                <BizCta intent="tasting" size="lg" arrow className="w-full sm:w-auto">
                  Book a Tasting
                </BizCta>
                <BizCta to="#menu" variant="onDark" size="lg" className="w-full sm:w-auto">
                  Explore Our Menu
                </BizCta>
              </div>
            </Reveal>

            {/* Fact rail. Hairline-separated on desktop, stacked on mobile. */}
            <Reveal delay={340}>
              <dl className="mt-11 grid grid-cols-1 gap-x-8 gap-y-5 sm:mt-14 sm:grid-cols-3">
                {FACTS.map((f, i) => (
                  <div
                    key={f.k}
                    className={
                      i === 0
                        ? 'sm:pr-6'
                        : 'sm:border-l sm:border-ivory-200/12 sm:pl-6'
                    }
                  >
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory-200/45">
                      {f.k}
                    </dt>
                    <dd className="mt-1.5 font-display text-xl tracking-tight text-ivory-50 sm:text-2xl">
                      {f.v}
                    </dd>
                    <dd className="mt-1 text-xs leading-snug text-ivory-200/55">{f.note}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          {/* ---------- Food composition ---------- */}
          <div className="lg:col-span-5">
            <Reveal variant="slow" delay={120} className="relative">
              {/* Primary frame — the one authentic food asset in the repo. */}
              <BizImage
                asset={BIZ_ASSETS.heroPrimary}
                tone="dark"
                priority
                sizes="(max-width: 1024px) 86vw, 38vw"
                frameClassName="rounded-[1.75rem] shadow-biz-lift ring-1 ring-ivory-200/10 sm:rounded-[2.25rem]"
              />

              {/* Secondary frame — overlaps the primary's lower-left corner.
                  Hidden below sm: on a 375px screen the overlap eats the
                  primary image instead of decorating it. */}
              <div className="absolute -bottom-10 -left-6 hidden w-[42%] sm:block lg:-left-10 lg:w-[46%]">
                <BizImage
                  asset={BIZ_ASSETS.heroDetail}
                  tone="dark"
                  sizes="(max-width: 1024px) 36vw, 18vw"
                  frameClassName="rounded-2xl shadow-biz-lift ring-1 ring-ivory-200/12 sm:rounded-3xl"
                />
              </div>

              {/* Floating caption chip — anchors the composition to the offer
                  without overlaying text on the food itself. */}
              <div className="absolute -right-2 top-6 hidden rounded-full border border-ivory-200/15 bg-forest-950/80 px-4 py-2 backdrop-blur-md lg:block">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brass-300">
                  Veg · Egg · Chicken
                </p>
              </div>
            </Reveal>

            {/* Reserve the overlap's bleed so the next section never collides
                with the floated frame on tablet. */}
            <div aria-hidden className="h-10 sm:h-14 lg:h-16" />
          </div>
        </div>
      </Container>
    </section>
  )
}
