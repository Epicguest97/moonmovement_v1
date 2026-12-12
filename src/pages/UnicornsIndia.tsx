import { API_BASE_URL } from '@/config';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import PageHero from '@/components/layout/PageHero';
import { cn } from '@/lib/utils';
import CompanyMark from '@/components/startup/CompanyMark';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Building2, MapPin, Crown } from 'lucide-react';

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

const UnicornsIndia = () => {
  const [filterType, setFilterType] = useState<'all' | 'unicorns' | 'sunicorns'>('all');
  const [sectorFilter, setSectorFilter] = useState<string>('all');
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'valuation' | 'founded' | 'name'>('valuation');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [startups, setStartups] = useState<UnicornCompany[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStartups = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/startups`);
        if (!response.ok) {
          throw new Error('Failed to fetch startups');
        }
        const startupsData = await response.json();
        setStartups(startupsData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch startups');
        console.error('Error fetching startups:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStartups();
  }, []);

  const filteredCompanies = startups
    .filter(company => {
      if (filterType === 'unicorns') return company.isUnicorn;
      if (filterType === 'sunicorns') return !company.isUnicorn;
      return true;
    })
    .filter(company => sectorFilter === 'all' || company.sector === sectorFilter)
    .filter(company => cityFilter === 'all' || company.city === cityFilter)
    .filter(company => {
      if (yearFilter === 'all') return true;
      const year = parseInt(yearFilter);
      return company.foundedYear >= year;
    })
    .filter(company => {
      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase();
      return company.name.toLowerCase().includes(query) ||
             company.sector.toLowerCase().includes(query) ||
             company.city.toLowerCase().includes(query) ||
             company.description.toLowerCase().includes(query);
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'valuation':
          return b.valuationNumber - a.valuationNumber;
        case 'founded':
          return b.foundedYear - a.foundedYear;
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return b.valuationNumber - a.valuationNumber;
      }
    });

  const sectors = Array.from(new Set(startups.map((s) => s.sector))).sort();
  const cities = Array.from(new Set(startups.map((s) => s.city)));

  // Rank is always by valuation across the whole list, whatever the current sort/filter
  const rankById = new Map(
    [...startups].sort((a, b) => b.valuationNumber - a.valuationNumber).map((c, i) => [c.id, i + 1]),
  );

  const resetFilters = () => {
    setFilterType('all');
    setSectorFilter('all');
    setCityFilter('all');
    setYearFilter('all');
    setSearchQuery('');
  };

  const filtersActive =
    filterType !== 'all' || sectorFilter !== 'all' || cityFilter !== 'all' || searchQuery.trim() !== '';

  const segments = [
    { key: 'all' as const, label: 'All' },
    { key: 'unicorns' as const, label: 'Unicorns' },
    { key: 'sunicorns' as const, label: 'Soonicorns' },
  ];

  const selectClass = 'h-8 w-auto min-w-[7.5rem] gap-2 rounded-full border-sidebar-border bg-background/60 px-3 text-xs';

  return (
    <MainLayout>
      <div className="w-full max-w-full space-y-5 overflow-x-hidden">
        <PageHero
          art="/art/hall-of-fame.svg"
          eyebrow="Hall of Fame"
          kana="殿堂"
          title="India's most valuable startups."
          description="Ranked by last reported valuation. Valuations are approximate and move with every round."
          loading={loading}
          stats={[
            { label: 'companies', value: startups.length, icon: Building2 },
            { label: 'unicorns', value: startups.filter((s) => s.isUnicorn).length, icon: Crown },
            { label: 'cities', value: cities.length, icon: MapPin },
          ]}
          search={{ value: searchQuery, onChange: setSearchQuery, placeholder: 'Search companies, sectors, cities' }}
        />

        <section className="panel overflow-hidden" aria-label="Leaderboard">
          <div className="flex flex-wrap items-center gap-3 border-b border-sidebar-border p-3 sm:px-4">
            <div className="flex rounded-full border border-sidebar-border bg-background/60 p-0.5" role="radiogroup" aria-label="Company type">
              {segments.map(({ key, label }) => (
                <button
                  key={key}
                  role="radio"
                  aria-checked={filterType === key}
                  onClick={() => setFilterType(key)}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs transition-colors',
                    filterType === key ? 'bg-primary font-bold text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 sm:ml-auto">
              <Select value={sectorFilter} onValueChange={setSectorFilter}>
                <SelectTrigger className={selectClass} aria-label="Sector">
                  <SelectValue placeholder="Sector" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All sectors</SelectItem>
                  {sectors.map((sector) => (
                    <SelectItem key={sector} value={sector}>{sector}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={cityFilter} onValueChange={setCityFilter}>
                <SelectTrigger className={selectClass} aria-label="City">
                  <SelectValue placeholder="City" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All cities</SelectItem>
                  {cities.map((city) => (
                    <SelectItem key={city} value={city}>{city}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
                <SelectTrigger className={selectClass} aria-label="Sort by">
                  <SelectValue placeholder="Sort" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="valuation">By valuation</SelectItem>
                  <SelectItem value="founded">Newest first</SelectItem>
                  <SelectItem value="name">A to Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {loading ? (
            <ul aria-busy="true">
              {Array.from({ length: 6 }).map((_, i) => (
                <li key={i} className="flex items-center gap-4 border-b border-sidebar-border px-4 py-4 last:border-0">
                  <div className="h-5 w-6 animate-pulse rounded bg-foreground/10" />
                  <div className="h-11 w-11 animate-pulse rounded-lg bg-foreground/10" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-1/4 animate-pulse rounded bg-foreground/10" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-foreground/10" />
                  </div>
                  <div className="h-5 w-14 animate-pulse rounded bg-foreground/10" />
                </li>
              ))}
            </ul>
          ) : error ? (
            <div className="screentone px-6 py-14 text-center">
              <h3 className="mb-1 text-lg">The leaderboard didn't load</h3>
              <p className="mb-5 text-sm text-muted-foreground">The server didn't respond. Check your connection, then try again.</p>
              <Button onClick={() => window.location.reload()}>Try again</Button>
            </div>
          ) : filteredCompanies.length === 0 ? (
            <div className="screentone px-6 py-14 text-center">
              <Building2 className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
              <h3 className="mb-1 text-lg">No companies match</h3>
              <p className="mb-5 text-sm text-muted-foreground">Try a different sector or city.</p>
              <Button variant="outline" onClick={resetFilters}>Clear filters</Button>
            </div>
          ) : (
            <>
              <div className="hidden grid-cols-[2.5rem_1fr_9rem_6rem] gap-4 border-b border-sidebar-border px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground md:grid">
                <span>Rank</span>
                <span>Company</span>
                <span>Sector · City</span>
                <span className="text-right">Valuation</span>
              </div>
              <ol>
                {filteredCompanies.map((company) => {
                  const rank = rankById.get(company.id) ?? 0;
                  const podium = rank <= 3;
                  return (
                    <li
                      key={company.id}
                      className="group relative grid grid-cols-[2rem_1fr_auto] items-center gap-3 border-b border-sidebar-border px-4 py-3.5 transition-colors last:border-0 hover:bg-foreground/[0.03] md:grid-cols-[2.5rem_1fr_9rem_6rem] md:gap-4"
                    >
                      <span
                        className={cn(
                          'tabular font-display text-lg leading-none',
                          podium ? 'text-primary' : 'text-muted-foreground/70',
                        )}
                        aria-label={`Rank ${rank}`}
                      >
                        {rank}
                      </span>

                      <div className="flex min-w-0 items-center gap-3">
                        <CompanyMark name={company.name} sector={company.sector} logoUrl={company.logoUrl} podium={podium} />
                        <div className="min-w-0">
                          <h3 className="flex items-center gap-2 text-[0.95rem] font-bold leading-tight">
                            <Link
                              to={`/startup/${company.id}`}
                              className="truncate text-foreground no-underline after:absolute after:inset-0 group-hover:text-primary"
                            >
                              {company.name}
                            </Link>
                            {!company.isUnicorn && (
                              <span className="shrink-0 rounded-full border border-sidebar-border px-1.5 py-px text-[10px] font-normal text-muted-foreground">
                                soonicorn
                              </span>
                            )}
                          </h3>
                          <p className="mt-0.5 truncate text-[13px] text-muted-foreground">
                            <span className="md:hidden">{company.sector} · {company.city} · </span>
                            {company.description}
                          </p>
                        </div>
                      </div>

                      <div className="hidden min-w-0 text-[13px] md:block">
                        <p className="truncate text-foreground/85">{company.sector}</p>
                        <p className="truncate text-muted-foreground">
                          {company.city} · {company.foundedYear}
                        </p>
                      </div>

                      <span className="tabular text-right font-display text-base text-foreground">{company.valuation}</span>
                    </li>
                  );
                })}
              </ol>
              <p className="border-t border-sidebar-border px-4 py-3 text-xs text-muted-foreground">
                {filteredCompanies.length} of {startups.length} companies
                {filtersActive && (
                  <>
                    {' · '}
                    <button onClick={resetFilters} className="font-bold text-primary hover:underline">
                      Clear filters
                    </button>
                  </>
                )}
              </p>
            </>
          )}
        </section>
      </div>
    </MainLayout>
  );
};

export default UnicornsIndia;
