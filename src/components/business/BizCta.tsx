/**
 * Corporate call-to-action.
 *
 * Every conversion path on the page converges on one enquiry interface, so
 * this component owns that routing in a single place:
 *
 *   - It renders a real `<a href="#enquire">`, so it is keyboard-operable,
 *     middle-clickable and works before hydration completes.
 *   - It writes the chosen intent into the URL (`?intent=tasting#enquire`),
 *     which pre-selects the matching requirement in the enquiry form and
 *     makes every CTA individually shareable and deep-linkable.
 *   - It respects `prefers-reduced-motion` when scrolling: smooth scroll for
 *     everyone else, an instant jump for anyone who has asked for less
 *     motion.
 *
 * No CTA on this page is decorative — each one lands on the enquiry form
 * with the correct context attached.
 */
import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ENQUIRY_ANCHOR, type EnquiryIntent } from '@/data/business'
import { cn } from '@/lib/cn'

type Variant = 'solid' | 'onDark' | 'onLight' | 'quiet'
type Size = 'sm' | 'md' | 'lg'

const variants: Record<Variant, string> = {
  // Saffron is the single accent carried over from the student brand. It is
  // reserved for primary conversion actions and nothing else.
  solid:
    'bg-saffron-500 text-white hover:bg-saffron-600 shadow-biz hover:shadow-biz-glow active:scale-[0.985]',
  onDark:
    'border border-ivory-200/30 text-ivory-100 hover:border-ivory-200/70 hover:bg-ivory-50/10 active:scale-[0.985]',
  onLight:
    'border border-forest-900/20 text-forest-900 hover:border-forest-900/45 hover:bg-forest-900/[0.04] active:scale-[0.985]',
  quiet:
    'text-forest-700 underline decoration-forest-300 decoration-1 underline-offset-[6px] hover:decoration-saffron-500 hover:text-saffron-700',
}

const sizes: Record<Size, string> = {
  sm: 'h-10 px-5 text-sm',
  md: 'h-12 px-6 text-[15px]',
  lg: 'h-14 px-7 text-base sm:h-[3.75rem] sm:px-9',
}

interface BizCtaProps {
  children: ReactNode
  /** Pre-selects a requirement on the enquiry form. */
  intent?: EnquiryIntent
  /** In-page anchor target when this is a navigation CTA, not an enquiry one. */
  to?: string
  variant?: Variant
  size?: Size
  className?: string
  /** Appends a trailing arrow that nudges on hover. */
  arrow?: boolean
}

export function BizCta({
  children,
  intent,
  to,
  variant = 'solid',
  size = 'md',
  className,
  arrow = false,
}: BizCtaProps) {
  const [, setSearchParams] = useSearchParams()
  const target = to ?? `#${ENQUIRY_ANCHOR}`
  const quiet = variant === 'quiet'

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    // Let modified clicks (new tab / new window) behave natively.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()

    if (intent) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          next.set('intent', intent)
          return next
        },
        { replace: true },
      )
    }

    const id = target.replace(/^#/, '')
    const el = document.getElementById(id)
    if (!el) {
      window.location.hash = id
      return
    }

    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })

    // Move focus so keyboard and screen-reader users land where the click
    // sent everyone else. The target carries tabIndex={-1}.
    el.focus?.({ preventScroll: true })
  }

  return (
    <a
      href={target}
      onClick={handleClick}
      className={cn(
        'group inline-flex items-center justify-center gap-2.5 font-medium',
        'transition-[background,border-color,color,box-shadow,transform] duration-300 ease-out',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2',
        variant === 'onDark'
          ? 'focus-visible:ring-offset-forest-950'
          : 'focus-visible:ring-offset-ivory-50',
        !quiet && 'rounded-full',
        !quiet && sizes[size],
        variants[variant],
        className,
      )}
    >
      <span>{children}</span>
      {arrow && (
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="h-4 w-4 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-1"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12h14" />
          <path d="m13 5 7 7-7 7" />
        </svg>
      )}
    </a>
  )
}
