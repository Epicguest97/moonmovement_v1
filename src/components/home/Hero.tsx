import React, { useMemo } from 'react';
import { PenLine } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface HeroProps {
  onCompose: () => void;
}

/** Speed lines radiating from the moon, drawn once (deterministic). */
const useSpeedLines = (cx: number, cy: number, count = 46) =>
  useMemo(() => {
    const lines: { x1: number; y1: number; x2: number; y2: number; w: number }[] = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (i % 3) * 0.02;
      const inner = 132 + ((i * 37) % 40);
      const outer = 520 + ((i * 53) % 200);
      lines.push({
        x1: cx + Math.cos(a) * inner,
        y1: cy + Math.sin(a) * inner,
        x2: cx + Math.cos(a) * outer,
        y2: cy + Math.sin(a) * outer,
        w: i % 4 === 0 ? 1.6 : 0.8,
      });
    }
    return lines;
  }, [cx, cy, count]);

const HeroMoon = () => {
  const lines = useSpeedLines(600, 120);
  return (
    <svg
      className="pointer-events-none absolute right-0 top-0 h-full w-full max-sm:-right-16 max-sm:-top-6 max-sm:h-[190px] max-sm:w-[420px]"
      viewBox="0 0 700 260"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden
    >
      <defs>
        <pattern id="tone-lit" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.1" fill="#E0A800" opacity="0.55" />
        </pattern>
        <pattern id="tone-dark" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="0.9" fill="#9C97C4" opacity="0.35" />
        </pattern>
        <radialGradient id="tone-fade" cx="0.75" cy="0.3" r="0.9">
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </radialGradient>
        <mask id="tone-mask">
          <rect width="700" height="260" fill="url(#tone-fade)" />
        </mask>
        <clipPath id="moon-clip">
          <circle cx="600" cy="120" r="82" />
        </clipPath>
      </defs>

      <g stroke="#ECE8FA" opacity="0.07">
        {lines.map((l, i) => (
          <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} strokeWidth={l.w} />
        ))}
      </g>

      <circle cx="600" cy="120" r="96" fill="none" stroke="#FFD447" strokeOpacity="0.14" strokeWidth="1" strokeDasharray="2 6" />

      <g clipPath="url(#moon-clip)">
        <circle cx="600" cy="120" r="82" fill="#FFD447" />
        <rect x="510" y="30" width="180" height="180" fill="url(#tone-lit)" mask="url(#tone-mask)" />
        {/* The shadow of the moon: slides left on load to reveal a waxing crescent */}
        <g className="moon-wax" style={{ ['--wax-to' as string]: '-54px' }}>
          <circle cx="590" cy="120" r="86" fill="#2A2650" />
          <circle cx="590" cy="120" r="86" fill="url(#tone-dark)" />
        </g>
      </g>
      <circle cx="600" cy="120" r="82" fill="none" stroke="#0B0A1A" strokeWidth="2.5" />
    </svg>
  );
};

const Hero = ({ onCompose }: HeroProps) => {
  const { user, isLoggedIn } = useAuth();

  return (
    <section className="panel relative overflow-hidden" aria-labelledby="hero-title">
      <HeroMoon />

      <span
        className="pointer-events-none absolute right-3 top-4 hidden select-none text-[11px] tracking-[0.35em] text-muted-foreground/70 sm:block"
        style={{ writingMode: 'vertical-rl' }}
        aria-hidden
      >
        ムーンムーブメント
      </span>

      <div className="relative px-5 pb-5 pt-36 sm:px-7 sm:pt-9">
        <h1
          id="hero-title"
          className="rise-in max-w-[26rem] text-[1.85rem] leading-[1.12] [text-wrap:balance] sm:text-[2.15rem]"
        >
          Where India's next founders talk shop.
        </h1>
        <p className="rise-in mt-3 max-w-[36ch] sm:max-w-[52%] text-[0.95rem] text-muted-foreground [animation-delay:0.65s]">
          Ask for feedback, share progress and meet people building in your city, not only in Bengaluru.
        </p>

        <button
          onClick={onCompose}
          className="group mt-6 flex w-full max-w-md items-center gap-3 rounded-full border border-sidebar-border bg-background/80 py-2 pl-2 pr-4 text-left backdrop-blur-sm transition-colors hover:border-primary"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary font-display text-sm text-primary-foreground">
            {isLoggedIn && user?.username ? user.username.charAt(0).toUpperCase() : <PenLine className="h-4 w-4" />}
          </span>
          <span className="flex-1 truncate text-sm text-muted-foreground group-hover:text-foreground">
            Share what you're building…
          </span>
          <span className="hidden text-xs font-bold text-primary sm:inline">Post</span>
        </button>
      </div>
    </section>
  );
};

export default Hero;
