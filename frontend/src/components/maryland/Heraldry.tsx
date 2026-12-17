'use client';

import React, { useId } from 'react';

/**
 * Maryland flag heraldry, drawn from the blazon:
 *  - Calvert (1st & 4th quarters): paly of six Or and sable, a bend counterchanged.
 *  - Crossland (2nd & 3rd quarters): quarterly argent and gules, a cross bottony counterchanged.
 * Each quarter is drawn on a 150 × 100 grid; the full flag is 300 × 200 (2:3).
 */

const Q_W = 150;
const Q_H = 100;
const PALE = Q_W / 6;

const GOLD = 'var(--calvert-gold, #ffc72c)';
const BLACK = 'var(--calvert-black, #0b0b0c)';
const RED = 'var(--crossland-red, #b61825)';
const WHITE = 'var(--crossland-white, #ffffff)';

function Pales({ invert = false }: { invert?: boolean }) {
  return (
    <>
      {Array.from({ length: 6 }, (_, i) => (
        <rect
          key={i}
          x={i * PALE}
          y={0}
          width={PALE}
          height={Q_H}
          fill={(i % 2 === 0) !== invert ? GOLD : BLACK}
        />
      ))}
    </>
  );
}

/** Cross bottony centred in the quarter: a Greek cross whose arms end in three knobs. */
function CrossBottony({ fill }: { fill: string }) {
  const cx = Q_W / 2;
  const cy = Q_H / 2;
  const arm = 9; // half-width of each arm
  const h = 34; // horizontal reach from centre to the knob cluster
  const v = 30; // vertical reach
  const r = 7; // knob radius
  const knobs: [number, number][] = [
    // right
    [cx + h + r, cy], [cx + h, cy - r * 1.35], [cx + h, cy + r * 1.35],
    // left
    [cx - h - r, cy], [cx - h, cy - r * 1.35], [cx - h, cy + r * 1.35],
    // bottom
    [cx, cy + v + r], [cx - r * 1.35, cy + v], [cx + r * 1.35, cy + v],
    // top
    [cx, cy - v - r], [cx - r * 1.35, cy - v], [cx + r * 1.35, cy - v],
  ];
  return (
    <g fill={fill}>
      <rect x={cx - h} y={cy - arm} width={h * 2} height={arm * 2} />
      <rect x={cx - arm} y={cy - v} width={arm * 2} height={v * 2} />
      {knobs.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={r} />
      ))}
    </g>
  );
}

/** Renders <defs> holding both quarters as reusable groups, namespaced by `uid`. */
export function HeraldryDefs({ uid }: { uid: string }) {
  const bend = `${uid}-bend`;
  const tlbr = `${uid}-tlbr`;
  const trbl = `${uid}-trbl`;
  return (
    <defs>
      {/* The bend runs from the top-left (dexter chief) to the bottom-right (sinister base). */}
      <clipPath id={bend}>
        <polygon points={`0,-17 ${Q_W},${Q_H - 17} ${Q_W},${Q_H + 17} 0,17`} />
      </clipPath>
      <clipPath id={tlbr}>
        <rect x={0} y={0} width={Q_W / 2} height={Q_H / 2} />
        <rect x={Q_W / 2} y={Q_H / 2} width={Q_W / 2} height={Q_H / 2} />
      </clipPath>
      <clipPath id={trbl}>
        <rect x={Q_W / 2} y={0} width={Q_W / 2} height={Q_H / 2} />
        <rect x={0} y={Q_H / 2} width={Q_W / 2} height={Q_H / 2} />
      </clipPath>

      <g id={`${uid}-calvert`}>
        <Pales />
        <g clipPath={`url(#${bend})`}>
          <Pales invert />
        </g>
      </g>

      <g id={`${uid}-crossland`}>
        <rect x={0} y={0} width={Q_W} height={Q_H} fill={WHITE} />
        <rect x={Q_W / 2} y={0} width={Q_W / 2} height={Q_H / 2} fill={RED} />
        <rect x={0} y={Q_H / 2} width={Q_W / 2} height={Q_H / 2} fill={RED} />
        <g clipPath={`url(#${tlbr})`}>
          <CrossBottony fill={RED} />
        </g>
        <g clipPath={`url(#${trbl})`}>
          <CrossBottony fill={WHITE} />
        </g>
      </g>
    </defs>
  );
}

function useUid(prefix: string) {
  return `${prefix}-${useId().replace(/:/g, '')}`;
}

type SvgProps = Omit<React.SVGProps<SVGSVGElement>, 'viewBox'>;

/** The full Maryland flag (2:3). Decorative by default. */
export function MarylandFlag({ title, ...props }: SvgProps & { title?: string }) {
  const uid = useUid('mdflag');
  return (
    <svg
      viewBox={`0 0 ${Q_W * 2} ${Q_H * 2}`}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      preserveAspectRatio="xMidYMid slice"
      {...props}
    >
      <HeraldryDefs uid={uid} />
      <use href={`#${uid}-calvert`} x={0} y={0} />
      <use href={`#${uid}-crossland`} x={Q_W} y={0} />
      <use href={`#${uid}-crossland`} x={0} y={Q_H} />
      <use href={`#${uid}-calvert`} x={Q_W} y={Q_H} />
    </svg>
  );
}

/** A single quarter, e.g. as a small badge in the staff sidebar. */
export function FlagQuarter({ quarter = 'calvert', ...props }: SvgProps & { quarter?: 'calvert' | 'crossland' }) {
  const uid = useUid('mdq');
  return (
    <svg viewBox={`0 0 ${Q_W} ${Q_H}`} aria-hidden="true" preserveAspectRatio="xMidYMid slice" {...props}>
      <HeraldryDefs uid={uid} />
      <use href={`#${uid}-${quarter}`} />
    </svg>
  );
}

/**
 * A thin ribbon of alternating Calvert and Crossland quarters, used along the top
 * of the navbar and footer. Quarters keep their true 3:2 shape at any width.
 */
export function FlagBand({ height = 6, className = '' }: { height?: number; className?: string }) {
  const uid = useUid('mdband');
  const scale = height / Q_H;
  return (
    <svg className={`block w-full ${className}`} style={{ height }} aria-hidden="true">
      <HeraldryDefs uid={uid} />
      <pattern
        id={`${uid}-tile`}
        width={Q_W * 2}
        height={Q_H}
        patternUnits="userSpaceOnUse"
        patternTransform={`scale(${scale})`}
      >
        <use href={`#${uid}-calvert`} />
        <use href={`#${uid}-crossland`} x={Q_W} />
      </pattern>
      <rect width="100%" height={height} fill={`url(#${uid}-tile)`} />
    </svg>
  );
}
