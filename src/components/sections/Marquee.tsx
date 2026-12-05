import { Container } from '@/components/ui/Container'

const ITEMS = [
  // Was "FSSAI certified kitchens" — removed: certification is not yet
  // verified, and an unverified compliance claim is a liability, not a
  // selling point. Swapped for a claim we can actually stand behind.
  'Same kitchen team since 2006',
  '✦',
  'Cooked daily, never reheated',
  '✦',
  'Single-use sustainable packaging',
  '✦',
  'Nutritionist-approved menu',
  '✦',
  'Free same-day delivery',
  '✦',
  'Pause or skip anytime',
  '✦',
  'No frozen, no preservatives',
  '✦',
]

export function Marquee() {
  return (
    <section className="relative overflow-hidden border-y border-cream-200/80 bg-paper/40 py-7 sm:py-9">
      <Container size="xl">
        <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] sm:[mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
          <div className="flex w-max gap-8 sm:gap-14 animate-marquee whitespace-nowrap">
            {[...ITEMS, ...ITEMS].map((item, i) => (
              <span
                key={i}
                className={
                  item === '✦'
                    ? 'text-sm text-saffron-400/70 tracking-wide'
                    : 'text-sm font-medium text-ink-700 tracking-wide'
                }
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}
