import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Post scores are shown as a waxing moon: the more votes, the fuller it gets.
 * Thresholds are ordered — they're the legend shown in the right rail.
 */
export const MOON_PHASES = [
  { min: 0, fraction: 0, name: 'New moon', hint: 'Just posted' },
  { min: 1, fraction: 0.22, name: 'Crescent', hint: '1–4 votes' },
  { min: 5, fraction: 0.5, name: 'Half moon', hint: '5–19 votes' },
  { min: 20, fraction: 0.78, name: 'Gibbous', hint: '20–49 votes' },
  { min: 50, fraction: 1, name: 'Full moon', hint: '50 or more' },
] as const;

export const phaseForScore = (score: number) => {
  let phase: (typeof MOON_PHASES)[number] = MOON_PHASES[0];
  for (const p of MOON_PHASES) if (score >= p.min) phase = p;
  return phase;
};

/** SVG path for the lit part of a waxing moon (lit from the right). */
const litPath = (c: number, r: number, f: number) => {
  if (f <= 0) return '';
  const rx = Math.abs(1 - 2 * f) * r;
  const sweep = f > 0.5 ? 1 : 0;
  return `M ${c} ${c - r} A ${r} ${r} 0 0 1 ${c} ${c + r} A ${rx} ${r} 0 0 ${sweep} ${c} ${c - r} Z`;
};

interface MoonPhaseProps {
  fraction: number;
  size?: number;
  className?: string;
  title?: string;
}

export const MoonPhase = ({ fraction, size = 20, className, title }: MoonPhaseProps) => {
  const c = 12;
  const r = 9.5;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={cn('shrink-0', className)}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <circle cx={c} cy={c} r={r} fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth="1.25" />
      {fraction > 0 && <path d={litPath(c, r, fraction)} fill="hsl(var(--primary))" />}
    </svg>
  );
};

export default MoonPhase;
