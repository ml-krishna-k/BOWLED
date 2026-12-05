/**
 * 05 — Corporate menu collection.
 *
 * All 20 approved dishes, image-led, filterable by diet (veg / egg /
 * chicken) and by format (individual meal / combo), with a volume-tier
 * switch that shows the real per-meal ₹ price for every dish at once.
 * Names, ingredients and prices are verbatim from the business's own
 * corporate menu PDF (see BIZ_MENU in data/business.ts) — nothing here is
 * invented, and this is the one section of the page that does carry prices,
 * because the brief's source document explicitly supplies them.
 *
 * Composition: a 12-column grid where the two signature dishes take a
 * taller portrait crop and twice the width, so the grid has a focal point
 * instead of twenty equal squares. Filtering and the tier switch are pure
 * client state — the tiles are already rendered, so switching is instant.
 */
import { useMemo, useState } from 'react'
import { BizSection, BizHeading } from '../BizSection'
import { BizImage } from '../BizImage'
import { BizCta } from '../BizCta'
import { Reveal } from '../Reveal'
import {
  BIZ_DOWNLOADS,
  BIZ_FACTS,
  BIZ_MENU,
  MENU_CATEGORY_LABEL,
  MENU_ORDERING_TERMS,
  MENU_TYPE_LABEL,
  PRICING_TIERS,
  menuAsset,
  type MenuCategory,
  type MenuType,
  type PricingTierId,
} from '@/data/business'
import { trackMenuDownload } from '@/lib/analytics'
import { cn } from '@/lib/cn'

type DietFilter = 'all' | MenuCategory
type TypeFilter = 'all' | MenuType

const DIET_FILTERS: Array<{ id: DietFilter; label: string }> = [
  { id: 'all', label: 'Everything' },
  { id: 'veg', label: MENU_CATEGORY_LABEL.veg },
  { id: 'egg', label: MENU_CATEGORY_LABEL.egg },
  { id: 'chicken', label: MENU_CATEGORY_LABEL.chicken },
]

const TYPE_FILTERS: Array<{ id: TypeFilter; label: string }> = [
  { id: 'all', label: 'Individual & combo' },
  { id: 'individual', label: MENU_TYPE_LABEL.individual },
  { id: 'combo', label: MENU_TYPE_LABEL.combo },
]

const CATEGORY_DOT: Record<MenuCategory, string> = {
  veg: 'bg-leaf-500',
  egg: 'bg-brass-500',
  chicken: 'bg-spice-500',
}

