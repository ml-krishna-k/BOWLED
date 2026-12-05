/**
 * Image contract layer for the corporate surfaces.
 *
 * The repository ships two authentic brand assets (logo + hero spread). The
 * brief forbids fabricated kitchen photography and unrelated stock food, so
 * every other image is a RESERVED SLOT declared in data/business.ts.
 *
 * This component renders:
 *   - the real photograph, when `asset.src` is set; or
 *   - an art-directed composition at the identical aspect ratio when it is
 *     not, so the page is visually complete and the layout never shifts when
 *     the photograph lands.
 *
 * The fallback is a designed graphic, not a grey box: a bowl-from-above motif
 * drawn in brand tones, deterministically varied per slot id so adjacent
 * slots never render the same figure, captioned with the subject so the
 * composition still reads as intentional art direction.
 *
 * Swapping in real photography is a one-line change per slot — set `src` in
 * BIZ_ASSETS and flip `status` to 'authentic'. Nothing here needs touching.
 */
import { cn } from '@/lib/cn'
import type { BizAsset } from '@/data/business'

type Tone = 'dark' | 'light'

interface BizImageProps {
  asset: BizAsset
  /** Which surface the slot sits on — drives the fallback palette. */
  tone?: Tone
  className?: string
  /** Wrapper classes (rounding, ring, shadow). The ratio is applied here. */
  frameClassName?: string
  /** `eager` only for the above-the-fold hero slot. */
  priority?: boolean
  /** Responsive `sizes` hint. Defaults to a sane full-width-on-mobile value. */
  sizes?: string
  /** Optional caption rendered over the bottom edge of the image. */
  caption?: string
}

/** Stable small hash so each slot's fallback figure is distinct but fixed. */
function seedOf(id: string): number {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 9973
  return h
}

export function BizImage({
  asset,
  tone = 'light',
  className,
  frameClassName,
  priority = false,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 40vw',
  caption,
}: BizImageProps) {
  const hasPhoto = !!asset.src

  return (
    <figure
      className={cn('relative overflow-hidden', frameClassName)}
      style={{ aspectRatio: asset.ratio }}
      data-asset-id={asset.id}
      data-asset-status={asset.status}
    >
      {hasPhoto ? (
        <img
          src={asset.src!}
          alt={asset.alt}
          sizes={sizes}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          className={cn('h-full w-full object-cover', className)}
        />
      ) : (
        <FallbackComposition asset={asset} tone={tone} className={className} />
      )}

      {caption && (
        <figcaption
          className={cn(
            'absolute inset-x-0 bottom-0 z-10 px-4 pb-3.5 pt-10 text-[11px] sm:text-xs leading-snug',
            'bg-gradient-to-t from-forest-950/80 via-forest-950/35 to-transparent text-ivory-100',
          )}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  )
}

/* ---------------------------------------------------------------------------
 * The designed fallback.
 *
 * A bowl seen from above: outer rim, inner well, and two or three offset
 * side dishes. Rotation, offsets and ring count derive from the slot id, so
 * the Chettinad bowl and the biryani slot render visibly different figures.
 * ------------------------------------------------------------------------- */
function FallbackComposition({
  asset,
  tone,
  className,
}: {
  asset: BizAsset
  tone: Tone
  className?: string
}) {
  const seed = seedOf(asset.id)
  const rotation = (seed % 24) - 12
  const sides = 2 + (seed % 2)
  const offsetX = 38 + (seed % 9)
  const offsetY = 40 + ((seed >> 2) % 11)
  const rimScale = 0.82 + ((seed % 7) * 0.018)

  const dark = tone === 'dark'

  const palette = dark
    ? {
        ground: 'bg-forest-900',
        grain: 'bg-grain-dark',
        rim: 'rgba(236, 217, 174, 0.22)',
        well: 'rgba(217, 179, 108, 0.16)',
        wellRing: 'rgba(236, 217, 174, 0.30)',
        side: 'rgba(127, 169, 140, 0.26)',
        glow: 'radial-gradient(60% 55% at 50% 38%, rgba(217,179,108,0.16) 0%, rgba(217,179,108,0) 70%)',
        label: 'text-brass-300',
        subject: 'text-ivory-100/90',
      }
    : {
        ground: 'bg-ivory-100',
        grain: 'bg-grain',
        rim: 'rgba(30, 64, 41, 0.16)',
        well: 'rgba(245, 106, 27, 0.10)',
        wellRing: 'rgba(30, 64, 41, 0.22)',
        side: 'rgba(51, 107, 68, 0.18)',
        glow: 'radial-gradient(60% 55% at 50% 38%, rgba(245,106,27,0.10) 0%, rgba(245,106,27,0) 70%)',
        label: 'text-forest-600',
        subject: 'text-forest-800/85',
      }

  return (
    <div
      role="img"
      aria-label={asset.alt}
      className={cn('absolute inset-0 overflow-hidden', palette.ground, className)}
    >
      <div aria-hidden className={cn('absolute inset-0 opacity-70', palette.grain)} />
      <div aria-hidden className="absolute inset-0" style={{ background: palette.glow }} />

      {/* The figure. Deliberately oversized and cropped by the frame so it
          reads as a composition rather than a centred icon. */}
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        style={{ transform: `rotate(${rotation}deg) scale(1.06)` }}
      >
        {/* Side dishes, behind the main bowl. */}
        {Array.from({ length: sides }).map((_, i) => {
          const angle = (seed % 360) + i * (360 / sides)
          const rad = (angle * Math.PI) / 180
          return (
            <circle
              key={i}
              cx={offsetX + Math.cos(rad) * 30}
              cy={offsetY + Math.sin(rad) * 26}
              r={9 + ((seed >> (i + 1)) % 4)}
              fill={palette.side}
            />
          )
        })}

        {/* Plate rim. */}
        <circle
          cx={offsetX}
          cy={offsetY}
          r={34 * rimScale}
          fill="none"
          stroke={palette.rim}
          strokeWidth="0.9"
        />
        <circle
          cx={offsetX}
          cy={offsetY}
          r={27 * rimScale}
          fill="none"
          stroke={palette.rim}
          strokeWidth="0.5"
        />

        {/* Bowl well. */}
        <circle cx={offsetX} cy={offsetY} r={19 * rimScale} fill={palette.well} />
        <circle
          cx={offsetX}
          cy={offsetY}
          r={19 * rimScale}
          fill="none"
          stroke={palette.wellRing}
          strokeWidth="0.8"
        />
      </svg>

      {/* Subject label — keeps the slot honest and legible in review without
          shouting "placeholder" at a visitor. */}
      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
        <p className={cn('text-[10px] font-semibold uppercase tracking-[0.2em]', palette.label)}>
          Bowled kitchen
        </p>
        <p
          className={cn(
            'mt-1 font-display text-[13px] sm:text-[15px] leading-snug tracking-tight line-clamp-2',
            palette.subject,
          )}
        >
          {asset.alt}
        </p>
      </div>
    </div>
  )
}
