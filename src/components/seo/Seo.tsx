/**
 * Per-page SEO metadata.
 *
 * React 19 hoists `<title>`, `<meta>`, `<link>`, `<script type=application/ld+json>`
 * placed anywhere in a render tree directly into `<head>` — no helmet library
 * needed. This component is a thin convenience wrapper that ensures every
 * crawlable page emits a consistent set of tags.
 *
 * For server-side rendering / crawler-without-JS, the defaults in index.html
 * still apply — this just overrides them on the client.
 *
 * Reference: https://react.dev/reference/react-dom/components/title
 */
import type { ReactNode } from 'react'
import {
  SITE_ORIGIN,
  SITE_NAME,
  DEFAULT_OG_IMAGE,
  localBusinessSchema,
  restaurantSchema,
  faqPageSchema,
  breadcrumbSchema,
  type FaqItem,
} from '@/lib/schema-builders'

// Re-exported so existing imports from '@/components/seo/Seo' keep working —
// the builders themselves now live in lib/schema-builders.ts (no JSX),
// which scripts/prerender.mjs also imports directly at build time.
export {
  SITE_ORIGIN,
  SITE_NAME,
  DEFAULT_OG_IMAGE,
  localBusinessSchema,
  restaurantSchema,
  faqPageSchema,
  breadcrumbSchema,
}
export type { FaqItem }

interface SeoProps {
  /** Browser tab + Google SERP title. Keep <= 60 chars. */
  title: string
  /** SERP meta description. Keep 140–160 chars for ideal display. */
  description: string
  /** Path-only (e.g. "/hostel-food-chennai") — full URL is built from SITE_ORIGIN. */
  path: string
  /** Comma-separated keywords. Soft signal nowadays but cheap to include. */
  keywords?: string
  /** OG image override; defaults to the hero spread. */
  ogImage?: string
  /** "article" for content pages, "website" for hubs. Default: website. */
  ogType?: 'website' | 'article'
  /** Structured data (one or many). Rendered as JSON-LD. */
  schema?: object | object[]
  /** Set `noindex` for behind-auth or duplicate pages. */
  noindex?: boolean
  /** Extra head tags via children if needed. */
  children?: ReactNode
}

export function Seo({
  title,
  description,
  path,
  keywords,
  ogImage = DEFAULT_OG_IMAGE,
  ogType = 'website',
  schema,
  noindex,
  children,
}: SeoProps) {
  const canonical = `${SITE_ORIGIN}${path}`
  const schemas = Array.isArray(schema) ? schema : schema ? [schema] : []

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      <link rel="canonical" href={canonical} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}

      {/* Open Graph */}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_IN" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {/* Geo signals — keep specific to Chennai operations */}
      <meta name="geo.region" content="IN-TN" />
      <meta name="geo.placename" content="Chennai" />
      <meta name="geo.position" content="13.0827;80.2707" />
      <meta name="ICBM" content="13.0827, 80.2707" />

      {/* Structured data */}
      {schemas.map((s, i) => (
        <script
          key={i}
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }}
        />
      ))}

      {children}
    </>
  )
}
