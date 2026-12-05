/**
 * Corporate navigation.
 *
 * Distinct from the student Navbar: it sits on forest rather than cream, it
 * carries a "Business" marker next to the logo so a visitor always knows
 * which Bowled they are on, and it keeps the tasting CTA permanently visible
 * — on mobile too, where it collapses to a compact pill rather than hiding
 * behind the menu toggle.
 *
 * It starts transparent over the dark hero and fuses into a solid bar on
 * scroll, so the hero composition is never boxed in by chrome.
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Container } from '@/components/ui/Container'
import { Logo } from '@/components/ui/Logo'
import { BizCta } from './BizCta'
import { BIZ_NAV_LINKS } from '@/data/business'
import { cn } from '@/lib/cn'

export function BusinessNav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the mobile sheet on resize up to desktop, so a rotated phone or a
  // resized window never leaves an orphaned open panel.
  useEffect(() => {
    if (!open) return
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [open])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[background,border-color,box-shadow] duration-500',
        scrolled || open
          ? 'border-b border-ivory-200/10 bg-forest-950/92 shadow-biz backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent',
      )}
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <Container size="xl">
        <nav
          aria-label="Bowled for Business"
          className="flex h-16 items-center justify-between gap-4 sm:h-20"
        >
          {/* Identity — logo plus the segment marker. */}
          <Link
            to="/business"
            className="group flex shrink-0 items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950"
          >
            <Logo size="h-9 w-9 sm:h-10 sm:w-10" alt="Bowled" />
            <span className="flex flex-col leading-none">
              <span className="font-display text-[17px] tracking-tight text-ivory-50 sm:text-lg">
                Bowled
              </span>
              <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-brass-300">
                for Business
              </span>
            </span>
          </Link>

          {/* Desktop links */}
          <ul className="hidden items-center gap-1 lg:flex">
            {BIZ_NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="rounded-full px-4 py-2 text-sm font-medium text-ivory-200/80 transition-colors duration-300 hover:bg-ivory-50/[0.07] hover:text-ivory-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            {/* Return path to the student platform. Deliberately quiet — it is
                a wayfinding affordance, not a competing CTA. */}
            <Link
              to="/"
              className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-[13px] text-ivory-200/55 transition-colors hover:text-ivory-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950 md:inline-flex"
            >
              <span aria-hidden>←</span>
              <span>Student plans</span>
            </Link>

            <BizCta intent="tasting" size="sm" className="hidden sm:inline-flex">
              Book a Tasting
            </BizCta>

            {/* Mobile: compact CTA stays visible; menu toggle sits beside it. */}
            <BizCta intent="tasting" size="sm" className="sm:hidden !px-4 !text-[13px]">
              Tasting
            </BizCta>

            <button
              type="button"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="biz-mobile-menu"
              onClick={() => setOpen((s) => !s)}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ivory-200/20 text-ivory-100 transition-colors hover:bg-ivory-50/10 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950 lg:hidden"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                {open ? (
                  <>
                    <path d="M6 6l12 12" />
                    <path d="M18 6l-12 12" />
                  </>
                ) : (
                  <>
                    <path d="M4 8h16" />
                    <path d="M4 16h16" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </nav>

        {open && (
          <div
            id="biz-mobile-menu"
            className="animate-fade-up pb-5 lg:hidden"
          >
            <div className="hairline-dark mb-3" />
            <ul className="space-y-0.5">
              {BIZ_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-xl px-3 py-3.5 text-[17px] font-medium text-ivory-100 transition-colors active:bg-ivory-50/10"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-3 grid gap-2">
              <BizCta intent="pricing" variant="onDark" size="md" className="w-full">
                Request Corporate Pricing
              </BizCta>
              <Link
                to="/"
                className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full text-[13px] text-ivory-200/60 transition-colors hover:text-ivory-100"
              >
                <span aria-hidden>←</span> Back to student plans
              </Link>
            </div>
          </div>
        )}
      </Container>
    </header>
  )
}
