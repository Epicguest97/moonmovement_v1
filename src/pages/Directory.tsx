import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Building2, Map as MapIcon } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import PageHero from '@/components/layout/PageHero';
import CompanyRow from '@/components/register/CompanyRow';
import DataNote from '@/components/register/DataNote';
import { ListSkeleton, Pager, RegisterEmpty, RegisterError } from '@/components/register/RegisterStates';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { registerApi, fmt } from '@/lib/register';
import { cn } from '@/lib/utils';

const Directory = () => {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const industry = params.get('industry') || '';
  const state = params.get('state') || '';
  const page = Math.max(1, parseInt(params.get('page') || '1', 10));
  const [input, setInput] = useState(q);

  const setParam = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(updates)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next, { replace: true });
  };

  // debounce typing into the URL
  useEffect(() => {
    const t = setTimeout(() => {
      if (input.trim() !== q) setParam({ q: input.trim() || null, page: null });
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  const stats = useQuery({ queryKey: ['register', 'stats'], queryFn: registerApi.stats, staleTime: 600_000 });
  const places = useQuery({ queryKey: ['register', 'places', ''], queryFn: () => registerApi.places(), staleTime: 600_000 });
  const list = useQuery({
    queryKey: ['register', 'companies', 'dir', q, industry, state, page],
    queryFn: () => registerApi.companies({ q: q || undefined, industry: industry || undefined, state: state || undefined, page, limit: 30 }),
    placeholderData: keepPreviousData,
  });

  const stateOptions = useMemo(() => {
    const totals = new Map<string, number>();
    for (const p of places.data ?? []) totals.set(p.state, (totals.get(p.state) || 0) + p.count);
    return [...totals.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [places.data]);

  const filtersActive = !!(q || industry || state);
  const selectClass = 'h-8 w-auto min-w-[9rem] max-w-[14rem] gap-2 rounded-full border-sidebar-border bg-background/60 px-3 text-xs';

  return (
    <MainLayout>
      <div className="w-full max-w-full space-y-5 overflow-x-hidden">
        <PageHero
          art="/art/communities.svg"
          eyebrow="Startup directory"
          kana="名簿"
          title="Look up any recognised startup."
          description="Search the Startup India register by name, then narrow it by industry or state."
          loading={stats.isLoading}
          stats={[
            { label: 'companies', value: fmt(stats.data?.total), icon: Building2 },
            { label: 'industries', value: fmt(stats.data?.industries.length) },
          ]}
          search={{ value: input, onChange: setInput, placeholder: 'Search companies by name' }}
        >
          <Button asChild variant="outline" className="w-fit rounded-full bg-background/60">
            <Link to="/map">
              <MapIcon className="h-4 w-4" />
              Browse on the map
            </Link>
          </Button>
        </PageHero>

        <section className="panel overflow-hidden" aria-label="Companies">
          <div className="flex flex-wrap items-center gap-2 border-b border-sidebar-border p-3 sm:px-4">
            <Select value={industry || 'all'} onValueChange={(v) => setParam({ industry: v === 'all' ? null : v, page: null })}>
              <SelectTrigger className={selectClass} aria-label="Industry">
                <SelectValue placeholder="All industries" />
              </SelectTrigger>
              <SelectContent className="max-h-80">
                <SelectItem value="all">All industries</SelectItem>
                {stats.data?.industries.map((i) => (
                  <SelectItem key={i.name} value={i.name}>{i.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={state || 'all'} onValueChange={(v) => setParam({ state: v === 'all' ? null : v, page: null })}>
              <SelectTrigger className={selectClass} aria-label="State">
                <SelectValue placeholder="All states" />
              </SelectTrigger>
              <SelectContent className="max-h-80">
                <SelectItem value="all">All states</SelectItem>
                {stateOptions.map(([name]) => (
                  <SelectItem key={name} value={name}>{name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="ml-auto text-xs text-muted-foreground" aria-live="polite">
              {list.data ? `${fmt(list.data.total)} ${list.data.total === 1 ? 'company' : 'companies'}` : ''}
              {filtersActive && (
                <>
                  {' · '}
                  <button
                    onClick={() => {
                      setInput('');
                      setParams(new URLSearchParams(), { replace: true });
                    }}
                    className="font-bold text-primary hover:underline"
                  >
                    Clear
                  </button>
                </>
              )}
            </span>
          </div>

          {list.isError ? (
            <RegisterError onRetry={() => list.refetch()} />
          ) : list.isLoading ? (
            <ListSkeleton rows={10} />
          ) : stats.data?.total === 0 ? (
            <RegisterEmpty />
          ) : list.data && list.data.items.length === 0 ? (
            <div className="screentone px-6 py-14 text-center">
              <h3 className="mb-1 text-lg">No companies match</h3>
              <p className="text-sm text-muted-foreground">Registered names can differ from brand names. Try part of the name.</p>
            </div>
          ) : (
            <ul className={cn(list.isPlaceholderData && 'opacity-60 transition-opacity')}>
              {list.data?.items.map((c) => <CompanyRow key={c.slug} company={c} />)}
            </ul>
          )}
          {list.data && (
            <Pager
              page={page}
              pages={list.data.pages}
              onPage={(p) => {
                setParam({ page: p > 1 ? String(p) : null });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}
        </section>

        <DataNote asOf={stats.data?.asOf} />
      </div>
    </MainLayout>
  );
};

export default Directory;
