import React from 'react';

/**
 * Maryland state symbols as small, original SVG illustrations.
 * All are decorative (aria-hidden) and draw from design tokens, so they follow
 * light/dark mode. Colors obey DESIGN.md: gold/black/red flag hues, plus the
 * Chesapeake Bay accent for water only.
 */

type IllustrationProps = Omit<React.SVGProps<SVGSVGElement>, 'viewBox'>;

const GOLD = 'var(--md-gold)';
const INK = 'var(--text-primary)';
const RED = 'var(--md-red)';
const BAY = 'var(--bay-500)';
const BAY_LIGHT = 'var(--bay-100)';
const BAY_EDGE = 'var(--bay-300)';
const PAPER = 'var(--surface-card)';

function Svg({ children, ...props }: IllustrationProps & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" {...props}>
      {children}
    </svg>
  );
}

/** Black-eyed Susan (state flower): gold petals around a dark disc. */
export function BlackEyedSusan({ petals = 13, ...props }: IllustrationProps & { petals?: number }) {
  return (
    <Svg {...props}>
      <g transform="translate(32 32)">
        {Array.from({ length: petals }, (_, i) => (
          <ellipse
            key={i}
            cx="0"
            cy="-17"
            rx="5"
            ry="13"
            fill={GOLD}
            stroke="var(--md-gold-hover)"
            strokeWidth="0.75"
            transform={`rotate(${(360 / petals) * i})`}
          />
        ))}
        {/* the dark "black eye": deep brown, as on the real flower */}
        <circle r="9.5" fill="#2a1a0d" />
        <circle cx="-2.5" cy="-2.5" r="2.2" fill="rgba(255,255,255,0.18)" />
      </g>
    </Svg>
  );
}

/** Maryland blue crab (state crustacean), on a Bay-water disc. */
export function BlueCrab(props: IllustrationProps) {
  return (
    <Svg {...props}>
      <circle cx="32" cy="32" r="30" fill={BAY_LIGHT} />
      <path d="M6 44c6-3 10 3 16 0s10-3 16 0 10 3 16 0 4-1 4-1" stroke={BAY_EDGE} strokeWidth="1.5" strokeLinecap="round" />
      <g stroke={BAY} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {/* walking legs */}
        <path d="M20 35l-8 4-3 5M21 38l-6 6-1 5M43 38l6 6 1 5M44 35l8 4 3 5" />
        {/* claws */}
        <path d="M22 29l-7-6-2-7M42 29l7-6 2-7" />
      </g>
      <path d="M11 13c-3 3-2 7 2 7 1-3 3-5 4-6-2-2-4-2-6-1zM53 13c3 3 2 7-2 7-1-3-3-5-4-6 2-2 4-2 6-1z" fill={RED} />
      {/* carapace: wide, pointed at the sides */}
      <path d="M12 31c5-6 13-8 20-8s15 2 20 8c-5 6-12 9-20 9s-15-3-20-9z" fill={BAY} />
      <path d="M20 31c3-3 7-4 12-4s9 1 12 4" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="28" cy="24" r="1.6" fill={INK} />
      <circle cx="36" cy="24" r="1.6" fill={INK} />
    </Svg>
  );
}

/** Baltimore oriole (state bird): black hood, gold-orange body shown in flag gold. */
export function BaltimoreOriole(props: IllustrationProps) {
  return (
    <Svg {...props}>
      <path d="M8 48c10 0 20-2 28-8" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      {/* body */}
      <path d="M18 40c0-10 8-17 18-17 6 0 10 3 12 7l-6 4c-2 7-9 12-17 12-4 0-7-2-7-6z" fill={GOLD} />
      {/* black hood and back */}
      <path d="M36 23c6 0 10 3 12 7l-6 4c-1-5-6-8-12-7-4 1-8 4-10 7 1-7 8-11 16-11z" fill={INK} />
      {/* wing with white bar */}
      <path d="M22 38c6-1 12-4 16-9-1 8-7 13-15 14z" fill={INK} />
      <path d="M26 39c4-1 8-3 10-6" stroke={PAPER} strokeWidth="1.5" strokeLinecap="round" />
      {/* tail */}
      <path d="M19 44l-9 6 3-9z" fill={INK} />
      {/* beak & eye */}
      <path d="M48 30l7 1-7 2z" fill="#6b6b6b" />
      <circle cx="43" cy="28" r="1.4" fill={PAPER} />
    </Svg>
  );
}

