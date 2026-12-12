import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ArrowLeft, Map as MapIcon, MessageSquare, Search, X } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import StartupMap from '@/components/map/StartupMap';
import CompanyRow from '@/components/register/CompanyRow';
import DataNote from '@/components/register/DataNote';
import { ListSkeleton, Pager, RegisterError } from '@/components/register/RegisterStates';
import { Button } from '@/components/ui/button';
import { NotFoundError, registerApi, fmt } from '@/lib/register';
import { cn } from '@/lib/utils';

const CityDetail = () => {
  const { slug = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const industry = params.get('industry') || '';
  const page = Math.max(1, parseInt(params.get('page') || '1', 10));
  const [q, setQ] = useState('');
  const [submittedQ, setSubmittedQ] = useState('');

  const setParam = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(updates)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next, { replace: true });
  };

  const detail = useQuery({ queryKey: ['register', 'place', slug], queryFn: () => registerApi.place(slug), staleTime: 600_000, retry: (n, e) => !(e instanceof NotFoundError) && n < 2 });
  const stats = useQuery({ queryKey: ['register', 'stats'], queryFn: registerApi.stats, staleTime: 600_000 });
  const list = useQuery({
    queryKey: ['register', 'companies', slug, industry, submittedQ, page],
    queryFn: () => registerApi.companies({ place: slug, industry: industry || undefined, q: submittedQ || undefined, page, limit: 24 }),
    placeholderData: keepPreviousData,
  });

  const d = detail.data;
  const mapPlaces = useMemo(
    () => (d ? [{ ...d.place, count: d.count }, ...d.nearby, ...d.cities.filter((c) => !d.nearby.some((n) => n.slug === c.slug))] : []),
    [d],
  );
  const focus = useMemo(() => (d ? { lat: d.place.lat, lng: d.place.lng, zoom: d.place.precision === 'state' ? 6 : 7 } : null), [d]);

  const back = (
    <Link to="/cities" className="inline-flex items-center gap-1.5 px-1 text-sm text-muted-foreground no-underline hover:text-foreground">
      <ArrowLeft className="h-4 w-4" />
      All cities
    </Link>
  );

  if (detail.error instanceof NotFoundError) {
    return (
      <MainLayout sidebarClassName="xl:hidden">
        <div className="space-y-4">
          {back}
          <div className="panel screentone px-6 py-16 text-center">
            <h1 className="mb-2 text-2xl">We don't know that place yet</h1>
            <p className="mx-auto mb-6 max-w-sm text-sm text-muted-foreground">Try the list of cities, or search the directory.</p>
            <Button asChild><Link to="/cities">All cities</Link></Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  const isState = d?.place.precision === 'state';
  const title = d ? (isState ? `${d.place.name}, elsewhere` : d.place.name) : '';

  return (
    <MainLayout sidebarClassName="xl:hidden">
      <div className="space-y-4">
        {back}

        <section className="panel grid overflow-hidden md:grid-cols-[minmax(0,1fr)_16rem]">
          <div className="p-6 sm:p-7">
            {detail.isLoading ? (
              <div className="space-y-3">
                <div className="h-3 w-24 animate-pulse rounded bg-foreground/10" />
                <div className="h-9 w-1/2 animate-pulse rounded bg-foreground/10" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-foreground/10" />
              </div>
            ) : detail.isError ? (
              <RegisterError onRetry={() => detail.refetch()} />
            ) : d ? (
              <>
                <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-primary">
                  {isState ? 'State' : d.place.state}
                </p>
                <h1 className="text-[2rem] leading-tight sm:text-[2.5rem]">{title}</h1>
                <p className="mt-2 max-w-[52ch] text-foreground/75">
                  {isState
                    ? `Startups registered in ${d.place.name} whose city we couldn't pinpoint.`
                    : d.rank
                      ? `The #${d.rank} city in India by registered startups.`
                      : `Registered startups in ${d.place.name}.`}
                </p>
                <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
                  {[
                    ['companies', d.count],
                    ['with a website', d.withWebsite],
                    ['industries', d.industries.length],
                  ].map(([label, value]) => (
                    <div key={label as string}>
                      <dd className="tabular font-display text-2xl text-foreground">{fmt(value as number)}</dd>
                      <dt className="text-xs text-muted-foreground">{label}</dt>
                    </div>
                  ))}
                </dl>
                <div className="mt-6 flex flex-wrap gap-2">
                  <Button asChild variant="outline" size="sm" className="rounded-full">
                    <Link to={`/map?place=${d.place.slug}`}>
                      <MapIcon className="h-4 w-4" />
                      On the map
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="sm" className="rounded-full">
                    <Link to={`/search?q=${encodeURIComponent(d.place.name)}`}>
                      <MessageSquare className="h-4 w-4" />
                      Founders talking about {d.place.name}
                    </Link>
                  </Button>
                </div>
              </>
            ) : null}
          </div>
          <div className="relative hidden h-full min-h-[16rem] border-l border-sidebar-border md:block">
            {d && <StartupMap places={mapPlaces} selected={d.place.slug} focus={focus} interactive={false} />}
          </div>
        </section>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <section className="panel min-w-0 overflow-hidden" aria-labelledby="companies-title">
            <header className="flex flex-col gap-3 border-b border-sidebar-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 id="companies-title" className="text-lg">
                  {industry ? industry : 'Companies'}
                </h2>
                <p className="text-sm text-muted-foreground" aria-live="polite">
                  {list.data ? `${fmt(list.data.total)} ${list.data.total === 1 ? 'company' : 'companies'}` : 'Loading…'}
                  {industry && (
                    <button onClick={() => setParam({ industry: null, page: null })} className="ml-2 inline-flex items-center gap-0.5 font-bold text-primary hover:underline">
                      <X className="h-3 w-3" /> clear filter
                    </button>
                  )}
                </p>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmittedQ(q.trim());
                  setParam({ page: null });
                }}
                className="relative sm:w-56"
              >
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    if (!e.target.value) setSubmittedQ('');
                  }}
                  placeholder="Search by name"
                  aria-label="Search companies by name"
                  className="h-9 w-full rounded-full border border-sidebar-border bg-background/60 pl-9 pr-3 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </form>
            </header>
            {list.isError ? (
              <RegisterError onRetry={() => list.refetch()} />
            ) : list.isLoading ? (
              <ListSkeleton rows={8} />
            ) : list.data && list.data.items.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-muted-foreground">No companies match.</p>
            ) : (
              <ul className={cn(list.isPlaceholderData && 'opacity-60 transition-opacity')}>
                {list.data?.items.map((c) => <CompanyRow key={c.slug} company={c} showPlace={isState} />)}
              </ul>
            )}
            {list.data && <Pager page={page} pages={list.data.pages} onPage={(p) => { setParam({ page: p > 1 ? String(p) : null }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />}
          </section>

          <aside className="space-y-4">
            {d && d.industries.length > 0 && (
              <section className="panel p-4" aria-labelledby="builds-title">
                <h2 id="builds-title" className="mb-3 font-sans text-sm font-bold">What {d.place.name} builds</h2>
                <ul className="space-y-1">
                  {d.industries.map((i) => {
                    const active = industry === i.name;
                    return (
                      <li key={i.name}>
                        <button
                          onClick={() => setParam({ industry: active ? null : i.name, page: null })}
                          aria-pressed={active}
                          className={cn(
                            'relative w-full overflow-hidden rounded-md px-2.5 py-1.5 text-left text-xs transition-colors',
                            active ? 'bg-primary/15 text-foreground' : 'hover:bg-foreground/[0.04]',
                          )}
                        >
                          <span
                            aria-hidden
                            className="absolute inset-y-0 left-0 bg-primary/10"
                            style={{ width: `${(i.count / Math.max(d.count, 1)) * 100}%` }}
                          />
                          <span className="relative flex justify-between gap-2">
                            <span className={cn('truncate', active && 'font-bold')}>{i.name}</span>
                            <span className="tabular shrink-0 text-muted-foreground">{fmt(i.count)}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {d && d.cities.length > 0 && (
              <section className="panel p-4">
                <h2 className="mb-2 font-sans text-sm font-bold">Pinpointed cities in {d.place.name}</h2>
                <ul className="space-y-0.5 text-sm">
                  {d.cities.map((c) => (
                    <li key={c.slug} className="flex justify-between">
                      <Link to={`/cities/${c.slug}`} className="text-foreground no-underline hover:text-primary">{c.name}</Link>
                      <span className="tabular text-muted-foreground">{fmt(c.count)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {d && d.nearby.length > 0 && (
              <section className="panel p-4">
                <h2 className="mb-2 font-sans text-sm font-bold">Nearby</h2>
                <ul className="space-y-1.5 text-sm">
                  {d.nearby.map((c) => (
                    <li key={c.slug} className="flex items-baseline justify-between gap-2">
                      <Link to={`/cities/${c.slug}`} className="truncate text-foreground no-underline hover:text-primary">{c.name}</Link>
                      <span className="tabular shrink-0 text-xs text-muted-foreground">{fmt(c.count)} · {c.km} km</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <DataNote asOf={stats.data?.asOf} compact />
          </aside>
        </div>
      </div>
    </MainLayout>
  );
};

export default CityDetail;
