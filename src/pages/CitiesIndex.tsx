import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Map as MapIcon, MapPin } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import PageHero from '@/components/layout/PageHero';
import DataNote from '@/components/register/DataNote';
import { ListSkeleton, RegisterEmpty, RegisterError } from '@/components/register/RegisterStates';
import { Button } from '@/components/ui/button';
import { registerApi, fmt } from '@/lib/register';

const CitiesIndex = () => {
  const [query, setQuery] = useState('');
  const stats = useQuery({ queryKey: ['register', 'stats'], queryFn: registerApi.stats, staleTime: 600_000 });
  const places = useQuery({ queryKey: ['register', 'places', ''], queryFn: () => registerApi.places(), staleTime: 600_000 });

  const { cities, states, max } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = (places.data ?? []).filter((p) => !q || p.name.toLowerCase().includes(q) || p.state.toLowerCase().includes(q));
    return {
      cities: all.filter((p) => p.precision === 'city'),
      states: all.filter((p) => p.precision === 'state'),
      max: Math.max(1, ...(places.data ?? []).filter((p) => p.precision === 'city').map((p) => p.count)),
    };
  }, [places.data, query]);

  const empty = stats.data?.total === 0;

  return (
    <MainLayout>
      <div className="w-full max-w-full space-y-5 overflow-x-hidden">
        <PageHero
          art="/art/launch.svg"
          eyebrow="Cities"
          kana="都市"
          title="Where India's startups are registered."
          description="Every city with recognised startups, from the metros to district towns the startup press skips."
          loading={stats.isLoading}
          stats={[
            { label: 'companies', value: fmt(stats.data?.total) },
            { label: 'cities', value: fmt(stats.data?.places), icon: MapPin },
            { label: 'states & UTs', value: fmt(stats.data?.states) },
          ]}
          search={{ value: query, onChange: setQuery, placeholder: 'Find a city or state' }}
        >
          <Button asChild variant="outline" className="w-fit rounded-full bg-background/60">
            <Link to="/map">
              <MapIcon className="h-4 w-4" />
              Open the map
            </Link>
          </Button>
        </PageHero>

        <section className="panel overflow-hidden" aria-labelledby="cities-title">
          <header className="flex items-baseline justify-between border-b border-sidebar-border px-5 py-4">
            <h2 id="cities-title" className="text-lg">Cities</h2>
            {!places.isLoading && <span className="text-xs text-muted-foreground">{fmt(cities.length)} listed</span>}
          </header>
          {places.isError ? (
            <RegisterError onRetry={() => places.refetch()} />
          ) : places.isLoading ? (
            <ListSkeleton rows={8} />
          ) : empty ? (
            <RegisterEmpty />
          ) : cities.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">No city matches "{query}".</p>
          ) : (
            <ol>
              {cities.map((p, i) => (
                <li key={p.slug} className="group relative grid grid-cols-[2rem_1fr_auto] items-center gap-3 border-b border-sidebar-border px-5 py-3 last:border-0 hover:bg-foreground/[0.03] sm:grid-cols-[2.5rem_12rem_1fr_auto]">
                  <span className="tabular font-display text-muted-foreground/70">{query ? '' : i + 1}</span>
                  <div className="min-w-0">
                    <Link to={`/cities/${p.slug}`} className="block truncate font-bold text-foreground no-underline after:absolute after:inset-0 group-hover:text-primary">
                      {p.name}
                    </Link>
                    <span className="text-xs text-muted-foreground">{p.state}</span>
                  </div>
                  <div className="hidden h-1.5 overflow-hidden rounded-full bg-foreground/10 sm:block" aria-hidden>
                    <div className="h-full rounded-full bg-primary/80" style={{ width: `${Math.max(1.5, (p.count / max) * 100)}%` }} />
                  </div>
                  <span className="tabular text-right text-sm">{fmt(p.count)}</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        {states.length > 0 && (
          <section className="panel overflow-hidden" aria-labelledby="states-title">
            <header className="border-b border-sidebar-border px-5 py-4">
              <h2 id="states-title" className="text-lg">Elsewhere, by state</h2>
              <p className="text-sm text-muted-foreground">Companies whose city we couldn't pinpoint, grouped under their state.</p>
            </header>
            <ul className="grid grid-cols-1 sm:grid-cols-2">
              {states.map((p) => (
                <li key={p.slug} className="group relative flex items-center justify-between border-b border-sidebar-border px-5 py-3 hover:bg-foreground/[0.03] sm:odd:border-r">
                  <Link to={`/cities/${p.slug}`} className="font-bold text-foreground no-underline after:absolute after:inset-0 group-hover:text-primary">
                    {p.name}
                  </Link>
                  <span className="tabular text-sm text-muted-foreground">{fmt(p.count)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <DataNote asOf={stats.data?.asOf} />
      </div>
    </MainLayout>
  );
};

export default CitiesIndex;
