import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { MoonPhase } from './MoonPhase';

const Logo = ({ className }: { className?: string }) => (
  <Link
    to="/"
    className={cn('group flex items-center gap-2 rounded-md text-foreground no-underline', className)}
    aria-label="MoonMovement home"
  >
    <MoonPhase fraction={0.3} size={26} className="transition-transform duration-300 group-hover:-rotate-12" />
    <span className="font-display text-[1.15rem] leading-none tracking-[-0.01em]">
      moonmovement
    </span>
  </Link>
);

export default Logo;
