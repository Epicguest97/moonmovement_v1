import React from 'react';
import Logo from '@/components/brand/Logo';
import { MOON_PHASES, MoonPhase } from '@/components/brand/MoonPhase';

/** Brand side of the auth screen: one quiet statement and the moon cycle. */
const AuthAside = () => (
  <div className="relative hidden min-h-screen flex-col justify-between overflow-hidden border-r border-sidebar-border bg-sidebar p-10 md:flex md:w-1/2 lg:w-3/5 lg:p-14">
    <img
      src="/art/launch.svg"
      alt=""
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      style={{ objectPosition: '75% center' }}
    />
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 bg-gradient-to-r from-sidebar via-sidebar/70 to-sidebar/10"
    />
    <Logo className="relative" />

    <div className="relative max-w-lg">
      <h1 className="text-[2.6rem] leading-[1.08] lg:text-[3.2rem]">
        Every founder starts at new moon.
      </h1>
      <p className="mt-5 max-w-md text-muted-foreground">
        Post what you're building, get honest feedback from people a few steps ahead, and find builders in your own city.
      </p>
    </div>

    <ol className="relative flex items-end gap-5" aria-label="Moon phases, from new to full">
      {MOON_PHASES.map((p, i) => (
        <li key={p.name} className="flex flex-col items-center gap-2">
          <MoonPhase fraction={p.fraction} size={28 + i * 6} title={p.name} />
        </li>
      ))}
    </ol>

    <span
      className="pointer-events-none absolute right-6 top-10 select-none text-xs tracking-[0.4em] text-muted-foreground/60"
      style={{ writingMode: 'vertical-rl' }}
      aria-hidden
    >
      ムーンムーブメント
    </span>
  </div>
);

export default AuthAside;
