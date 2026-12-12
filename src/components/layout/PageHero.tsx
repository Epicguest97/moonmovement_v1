import React from 'react';
import { Search } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface HeroStat {
  label: string;
  value: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
}

interface PageHeroProps {
  /** Illustration from /public/art */
  art: string;
  /** CSS object-position for the art; keep the moon clear of the title */
  artPosition?: string;
  /** Small label above the title, e.g. "Directory" */
  eyebrow?: string;
  /** Japanese tag shown vertically on the right edge */
  kana?: string;
  title: string;
  description?: string;
  stats?: HeroStat[];
  search?: {
    value?: string;
    onChange?: (value: string) => void;
    placeholder: string;
  };
  /** Render stat values as shimmering placeholders */
  loading?: boolean;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Shared header for directory pages (Communities, News, Events, Hall of Fame):
 * an illustrated night-sky panel with title, live counts and an optional search.
 */
const PageHero = ({
  art,
  artPosition = 'right center',
  eyebrow,
  kana,
  title,
  description,
  stats,
  search,
  loading,
  children,
  className,
}: PageHeroProps) => (
  <section className={cn('panel relative isolate overflow-hidden', className)} aria-label={title}>
    <img
      src={art}
      alt=""
      aria-hidden
      className="absolute inset-x-0 top-0 -z-10 h-44 w-full object-cover sm:inset-0 sm:h-full"
      style={{ objectPosition: artPosition }}
      decoding="async"
    />
    {/* Legibility. Mobile: the art is a top band that fades into the panel.
        Wider: ink wash from the left and the bottom, art fills the panel. */}
    <div
      aria-hidden
      className="absolute inset-x-0 top-0 -z-10 h-44 bg-gradient-to-b from-transparent via-sidebar/20 to-sidebar sm:hidden"
    />
    <div
      aria-hidden
      className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-sidebar via-sidebar/60 to-transparent sm:block"
    />
    <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 hidden h-1/2 bg-gradient-to-t from-sidebar/90 to-transparent sm:block" />

    {kana && (
      <span
        aria-hidden
        className="pointer-events-none absolute right-3 top-4 hidden select-none text-[11px] tracking-[0.35em] text-foreground/50 sm:block"
        style={{ writingMode: 'vertical-rl' }}
      >
        {kana}
      </span>
    )}

    <div className="flex flex-col justify-end gap-5 p-5 pt-36 sm:min-h-[19rem] sm:p-7">
      <div className="max-w-[30rem]">
        {eyebrow && (
          <p className="rise-in mb-2 text-[11px] font-bold uppercase tracking-[0.22em] text-primary">{eyebrow}</p>
        )}
        <h1 className="rise-in text-[1.9rem] leading-[1.1] [text-wrap:balance] sm:text-[2.3rem]">{title}</h1>
        {description && (
          <p className="rise-in mt-2.5 max-w-[42ch] text-[0.95rem] text-foreground/75 [animation-delay:0.15s]">
            {description}
          </p>
        )}
      </div>

      {stats && stats.length > 0 && (
        <dl className="flex flex-wrap gap-2">
          {stats.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="flex items-baseline gap-2 rounded-full border border-sidebar-border/80 bg-background/70 px-3.5 py-1.5 backdrop-blur-sm"
            >
              <dd className="tabular font-display text-base leading-none text-primary">
                {loading ? <span className="inline-block h-3.5 w-6 animate-pulse rounded bg-foreground/15 align-middle" /> : value}
              </dd>
              <dt className="flex items-center gap-1 text-xs text-muted-foreground">
                {Icon && <Icon className="h-3 w-3" />}
                {label}
              </dt>
            </div>
          ))}
        </dl>
      )}

      {search && (
        <label className="relative block">
          <span className="sr-only">{search.placeholder}</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search.value}
            onChange={(e) => search.onChange?.(e.target.value)}
            placeholder={search.placeholder}
            className="h-11 w-full rounded-full border border-sidebar-border bg-background/80 pl-11 pr-4 text-sm text-foreground placeholder:text-muted-foreground backdrop-blur-sm transition-colors hover:border-foreground/30 focus:border-primary focus:outline-none"
          />
        </label>
      )}

      {children}
    </div>
  </section>
);

export default PageHero;
