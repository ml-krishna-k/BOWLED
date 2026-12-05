/**
 * schema.org JSON-LD builders.
 *
 * Split out of components/seo/Seo.tsx (which has JSX and can't be imported
 * by a plain Node script) so these are importable both by React components
 * and by scripts/prerender.mjs at build time via Node's native TypeScript
 * type-stripping — one source of truth for structured data either way.
 */
export const SITE_ORIGIN = 'https://bowled.store'
export const SITE_NAME = 'Bowled'
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/hero-spread.webp`

/**
 * LocalBusiness / FoodEstablishment — the canonical business identity.
 * Drop on the Home page. Google uses this for the knowledge panel + rich results.
 */
export function localBusinessSchema(): object {
  return {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'FoodEstablishment'],
    '@id': `${SITE_ORIGIN}/#business`,
    name: SITE_NAME,
    alternateName: 'Bowled by Sree Krishna Catering',
    description:
      'Bowled is a daily home-style meal subscription for students, hostels, PGs and working professionals in Chennai. A venture by Sree Krishna Catering, feeding Chennai since 2006.',
    url: SITE_ORIGIN,
    logo: `${SITE_ORIGIN}/logo.webp`,
    image: DEFAULT_OG_IMAGE,
    foundingDate: '2025-05-05',
    parentOrganization: {
      '@type': 'Organization',
      name: 'Sree Krishna Catering Service',
      foundingDate: '2006',
    },
    telephone: '+91-9360113501',
    priceRange: '₹69–₹89 per meal',
    servesCuisine: ['South Indian', 'Tamil', 'Home-style Indian'],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Chennai',
      addressRegion: 'Tamil Nadu',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 13.0827,
      longitude: 80.2707,
    },
    areaServed: [
      { '@type': 'City', name: 'Chennai' },
      { '@type': 'Place', name: 'Adyar' },
      { '@type': 'Place', name: 'Velachery' },
      { '@type': 'Place', name: 'T. Nagar' },
      { '@type': 'Place', name: 'OMR (Thoraipakkam)' },
      { '@type': 'Place', name: 'Anna Nagar' },
      { '@type': 'Place', name: 'Tambaram' },
    ],
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '07:00',
        closes: '21:00',
      },
    ],
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      reviewCount: '300',
      bestRating: '5',
      worstRating: '1',
    },
    sameAs: [
      'https://www.instagram.com/bowled.chennai',
      'https://twitter.com/bowled_chennai',
    ],
  }
}

/**
 * Restaurant subtype — emphasise food service offering on landing pages.
 * Includes menu link so Google can pull "Has Menu" rich result.
 */
export function restaurantSchema(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': `${SITE_ORIGIN}/#restaurant`,
    name: SITE_NAME,
    servesCuisine: ['South Indian', 'Tamil', 'Home-style Indian'],
    acceptsReservations: false,
    hasMenu: `${SITE_ORIGIN}/#menu`,
    priceRange: '₹69–₹89',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Chennai',
      addressRegion: 'Tamil Nadu',
      addressCountry: 'IN',
    },
    image: DEFAULT_OG_IMAGE,
    url: SITE_ORIGIN,
  }
}

export interface FaqItem {
  q: string
  a: string
}

/** Per-page FAQ schema — fuels Google's "People also ask" + featured snippets. */
export function faqPageSchema(items: FaqItem[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: it.a,
      },
    })),
  }
}

/** Per-page breadcrumb schema — helps Google show breadcrumb in SERP. */
export function breadcrumbSchema(trail: Array<{ name: string; path: string }>): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.name,
      item: `${SITE_ORIGIN}${t.path}`,
    })),
  }
}
