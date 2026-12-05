/**
 * Section chrome for the corporate landing page.
 *
 * Carries the 01–10 chapter spine that threads the page, plus the shared
 * heading rhythm (chapter numeral → eyebrow → oversized display heading →
 * standfirst). Both tones are handled here so individual sections never
 * re-derive forest-on-ivory vs ivory-on-forest colour decisions.
 */
import type { ReactNode } from 'react'
import { Container } from '@/components/ui/Container'
import { Reveal } from './Reveal'
import { cn } from '@/lib/cn'

type Tone = 'light' | 'dark'

interface BizSectionProps {
  id: string
  /** Two-digit chapter number for the spine. */
  chapter: string
  tone?: Tone
  children: ReactNode
  className?: string
  spacing?: 'md' | 'lg'
  /** Container width. `xl` is the default editorial measure. */
  size?: 'lg' | 'xl'
}

const spacingMap = {
  md: 'py-16 sm:py-24 lg:py-32',
  lg: 'py-20 sm:py-28 lg:py-40',
}

export function BizSection({
  id,
  chapter,
  tone = 'light',
  children,
  className,
  spacing = 'md',
  size = 'xl',
}: BizSectionProps) {
  const dark = tone === 'dark'
  return (
    <section
      id={id}
      // scroll-mt clears the fixed corporate nav when an anchor is targeted.
      className={cn(
        'relative scroll-mt-24 sm:scroll-mt-28',
        spacingMap[spacing],
        dark ? 'bg-forest-950 text-ivory-100' : 'bg-ivory-50 text-forest-900',
        className,
      )}
    >
      <div
        aria-hidden
        className={cn('pointer-events-none absolute inset-0 opacity-60', dark ? 'bg-grain-dark' : 'bg-grain')}
      />
      <Container size={size} className="relative">
        {/* Chapter marker — the spine. Sits inline on mobile, floats into the
            left gutter from xl where there is room for it. */}
        <div
          aria-hidden
          className={cn(
            'mb-6 flex items-center gap-3 sm:mb-8',
            'xl:absolute xl:-left-2 xl:top-0 xl:mb-0 xl:flex-col xl:items-start xl:gap-2',
          )}
        >
          <span
            className={cn(
              'text-chapter-biz text-sm tabular-nums',
              dark ? 'text-brass-300' : 'text-forest-500',
            )}
          >
            {chapter}
          </span>
          <span
            className={cn(
              'h-px w-10 xl:h-16 xl:w-px',
              dark ? 'bg-brass-300/35' : 'bg-forest-500/30',
            )}
          />
        </div>
        {children}
      </Container>
    </section>
  )
}

/* ------------------------------------------------------------------------- */

interface BizHeadingProps {
  eyebrow: string
  title: ReactNode
  standfirst?: ReactNode
  tone?: Tone
  align?: 'left' | 'center'
  className?: string
  /** `hero` is reserved for the two or three biggest moments on the page. */
  size?: 'md' | 'lg'
}

export function BizHeading({
  eyebrow,
  title,
  standfirst,
  tone = 'light',
  align = 'left',
  className,
  size = 'md',
}: BizHeadingProps) {
  const dark = tone === 'dark'
  return (
    <div
      className={cn(
        align === 'center' && 'mx-auto text-center',
        align === 'center' ? 'max-w-3xl' : 'max-w-4xl',
        className,
      )}
    >
      <Reveal>
        <p className={cn('text-eyebrow-biz', !dark && 'text-forest-500')}>{eyebrow}</p>
      </Reveal>
      <Reveal as="h2" delay={80}>
        <span
          className={cn(
            'mt-4 block text-display',
            size === 'lg'
              ? 'text-[2.5rem] leading-[1.03] sm:text-[3.25rem] lg:text-[4.25rem] xl:text-[4.75rem]'
              : 'text-[2.125rem] leading-[1.07] sm:text-[2.75rem] lg:text-[3.5rem]',
            dark ? 'text-ivory-50' : 'text-forest-900',
          )}
        >
          {title}
        </span>
      </Reveal>
      {standfirst && (
        <Reveal delay={160}>
          <p
            className={cn(
              'mt-5 max-w-2xl text-[15px] leading-relaxed sm:text-base lg:text-lg',
              align === 'center' && 'mx-auto',
              dark ? 'text-ivory-200/75' : 'text-forest-800/70',
            )}
          >
            {standfirst}
          </p>
        </Reveal>
      )}
    </div>
  )
}
