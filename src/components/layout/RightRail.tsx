import React from 'react';
import { MOON_PHASES, MoonPhase } from '@/components/brand/MoonPhase';
import DownloadApp from './DownloadApp';

/** Default right rail: how posts rise (the moon-phase legend) + app card. */
const RightRail = () => (
  <>
    <section className="panel p-5" aria-labelledby="phases-title">
      <h2 id="phases-title" className="mb-1 font-sans text-base font-bold">How posts rise</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Every post starts as a new moon. Votes from the community fill it in.
      </p>
      <ol className="space-y-2.5">
        {MOON_PHASES.map((p) => (
          <li key={p.name} className="flex items-center gap-3 text-sm">
            <MoonPhase fraction={p.fraction} size={22} />
            <span className="font-bold text-foreground">{p.name}</span>
            <span className="ml-auto tabular text-muted-foreground">{p.hint}</span>
          </li>
        ))}
      </ol>
    </section>
    <DownloadApp />
    <p className="px-1 text-xs leading-relaxed text-muted-foreground">
      MoonMovement is a community for founders and builders across India, including the cities the startup press skips.
    </p>
  </>
);

export default RightRail;
