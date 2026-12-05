/**
 * 03 — The Bowled food experience.
 *
 * The desire section. Runs on forest-950 so the food is lit against a dark
 * ground, and uses an intentionally uneven mosaic — a tall portrait, a
 * square, an offset portrait, a wide crop — rather than a uniform grid, so
 * the eye travels instead of scanning.
 *
 * The four-step rail underneath describes the sequence without inventing
 * clock times: "same morning" is a supportable claim, "cooked at 5:40 AM"
 * would not be.
 */
import { BizSection, BizHeading } from '../BizSection'
import { BizImage } from '../BizImage'
import { BizCta } from '../BizCta'
import { Reveal } from '../Reveal'
import { BIZ_ASSETS } from '@/data/business'

const SEQUENCE = [
  {
    step: 'I',
    title: 'Bought fresh',
    body: 'Vegetables, dals and spices in for the day, not out of a week-old store.',
  },
  {
    step: 'II',
    title: 'Cooked that morning',
    body: 'The gravies, rice and roasts are made the morning they go out.',
  },
  {
    step: 'III',
    title: 'Portioned & sealed',
    body: 'One meal per box, portioned to spec, sealed and labelled in the kitchen.',
  },
  {
    step: 'IV',
    title: 'Delivered to your window',
    body: 'Packed into insulated carriers and routed to arrive when you asked.',
  },
]

export function BizFoodExperience() {
  return (
    <BizSection id="experience" chapter="03" tone="dark" spacing="lg">
      <BizHeading
        tone="dark"
        eyebrow="The Bowled food experience"
        size="lg"
        title={
          <>
            Food worth
            <br className="hidden sm:block" /> leaving your{' '}
            <span className="font-light italic text-brass-300">desk for.</span>
          </>
        }
        standfirst="Tamil home cooking at workplace scale — the same rice meals, bowls and biryanis we cook for three hundred people a day in Chennai, packed so they arrive the way they left the kitchen."
      />

      {/* ---------- Mosaic ----------
          Mobile: a single column, largest first.
          sm: two columns with a spanning wide crop.
          lg: the full asymmetric arrangement with vertical offsets. */}
      <div className="mt-14 grid grid-cols-1 gap-4 sm:mt-16 sm:grid-cols-2 sm:gap-5 lg:mt-20 lg:grid-cols-12 lg:gap-6">
        <Reveal variant="slow" className="sm:col-span-1 lg:col-span-5">
          <BizImage
            asset={BIZ_ASSETS.experienceIngredients}
            tone="dark"
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 38vw"
            caption="Mise en place — the morning's vegetables, dals and whole spices"
            frameClassName="h-full rounded-[1.25rem] ring-1 ring-ivory-200/10 sm:rounded-[1.75rem]"
          />
        </Reveal>

        <div className="grid gap-4 sm:col-span-1 sm:gap-5 lg:col-span-3 lg:gap-6">
          <Reveal variant="slow" delay={80}>
            <BizImage
              asset={BIZ_ASSETS.experiencePlating}
              tone="dark"
              sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 22vw"
              caption="Portioned to spec, every box"
              frameClassName="rounded-[1.25rem] ring-1 ring-ivory-200/10 sm:rounded-[1.75rem]"
            />
          </Reveal>
          <Reveal variant="slow" delay={160}>
            <BizImage
              asset={BIZ_ASSETS.experienceDelivery}
              tone="dark"
              sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 22vw"
              caption="Insulated carriers, routed to your window"
              frameClassName="rounded-[1.25rem] ring-1 ring-ivory-200/10 sm:rounded-[1.75rem]"
            />
          </Reveal>
        </div>

        {/* Offset portrait — the lg:mt pushes it out of alignment on purpose. */}
        <Reveal variant="slow" delay={120} className="sm:col-span-2 lg:col-span-4 lg:mt-12">
          <BizImage
            asset={BIZ_ASSETS.experienceBiryani}
            tone="dark"
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 94vw, 30vw"
            caption="Chicken dum biryani — sealed and dum-cooked, so the rice stays layered"
            frameClassName="rounded-[1.25rem] ring-1 ring-ivory-200/10 sm:rounded-[1.75rem]"
          />
        </Reveal>

        <Reveal variant="slow" delay={200} className="sm:col-span-2 lg:col-span-8">
          <BizImage
            asset={BIZ_ASSETS.experiencePackaging}
            tone="dark"
            sizes="(max-width: 1024px) 94vw, 62vw"
            caption="Sealed and labelled before it leaves the kitchen"
            frameClassName="rounded-[1.25rem] ring-1 ring-ivory-200/10 sm:rounded-[1.75rem]"
          />
        </Reveal>

        {/* Pull quote occupying the remaining four columns — breaks the image
            rhythm so the mosaic does not become wallpaper. */}
        <Reveal
          delay={260}
          className="sm:col-span-2 lg:col-span-4 lg:flex lg:items-end"
        >
          <blockquote className="rounded-[1.25rem] border border-ivory-200/12 bg-ivory-50/[0.03] p-7 sm:rounded-[1.75rem] sm:p-9">
            <p className="text-display text-[1.375rem] leading-[1.25] tracking-tight text-ivory-50 sm:text-[1.625rem]">
              The test of an office lunch is not the first week.
              <span className="text-brass-300"> It is week six.</span>
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ivory-200/60">
              Standardised recipes, fixed portioning and one kitchen are what
              make week six taste like week one.
            </p>
          </blockquote>
        </Reveal>
      </div>

      {/* ---------- Sequence rail ---------- */}
      <div className="mt-16 sm:mt-20">
        <div className="hairline-dark" />
        <ol className="grid grid-cols-1 gap-8 py-10 sm:grid-cols-2 sm:gap-10 lg:grid-cols-4">
          {SEQUENCE.map((s, i) => (
            <Reveal as="li" key={s.step} delay={i * 70}>
              <p className="text-chapter-biz text-sm text-brass-300">{s.step}</p>
              <h3 className="mt-3 font-display text-lg tracking-tight text-ivory-50">
                {s.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ivory-200/60">{s.body}</p>
            </Reveal>
          ))}
        </ol>
        <div className="hairline-dark" />
      </div>

      <Reveal delay={120}>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <BizCta intent="tasting" size="lg" arrow className="w-full sm:w-auto">
            Taste it at your office
          </BizCta>
          <p className="text-sm text-ivory-200/55 sm:ml-2">
            We bring the real menu, in the real packaging.
          </p>
        </div>
      </Reveal>
    </BizSection>
  )
}
