/**
 * /business — Bowled for Business.
 *
 * One cohesive corporate landing page. Composition order is the narrative:
 * desire (hero, food), then proposition (solutions, objections, menu), then
 * mechanism (how it works), then the commercial hook (five-day pilot), then
 * credibility and coverage, then conversion.
 *
 * The dark/light rhythm is deliberate — forest bookends at 01, 03, 07 and 10
 * with an ivory editorial middle, so the page has three memorable moments
 * rather than one long scroll of the same surface.
 *
 * Route-level code splitting happens in router.tsx: nothing here is imported
 * by the student bundle, so a landing-page visitor never downloads it.
 */
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { BusinessNav } from '@/components/business/BusinessNav'
import { BusinessFooter } from '@/components/business/BusinessFooter'
import { BizHero } from '@/components/business/sections/BizHero'
import { BizSolutions } from '@/components/business/sections/BizSolutions'
import { BizFoodExperience } from '@/components/business/sections/BizFoodExperience'
import { BizWhyBusinesses } from '@/components/business/sections/BizWhyBusinesses'
import { BizMenuCollection } from '@/components/business/sections/BizMenuCollection'
import { BizHowItWorks } from '@/components/business/sections/BizHowItWorks'
import { BizPilotOffer } from '@/components/business/sections/BizPilotOffer'
import { BizQualityTrust } from '@/components/business/sections/BizQualityTrust'
import { BizCoverage } from '@/components/business/sections/BizCoverage'
import { BizFaq } from '@/components/business/sections/BizFaq'
import { BizEnquiry } from '@/components/business/sections/BizEnquiry'
import { Seo, SITE_ORIGIN, breadcrumbSchema, faqPageSchema } from '@/components/seo/Seo'
import { BIZ_FAQS, BIZ_MENU, BIZ_SOLUTIONS, BIZ_ZONES, MENU_ORDERING_TERMS, PRICING_TIERS } from '@/data/business'
import { BRAND } from '@/lib/constants'

/**
 * Caterer entity — the same business as the home page's LocalBusiness/
 * FoodEstablishment (`#business`), referenced by `@id` rather than
 * restated, so search engines and AI answer systems resolve "Bowled" and
 * "Sree Krishna Catering Service" to one consistent entity across both the
 * student site and the corporate microsite (GEO: entity consistency).
 * `Caterer` is itself a LocalBusiness subtype, so this adds the B2B
 * service framing without contradicting the home page's identity.
 */
function corporateCatererSchema(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Caterer',
    '@id': `${SITE_ORIGIN}/#business`,
    name: BRAND.name,
    alternateName: 'Bowled for Business',
    description:
      'Bowled for Business is the corporate catering arm of Sree Krishna Catering Service, providing daily workplace meals, team lunches, coworking meal partnerships and event catering for offices across Chennai.',
    url: `${SITE_ORIGIN}/business`,
    telephone: '+91-9360113501',
    email: BRAND.email,
    parentOrganization: {
      '@type': 'Organization',
      name: BRAND.parentCompany,
      foundingDate: String(BRAND.parentSince),
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Chennai',
      addressRegion: 'Tamil Nadu',
      addressCountry: 'IN',
    },
    areaServed: BIZ_ZONES.map((z) => ({
      '@type': 'Place',
      name: `${z.name}, Chennai`,
    })),
  }
}

/**
 * Corporate service schema.
 *
 * Deliberately omits `aggregateRating` — the student service has ratings
 * from real subscribers, the corporate programme does not, and attaching
 * borrowed review counts to a B2B service offer would be a fabricated
 * claim.
 */
