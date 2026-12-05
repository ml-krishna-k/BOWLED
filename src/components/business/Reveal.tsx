/**
 * Scroll choreography primitive for the corporate surfaces.
 *
 * Why not GSAP / Framer: everything this page needs is an opacity + translate
 * transition fired once when an element enters the viewport. That is two
 * composited properties and a single IntersectionObserver — roughly 60 lines
 * here versus ~70 KB gzipped of animation runtime on a landing page whose
 * LCP is the conversion lever. If the corporate site later needs timeline
 * scrubbing, pinning or path morphing, swap this one component out.
 *
 * Accessibility + resilience:
 *   - `prefers-reduced-motion` is honoured by the global rule in index.css,
 *     which collapses transition durations. The element still lands in its
 *     final state, so nothing stays invisible.
 *   - If IntersectionObserver is missing, elements render visible immediately
 *     rather than waiting for an observer that will never fire.
 *   - Observation is one-shot: once revealed, the observer disconnects, so
 *     scrolling back up never re-animates and never re-triggers layout.
 */
import {
  useEffect,
  useRef,
  useState,
  type ElementType,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/cn'

interface RevealProps {
  children: ReactNode
  /** Rendered element. Use a semantic tag — this is page content, not chrome. */
  as?: ElementType
  className?: string
  /** Stagger in ms. Applied as transition-delay, so it costs nothing. */
  delay?: number
  /** `slow` adds travel + scale for hero and full-bleed imagery. */
  variant?: 'default' | 'slow'
  /** Fraction of the element that must be visible before it fires. */
  threshold?: number
}

export function Reveal({
  children,
  as: As = 'div',
  className,
  delay = 0,
  variant = 'default',
  threshold = 0.12,
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null)
  // Start hidden only when we know an observer can un-hide it.
  const [shown, setShown] = useState(
    () => typeof IntersectionObserver === 'undefined',
  )

  useEffect(() => {
    if (shown) return
    const el = ref.current
    if (!el) return

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          setShown(true)
          io.disconnect()
        }
      },
      {
        threshold,
        // Fire slightly before the element reaches the fold so the motion is
        // already settling by the time it is properly in view.
        rootMargin: '0px 0px -8% 0px',
      },
    )

    io.observe(el)
    return () => io.disconnect()
  }, [shown, threshold])

  return (
    <As
      ref={ref}
      className={cn(variant === 'slow' ? 'reveal-slow' : 'reveal', shown && 'reveal-in', className)}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </As>
  )
}
