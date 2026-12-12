import React from 'react';
import { cn } from '@/lib/utils';

/** Logo if we have one; otherwise an ink monogram tinted by sector. */
const SECTOR_TINTS = ['46 100% 64%', '9 79% 62%', '28 85% 60%', '150 30% 62%', '195 30% 66%', '40 30% 80%'];
const tintFor = (key: string) => {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return SECTOR_TINTS[h % SECTOR_TINTS.length];
};

const CompanyMark = ({
  size = 44,
  name,
  sector,
  logoUrl,
  podium,
}: {
  name: string;
  sector: string;
  logoUrl?: string;
  podium?: boolean;
  size?: number;
}) => {
  const tint = tintFor(sector);
  const initials = name
    .replace(/[^A-Za-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-lg border font-display',
        podium ? 'border-primary/60' : 'border-sidebar-border',
      )}
      style={{ width: size, height: size, fontSize: size * 0.32, background: `hsl(${tint} / 0.12)`, color: `hsl(${tint})` }}
      aria-hidden
    >
      {logoUrl ? <img src={logoUrl} alt="" className="h-full w-full bg-[#F0EBE1] object-contain p-1.5" /> : initials}
    </span>
  );
};

export default CompanyMark;