/** Skipjack (state boat): raked mast, triangular sail, on the Bay. */
export function Skipjack(props: IllustrationProps) {
  return (
    <Svg {...props}>
      <rect x="2" y="46" width="60" height="16" rx="8" fill={BAY_LIGHT} />
      <path d="M4 50c5-2 9 2 14 0s9-2 14 0 9 2 14 0 9-2 14 0" stroke={BAY_EDGE} strokeWidth="1.5" strokeLinecap="round" />
      {/* hull */}
      <path d="M8 44h46l-6 6H16z" fill={PAPER} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 46h40" stroke={RED} strokeWidth="1.5" />
      {/* raked mast and sail */}
      <path d="M26 44L31 6" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <path d="M30.5 9L28 42h24z" fill={PAPER} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M26 30l-14 12h14" fill={GOLD} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      {/* bowsprit */}
      <path d="M54 44l7-4" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

/** Screwpile lighthouse, Chesapeake style: hexagonal cottage on iron piles. */
export function ScrewpileLighthouse(props: IllustrationProps) {
  return (
    <Svg {...props}>
      <rect x="2" y="50" width="60" height="12" rx="6" fill={BAY_LIGHT} />
      <path d="M4 54c5-2 9 2 14 0s9-2 14 0 9 2 14 0 9-2 14 0" stroke={BAY_EDGE} strokeWidth="1.5" strokeLinecap="round" />
      {/* piles */}
      <path d="M18 52l4-14M46 52l-4-14M32 54V38M24 52l3-14M40 52l-3-14" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      {/* deck & cottage */}
      <rect x="14" y="34" width="36" height="4" rx="1" fill={INK} />
      <path d="M18 34V24h28v10z" fill={PAPER} stroke={INK} strokeWidth="1.8" />
      <rect x="29" y="27" width="6" height="7" fill={INK} />
      <path d="M14 24l18-8 18 8z" fill={RED} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      {/* lantern */}
      <rect x="27" y="8" width="10" height="8" fill={GOLD} stroke={INK} strokeWidth="1.5" />
      <path d="M26 8l6-5 6 5z" fill={INK} />
      <path d="M38 11h10M38 13l8 4M26 11H16M26 13l-8 4" stroke={GOLD} strokeWidth="1.5" strokeLinecap="round" />
    </Svg>
  );
}

/**
 * Stylized outline of Maryland (simplified from state boundary coordinates,
 * Chesapeake Bay cut in). Decorative, not for navigation.
 */
export const MARYLAND_PATH =
  'M1.8 2.9 L288.9 2.8 L290.3 20.0 L295.0 129.0 L346.3 130.0 L343.2 143.0 L336.2 160.0 L331.5 172.0 L299.6 180.0 L278.6 180.0 L283.3 160.0 L273.9 148.0 L258.4 140.0 L252.2 127.0 L262.3 115.0 L254.5 100.0 L264.6 90.0 L254.5 80.0 L258.4 65.0 L270.1 50.0 L268.5 35.0 L266.2 20.0 L252.9 35.0 L237.4 50.0 L231.1 60.0 L235.0 80.0 L228.0 100.0 L237.4 130.0 L243.6 150.0 L243.6 170.0 L229.6 155.0 L206.2 145.0 L190.7 133.0 L179.0 120.0 L190.7 95.0 L185.2 81.0 L175.1 75.0 L159.5 67.0 L151.8 52.0 L136.2 43.0 L128.4 20.0 L101.2 6.0 L89.5 13.0 L81.7 22.0 L58.4 13.0 L42.8 30.0 L31.1 28.0 L15.6 45.0 L1.6 54.0 Z';

export function MarylandOutline({
  fill = 'none',
  stroke = 'currentColor',
  strokeWidth = 2,
  ...props
}: Omit<React.SVGProps<SVGSVGElement>, 'viewBox'>) {
  return (
    <svg viewBox="-4 -4 356 190" aria-hidden="true" {...props}>
      <path d={MARYLAND_PATH} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
    </svg>
  );
}

export type MarylandIllustration = 'crab' | 'oriole' | 'skipjack' | 'lighthouse' | 'susan';

export function MdIllustration({ name, ...props }: IllustrationProps & { name: MarylandIllustration }) {
  switch (name) {
    case 'crab':
      return <BlueCrab {...props} />;
    case 'oriole':
      return <BaltimoreOriole {...props} />;
    case 'skipjack':
      return <Skipjack {...props} />;
    case 'lighthouse':
      return <ScrewpileLighthouse {...props} />;
    default:
      return <BlackEyedSusan {...props} />;
  }
}
