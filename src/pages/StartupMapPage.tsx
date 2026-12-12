import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Building2, MapPin, X } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import StartupMap from '@/components/map/StartupMap';
import CompanyRow from '@/components/register/CompanyRow';
import DataNote from '@/components/register/DataNote';
import { ListSkeleton, RegisterEmpty, RegisterError } from '@/components/register/RegisterStates';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { registerApi, fmt, NameCount } from '@/lib/register';

const IndustryBars = ({ items, total }: { items: NameCount[]; total: number }) => (
  <ul className="space-y-2">
    {items.map((i) => (
      <li key={i.name} className="text-xs">
        <div className="mb-1 flex justify-between gap-2">
          <span className="truncate text-foreground/85">{i.name}</span>
          <span className="tabular shrink-0 text-muted-foreground">{fmt(i.count)}</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-foreground/10">
          <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(2, (i.count / Math.max(total, 1)) * 100)}%` }} />
        </div>
      </li>
    ))}
  </ul>
);

const StartupMapPage = () => {
  const [params, setParams] = useSearchParams();
  const selected = params.get('place');
  const industry = params.get('industry') || '';

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const stats = useQuery({ queryKey: ['register', 'stats'], queryFn: registerApi.stats, staleTime: 600_000 });
  const places = useQuery({
    queryKey: ['register', 'places', industry],
    queryFn: () => registerApi.places(industry || undefined),
    staleTime: 600_000,
  });
  const detail = useQuery({
    queryKey: ['register', 'place', selected],
    queryFn: () => registerApi.place(selected!),
    enabled: !!selected,
    staleTime: 600_000,
  });
  const list = useQuery({
    queryKey: ['register', 'companies', selected, industry],
    queryFn: () => registerApi.companies({ place: selected!, industry: industry || undefined, limit: 8 }),
    enabled: !!selected,
  });

  const placeList = places.data ?? [];
  const selectedPlace = placeList.find((p) => p.slug === selected) || null;
  const focus = useMemo(
    () => (selectedPlace ? { lat: selectedPlace.lat, lng: selectedPlace.lng, zoom: selectedPlace.precision === 'state' ? 5.5 : 6.5 } : null),
    [selectedPlace],
  );
  const topCities = placeList.filter((p) => p.precision === 'city').slice(0, 12);
  const isEmpty = stats.data && stats.data.total === 0;
  const pinpointed = stats.data?.precision.city ?? 0;

  return (
    <MainLayout mainContentClassName="max-w-none" sidebarClassName="xl:hidden">
      <div className="space-y-4 px-3 md:px-0">
        <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-primary">Startup map</p>
            <h1 className="text-[1.9rem] leading-tight sm:text-[2.3rem]">Every recognised startup in India, by city.</h1>
            <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
              {[
                ['companies', stats.data?.total],
                ['cities pinpointed', stats.data?.places],
                ['states & UTs', stats.data?.states],
              ].map(([label, value]) => (
                <div key={label as string} className="flex items-baseline gap-1.5">
                  <dd className="tabular font-display text-lg text-foreground">
                    {stats.isLoading ? '…' : fmt(value as number)}
                  </dd>
                  <dt>{label}</dt>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex items-center gap-2">
            <Select value={industry || 'all'} onValueChange={(v) => setParam('industry', v === 'all' ? null : v)}>
              <SelectTrigger className="h-9 w-[15rem] rounded-full border-sidebar-border bg-background/60 text-sm" aria-label="Industry">
                <SelectValue placeholder="All industries" />
              </SelectTrigger>
              <SelectContent className="max-h-80">
                <SelectItem value="all">All industries</SelectItem>
                {stats.data?.industries.map((i) => (
                  <SelectItem key={i.name} value={i.name}>
                    {i.name} <span className="text-muted-foreground">({fmt(i.count)})</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </header>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <section className="panel relative h-[62vh] min-h-[420px] overflow-hidden lg:h-[calc(100vh-15rem)]">
            {places.isError || stats.isError ? (
              <RegisterError onRetry={() => { places.refetch(); stats.refetch(); }} />
            ) : isEmpty ? (
              <RegisterEmpty />
            ) : (
              <>
                <StartupMap places={placeList} selected={selected} onSelect={(slug) => setParam('place', slug)} focus={focus} />
                <div className="pointer-events-none absolute bottom-3 left-3 z-[400] flex flex-col gap-1 rounded-md border border-sidebar-border bg-background/85 px-3 py-2 text-[11px] text-muted-foreground backdrop-blur-sm">
                  <span className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full border border-primary bg-primary/30" /> City, sized by companies
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full border border-dashed border-primary/70" /> City not pinpointed (shown at state)
                  </span>
                </div>
              </>
            )}
          </section>

          <aside className="panel flex max-h-[calc(100vh-15rem)] min-h-[420px] flex-col overflow-hidden">
            {selected ? (
              <>
                <div className="flex items-start justify-between gap-3 border-b border-sidebar-border p-4">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      {detail.data?.place.precision === 'state' ? 'State (city not pinpointed)' : detail.data?.place.state ?? '…'}
                    </p>
                    <h2 className="truncate text-xl">{detail.data?.place.name ?? selectedPlace?.name ?? '…'}</h2>
                    <p className="text-sm text-muted-foreground">
                      <span className="tabular font-bold text-foreground">{fmt(selectedPlace?.count ?? detail.data?.count)}</span>{' '}
                      {industry ? `${industry} companies` : 'companies'}
                      {detail.data?.rank ? ` · #${detail.data.rank} city` : ''}
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => setParam('place', null)} aria-label="Close">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto">
                  {!industry && detail.data && detail.data.industries.length > 0 && (
                    <div className="border-b border-sidebar-border p-4">
                      <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">What it builds</h3>
                      <IndustryBars items={detail.data.industries.slice(0, 5)} total={detail.data.count} />
                    </div>
                  )}
                  {list.isLoading ? (
                    <ListSkeleton rows={5} />
                  ) : (
                    <ul>
                      {list.data?.items.map((c) => <CompanyRow key={c.slug} company={c} showPlace={false} dense />)}
                    </ul>
                  )}
                </div>
                <div className="border-t border-sidebar-border p-3">
                  <Button asChild className="w-full rounded-full">
                    <Link to={`/cities/${selected}`}>
                      See all of {detail.data?.place.name ?? selectedPlace?.name ?? 'this place'}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="border-b border-sidebar-border p-4">
                  <h2 className="font-sans text-base font-bold">Top cities{industry ? ` for ${industry}` : ''}</h2>
                  <p className="text-xs text-muted-foreground">Pick one, or click a bubble on the map.</p>
                </div>
                <ol className="min-h-0 flex-1 overflow-y-auto">
                  {places.isLoading
                    ? Array.from({ length: 8 }).map((_, i) => (
                        <li key={i} className="mx-4 my-3 h-4 animate-pulse rounded bg-foreground/10" />
                      ))
                    : topCities.map((p, i) => (
                        <li key={p.slug}>
                          <button
                            onClick={() => setParam('place', p.slug)}
                            className="flex w-full items-center gap-3 border-b border-sidebar-border px-4 py-2.5 text-left text-sm transition-colors last:border-0 hover:bg-foreground/[0.03]"
                          >
                            <span className="tabular w-5 font-display text-muted-foreground">{i + 1}</span>
                            <span className="flex-1 truncate">
                              <span className="font-bold">{p.name}</span>{' '}
                              <span className="text-xs text-muted-foreground">{p.state}</span>
                            </span>
                            <span className="tabular text-muted-foreground">{fmt(p.count)}</span>
                          </button>
                        </li>
                      ))}
                </ol>
                <div className="flex gap-2 border-t border-sidebar-border p-3">
                  <Button asChild variant="outline" className="flex-1 rounded-full">
                    <Link to="/cities">
                      <MapPin className="h-4 w-4" />
                      All cities
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="flex-1 rounded-full">
                    <Link to="/startups">
                      <Building2 className="h-4 w-4" />
                      Directory
                    </Link>
                  </Button>
                </div>
              </>
            )}
          </aside>
        </div>

        <DataNote asOf={stats.data?.asOf} />
        {pinpointed > 0 && stats.data && (
          <p className="px-1 text-xs text-muted-foreground">
            {fmt(pinpointed)} of {fmt(stats.data.total)} companies are placed at their city; the rest at their state.
          </p>
        )}
      </div>
    </MainLayout>
  );
};

export default StartupMapPage;