function corporateServiceSchema(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${SITE_ORIGIN}/business#service`,
    name: 'Bowled for Business — Corporate Catering Chennai',
    serviceType: 'Corporate catering and workplace meal programmes',
    description:
      'Workplace meal programmes, corporate team lunches, coworking meal partnerships and meeting catering for offices across Chennai.',
    url: `${SITE_ORIGIN}/business`,
    provider: {
      '@type': 'Organization',
      name: BRAND.name,
      url: SITE_ORIGIN,
      logo: `${SITE_ORIGIN}/logo.webp`,
      parentOrganization: {
        '@type': 'Organization',
        name: BRAND.parentCompany,
        foundingDate: String(BRAND.parentSince),
      },
      telephone: '+91-9360113501',
      email: BRAND.email,
    },
    areaServed: BIZ_ZONES.map((z) => ({
      '@type': 'Place',
      name: `${z.name}, Chennai`,
    })),
    audience: {
      '@type': 'BusinessAudience',
      audienceType:
        'IT companies, startups, SMEs, coworking operators and managed office providers',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Workplace solutions',
      itemListElement: BIZ_SOLUTIONS.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.title, description: s.promise },
      })),
    },
  }
}

/**
 * The launch collection, as a menu — including the real per-tier pricing
 * shown on the page itself (schema must match visible content). Each item
 * carries one `Offer` per volume tier rather than a single price, since the
 * page's own pricing switch means no single number is "the" price.
 */
function corporateMenuSchema(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Menu',
    '@id': `${SITE_ORIGIN}/business#menu`,
    name: 'Bowled corporate menu collection',
    description: MENU_ORDERING_TERMS,
    hasMenuSection: [
      {
        '@type': 'MenuSection',
        name: 'Launch collection',
        hasMenuItem: BIZ_MENU.map((m) => ({
          '@type': 'MenuItem',
          name: m.name,
          description: m.includes,
          suitableForDiet:
            m.category === 'veg' ? 'https://schema.org/VegetarianDiet' : undefined,
          offers: PRICING_TIERS.map((tier) => ({
            '@type': 'Offer',
            price: m.pricing[tier.id],
            priceCurrency: 'INR',
            eligibleQuantity: {
              '@type': 'QuantitativeValue',
              description: tier.volume,
            },
          })),
        })),
      },
    ],
  }
}

/**
 * React Router does not act on URL hashes, so inbound deep links from the
 * student footer and homepage band (`/business?intent=pilot#enquire`) would
 * otherwise land at the top of the page. This brings the targeted section
 * into view once the route's sections have mounted, and moves focus there so
 * keyboard users arrive at the same place as everyone else.
 */
function useHashTarget() {
  const { hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }
    const id = hash.replace(/^#/, '')
    // Two frames: one for this commit, one for the lazy sections below it.
    const raf = requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const el = document.getElementById(id)
        if (!el) return
        const reduced =
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches
        el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
        el.focus?.({ preventScroll: true })
      }),
    )
    return () => cancelAnimationFrame(raf)
  }, [hash])
}

export function BusinessLanding() {
  useHashTarget()

  return (
    <>
      <Seo
        title="Bowled for Business — Corporate Catering & Office Lunch, Chennai"
        description="Workplace meals for Chennai offices, citywide. Daily meal programmes, team lunches, coworking partnerships and event catering. Book a tasting or start a five-day pilot."
        keywords="corporate catering chennai, office lunch chennai, workplace meals chennai, bulk lunch delivery chennai, corporate food service chennai, office catering omr, team lunch catering chennai, coworking meal partner chennai, corporate meal subscription chennai"
        path="/business"
        ogType="website"
        schema={[
          corporateCatererSchema(),
          corporateServiceSchema(),
          corporateMenuSchema(),
          breadcrumbSchema([
            { name: 'Bowled', path: '/' },
            { name: 'For Business', path: '/business' },
          ]),
          faqPageSchema(BIZ_FAQS),
        ]}
      />

      <BusinessNav />

      {/* The corporate surfaces set their own ground colour per section, so
          the page wrapper carries forest to prevent a cream flash between
          sections during fast scrolls on mobile Safari. */}
      <main className="bg-forest-950">
        <BizHero />
        <BizSolutions />
        <BizFoodExperience />
        <BizWhyBusinesses />
        <BizMenuCollection />
        <BizHowItWorks />
        <BizPilotOffer />
        <BizQualityTrust />
        <BizCoverage />
        <BizFaq />
        <BizEnquiry />
      </main>

      <BusinessFooter />
    </>
  )
}
