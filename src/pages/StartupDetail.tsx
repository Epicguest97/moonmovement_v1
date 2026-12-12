import { API_BASE_URL } from '@/config';

import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { ArrowLeft, MessageSquare } from 'lucide-react';
import CompanyMark from '@/components/startup/CompanyMark';
import { Button } from '@/components/ui/button';

interface UnicornCompany {
  id: number;
  name: string;
  sector: string;
  valuation: string;
  valuationNumber: number;
  city: string;
  foundedYear: number;
  logoUrl?: string;
  description: string;
  isUnicorn: boolean;
}

const StartupDetail = () => {
  const { id: startupId } = useParams<{ id: string }>();
  const [startup, setStartup] = useState<UnicornCompany | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStartup = async () => {
      if (!startupId) {
        setError('No startup ID provided');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/startups/${startupId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch startup');
        }
        const startupData = await response.json();
        setStartup(startupData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch startup');
        console.error('Error fetching startup:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStartup();
  }, [startupId]);

  const backLink = (
    <Link
      to="/unicorns-india"
      className="inline-flex items-center gap-1.5 rounded-md px-1 text-sm text-muted-foreground no-underline transition-colors hover:text-foreground"
    >
      <ArrowLeft className="h-4 w-4" />
      Hall of Fame
    </Link>
  );

  if (loading) {
    return (
      <MainLayout>
        <div className="space-y-4" aria-busy="true">
          {backLink}
          <div className="panel space-y-4 p-6 sm:p-8">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 animate-pulse rounded-lg bg-foreground/10" />
              <div className="flex-1 space-y-2">
                <div className="h-7 w-1/3 animate-pulse rounded bg-foreground/10" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-foreground/10" />
              </div>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error || !startup) {
    return (
      <MainLayout>
        <div className="space-y-4">
          {backLink}
          <div className="panel screentone px-6 py-16 text-center">
            <h1 className="mb-2 text-2xl">Company not found</h1>
            <p className="mx-auto mb-6 max-w-sm text-sm text-muted-foreground">
              It may have been removed from the Hall of Fame, or the link is wrong.
            </p>
            <Button asChild>
              <Link to="/unicorns-india">Back to Hall of Fame</Link>
            </Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  const age = new Date().getFullYear() - startup.foundedYear;
  const facts = [
    { label: 'Valuation', value: startup.valuation, strong: true },
    { label: 'Sector', value: startup.sector },
    { label: 'Headquarters', value: startup.city },
    { label: 'Founded', value: `${startup.foundedYear} · ${age} ${age === 1 ? 'year' : 'years'} ago` },
  ];

  return (
    <MainLayout>
      <div className="space-y-4">
        {backLink}

        <article className="panel relative overflow-hidden">
          <div aria-hidden className="screentone absolute inset-x-0 top-0 h-24 border-b border-sidebar-border bg-sidebar-accent/60" />
          <div className="relative px-6 pb-7 pt-12 sm:px-8">
            <div className="mb-5 rounded-xl border-4 border-sidebar bg-sidebar inline-block">
              <CompanyMark name={startup.name} sector={startup.sector} logoUrl={startup.logoUrl} size={72} podium={startup.isUnicorn} />
            </div>
            <div className="mb-2 flex flex-wrap items-center gap-3">
              <h1 className="text-[2rem] leading-tight sm:text-[2.4rem]">{startup.name}</h1>
              <span
                className={
                  startup.isUnicorn
                    ? 'rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground'
                    : 'rounded-full border border-sidebar-border px-2.5 py-0.5 text-xs text-muted-foreground'
                }
              >
                {startup.isUnicorn ? 'Unicorn' : 'Soonicorn'}
              </span>
            </div>
            <p className="max-w-[55ch] text-lg text-foreground/80">{startup.description}</p>
          </div>

          <dl className="grid grid-cols-2 border-t border-sidebar-border md:grid-cols-4">
            {facts.map(({ label, value, strong }, i) => (
              <div
                key={label}
                className={
                  'px-6 py-4 sm:px-8 md:px-6 ' +
                  (i % 2 === 1 ? 'border-l ' : '') +
                  (i >= 2 ? 'border-t md:border-t-0 ' : '') +
                  (i === 2 ? 'md:border-l ' : '') +
                  'border-sidebar-border'
                }
              >
                <dt className="mb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{label}</dt>
                <dd className={strong ? 'font-display text-xl text-primary tabular' : 'font-bold text-foreground'}>{value}</dd>
              </div>
            ))}
          </dl>
        </article>

        <section className="panel flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div>
            <h2 className="font-sans text-base font-bold">Talk about {startup.name}</h2>
            <p className="text-sm text-muted-foreground">
              See what founders are saying, or ask people who've worked there.
            </p>
          </div>
          <Button asChild variant="outline" className="shrink-0 rounded-full">
            <Link to={`/search?q=${encodeURIComponent(startup.name)}`}>
              <MessageSquare className="h-4 w-4" />
              Search discussions
            </Link>
          </Button>
        </section>

        <p className="px-1 text-xs text-muted-foreground">
          Valuations are approximate, from the latest publicly reported round.
        </p>
      </div>
    </MainLayout>
  );
};

export default StartupDetail;