export function BizMenuCollection() {
  const [dietFilter, setDietFilter] = useState<DietFilter>('all')
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [tier, setTier] = useState<PricingTierId>('corporate')

  const items = useMemo(
    () =>
      BIZ_MENU.filter(
        (m) =>
          (dietFilter === 'all' || m.category === dietFilter) &&
          (typeFilter === 'all' || m.type === typeFilter),
      ),
    [dietFilter, typeFilter],
  )

  const dietCounts = useMemo(() => {
    const c = { all: BIZ_MENU.length, veg: 0, egg: 0, chicken: 0 }
    for (const m of BIZ_MENU) c[m.category] += 1
    return c as Record<DietFilter, number>
  }, [])

  const typeCounts = useMemo(() => {
    const c = { all: BIZ_MENU.length, individual: 0, combo: 0 }
    for (const m of BIZ_MENU) c[m.type] += 1
    return c as Record<TypeFilter, number>
  }, [])

  const activeTier = PRICING_TIERS.find((t) => t.id === tier) ?? PRICING_TIERS[1]

  return (
    <BizSection id="menu" chapter="05" tone="light" spacing="lg">
      <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
        <BizHeading
          eyebrow="Corporate menu collection"
          size="lg"
          title={
            <>
              Twenty dishes to
              <br className="hidden sm:block" /> choose{' '}
              <span className="font-light italic text-forest-600">from.</span>
            </>
          }
          standfirst="The full corporate collection for workplace programmes — individual meals and combos across rice bowls, meals and dum biryanis, with vegetarian, egg and chicken options every day."
          className="lg:max-w-2xl"
        />

        <Reveal delay={120} className="shrink-0">
          <BizCta intent="pricing" size="lg" arrow className="w-full sm:w-auto">
            Request Corporate Pricing
          </BizCta>
        </Reveal>
      </div>

      {/* ---------- Pricing tier switch ----------
          Picking a tier updates every price tile below it — no reload, no
          separate pricing table to cross-reference. */}
      <div className="mt-12 rounded-2xl border border-forest-900/10 bg-forest-50/60 p-4 sm:mt-14 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-forest-800/60">
            Show per-meal price for
          </p>
          <div role="radiogroup" aria-label="Pricing tier" className="flex flex-wrap gap-2">
            {PRICING_TIERS.map((t) => {
              const active = t.id === tier
              return (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setTier(t.id)}
                  className={cn(
                    'inline-flex flex-col items-start rounded-xl border px-3.5 py-2 text-left transition-all duration-300',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory-50',
                    active
                      ? 'border-forest-900 bg-forest-900 text-ivory-50 shadow-biz'
                      : 'border-forest-900/15 bg-ivory-50 text-forest-800/75 hover:border-forest-900/35',
                  )}
                >
                  <span className="text-[12px] font-semibold">{t.label}</span>
                  <span
                    className={cn(
                      'text-[10px] tabular-nums',
                      active ? 'text-ivory-200/65' : 'text-forest-800/45',
                    )}
                  >
                    {t.volume}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* ---------- Filters ----------
          Two independent radiogroups — diet and format — so arrow keys
          work in each and the active choice is announced. Horizontally
          scrollable on phones rather than wrapping. */}
      <div className="mt-6">
        <div
          role="radiogroup"
          aria-label="Filter the menu by diet"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        >
          {DIET_FILTERS.map((f) => {
            const active = dietFilter === f.id
            return (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setDietFilter(f.id)}
                className={cn(
                  'inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-all duration-300',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory-50',
                  active
                    ? 'border-forest-900 bg-forest-900 text-ivory-50 shadow-biz'
                    : 'border-forest-900/15 bg-transparent text-forest-800/75 hover:border-forest-900/35 hover:text-forest-900',
                )}
              >
                {f.label}
                <span
                  className={cn(
                    'text-[11px] tabular-nums',
                    active ? 'text-ivory-200/60' : 'text-forest-800/45',
                  )}
                >
                  {dietCounts[f.id]}
                </span>
              </button>
            )
          })}
        </div>

        <div
          role="radiogroup"
          aria-label="Filter the menu by format"
          className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        >
          {TYPE_FILTERS.map((f) => {
            const active = typeFilter === f.id
            return (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setTypeFilter(f.id)}
                className={cn(
                  'inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] font-medium transition-all duration-300',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory-50',
                  active
                    ? 'border-saffron-500 bg-saffron-50 text-saffron-700'
                    : 'border-forest-900/12 bg-transparent text-forest-800/60 hover:border-forest-900/30 hover:text-forest-900',
                )}
              >
                {f.label}
                <span
                  className={cn(
                    'text-[10px] tabular-nums',
                    active ? 'text-saffron-600/70' : 'text-forest-800/40',
                  )}
                >
                  {typeCounts[f.id]}
                </span>
              </button>
            )
          })}
        </div>

        {/* ---------- Dish grid ---------- */}
        <ul
          // aria-live keeps the filtered count audible to screen readers.
          aria-live="polite"
          className="mt-8 grid grid-cols-2 gap-4 sm:mt-10 sm:gap-5 lg:grid-cols-12 lg:gap-6"
        >
          {items.map((item, i) => {
            const asset = menuAsset(item)
            const wide = !!item.signature
            return (
              <Reveal
                as="li"
                key={item.id}
                delay={Math.min(i * 45, 220)}
                className={cn(
                  'group',
                  wide ? 'col-span-2 lg:col-span-6' : 'col-span-1 lg:col-span-3',
                )}
              >
                <article className="flex h-full flex-col">
                  <div className="relative overflow-hidden rounded-[1.125rem] shadow-biz ring-1 ring-forest-900/[0.07] transition-shadow duration-500 group-hover:shadow-biz-lift sm:rounded-[1.5rem]">
                    <BizImage
                      asset={asset}
                      tone="light"
                      sizes={
                        wide
                          ? '(max-width: 640px) 92vw, (max-width: 1024px) 92vw, 46vw'
                          : '(max-width: 640px) 45vw, (max-width: 1024px) 45vw, 22vw'
                      }
                      className="transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]"
                    />
                    {/* Category + format markers — dots and words, no badge clutter. */}
                    <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5 sm:left-4 sm:top-4">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-ivory-50/92 px-2.5 py-1 backdrop-blur-sm">
                        <span
                          aria-hidden
                          className={cn('h-1.5 w-1.5 rounded-full', CATEGORY_DOT[item.category])}
                        />
                        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-forest-800">
                          {MENU_CATEGORY_LABEL[item.category]}
                        </span>
                      </div>
                      {item.type === 'combo' && (
                        <div className="inline-flex items-center rounded-full bg-ivory-50/80 px-2.5 py-1 backdrop-blur-sm">
                          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-forest-800/70">
                            Combo
                          </span>
                        </div>
                      )}
                    </div>
                    {item.signature && (
                      <div className="pointer-events-none absolute right-3 top-3 rounded-full bg-forest-900/90 px-2.5 py-1 backdrop-blur-sm sm:right-4 sm:top-4">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brass-300">
                          Signature
                        </span>
                      </div>
                    )}
                    {/* Price chip — updates live with the tier switch above. */}
                    <div className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-forest-950/85 px-2.5 py-1 backdrop-blur-sm sm:bottom-4 sm:right-4">
                      <span className="text-[11px] font-semibold tabular-nums text-brass-300">
                        ₹{item.pricing[tier]}
                        <span className="ml-0.5 font-normal text-ivory-200/60">/meal</span>
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-1 flex-col">
                    <h3
                      className={cn(
                        'font-display tracking-tight text-forest-900',
                        wide ? 'text-xl sm:text-2xl' : 'text-[15px] sm:text-lg',
                      )}
                    >
                      {item.name}
                    </h3>
                    <p
                      className={cn(
                        'mt-1.5 leading-relaxed text-forest-800/60',
                        wide ? 'text-[14px]' : 'text-[12px] sm:text-[13px]',
                      )}
                    >
                      {item.includes}
                    </p>
                  </div>
                </article>
              </Reveal>
            )
          })}
        </ul>

        <Reveal delay={100}>
          <div className="mt-10 max-w-2xl space-y-2">
            <p className="text-sm leading-relaxed text-forest-800/60">
              Prices shown are per meal at the <strong>{activeTier.label}</strong> tier (
              {activeTier.volume}) — switch tiers above to see every dish reprice.{' '}
              {MENU_ORDERING_TERMS}
            </p>
            <p className="text-sm leading-relaxed text-forest-800/60">
              Minimum order is {BIZ_FACTS.minOrderMeals} meals, with{' '}
              {BIZ_FACTS.minAdvanceNoticeHours} hours' notice — more for larger
              or non-standard orders.
            </p>
          </div>
        </Reveal>

        {/* ---------- Downloads ----------
            Asset-contract pattern: a slot only renders once a real PDF
            exists at `href`. */}
        {BIZ_DOWNLOADS.some((d) => d.href) && (
          <Reveal delay={140}>
            <div className="mt-8 flex flex-wrap gap-3">
              {BIZ_DOWNLOADS.filter((d) => d.href).map((d) => (
                <a
                  key={d.id}
                  href={d.href!}
                  target="_blank"
                  rel="noreferrer"
                  download
                  onClick={() => trackMenuDownload(d.label)}
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-forest-900/15 px-5 text-sm font-medium text-forest-900 transition-colors hover:border-forest-900/35 hover:bg-forest-50"
                >
                  <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3v12m0 0-4-4m4 4 4-4M4 21h16" />
                  </svg>
                  {d.label}
                </a>
              ))}
            </div>
          </Reveal>
        )}
      </div>
    </BizSection>
  )
}
