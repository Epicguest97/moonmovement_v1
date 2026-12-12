import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, BadgeCheck, ExternalLink, MapPin, MessageSquare } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import CompanyMark from '@/components/startup/CompanyMark';
import CompanyRow from '@/components/register/CompanyRow';
import DataNote from '@/components/register/DataNote';
import { RegisterError } from '@/components/register/RegisterStates';
import { Button } from '@/components/ui/button';
import { NotFoundError, registerApi, fmt, hostOf } from '@/lib/register';

const Fact = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="grid grid-cols-[8.5rem_1fr] gap-3 border-b border-sidebar-border px-5 py-3 text-sm last:border-0 sm:grid-cols-[11rem_1fr]">
    <dt className="text-muted-foreground">{label}</dt>
    <dd className="min-w-0 break-words text-foreground">{children}</dd>
  </div>
);

const CompanyDetail = () => {
  const { slug = '' } = useParams();
  const { data: c, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['register', 'company', slug],
    queryFn: () => registerApi.company(slug),
    retry: (n, e) => !(e instanceof NotFoundError) && n < 2,
  });

  const back = (
    <Link
      to={c ? `/cities/${c.placeSlug}` : '/startups'}
      className="inline-flex items-center gap-1.5 px-1 text-sm text-muted-foreground no-underline hover:text-foreground"
    >
      <ArrowLeft className="h-4 w-4" />
      {c ? `Startups in ${c.place?.name ?? c.city}` : 'Directory'}
    </Link>
  );

  if (isLoading) {
    return (
      <MainLayout sidebarClassName="xl:hidden">
        <div className="space-y-4">
          {back}
          <div className="panel flex gap-5 p-7" aria-busy="true">
            <div className="h-20 w-20 animate-pulse rounded-xl bg-foreground/10" />
            <div className="flex-1 space-y-3">
              <div className="h-8 w-1/2 animate-pulse rounded bg-foreground/10" />
              <div className="h-4 w-1/3 animate-pulse rounded bg-foreground/10" />
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!c) {
    return (
      <MainLayout sidebarClassName="xl:hidden">
        <div className="space-y-4">
          {back}
          {error instanceof NotFoundError || !isError ? (
            <div className="panel screentone px-6 py-16 text-center">
              <h1 className="mb-2 text-2xl">No company at this address</h1>
              <p className="mx-auto mb-6 max-w-sm text-sm text-muted-foreground">
                It may have been removed from the register, or the link is mistyped.
              </p>
              <Button asChild><Link to="/startups">Search the directory</Link></Button>
            </div>
          ) : (
            <div className="panel"><RegisterError onRetry={() => refetch()} /></div>
          )}
        </div>
      </MainLayout>
    );
  }

  const host = hostOf(c.website);
  const services = c.services?.split(/\s*[,;|]\s*/).filter(Boolean) ?? [];

  return (
    <MainLayout sidebarClassName="xl:hidden">
      <div className="space-y-4">
        {back}

        <section className="panel overflow-hidden">
          <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-start sm:p-7">
            <CompanyMark name={c.name} sector={c.industry || c.name} size={80} />
            <div className="min-w-0 flex-1">
              {c.dpiitRecognised && (
                <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  DPIIT-recognised startup
                </p>
              )}
              <h1 className="break-words text-[1.8rem] leading-tight sm:text-[2.2rem]">{c.name}</h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-foreground/75">
                <Link to={`/cities/${c.placeSlug}`} className="inline-flex items-center gap-1 text-foreground/75 no-underline hover:text-primary">
                  <MapPin className="h-4 w-4" />
                  {c.city}, {c.state}
                </Link>
                {c.industry && (
                  <>
                    <span aria-hidden className="text-muted-foreground">·</span>
                    <Link to={`/cities/${c.placeSlug}?industry=${encodeURIComponent(c.industry)}`} className="text-foreground/75 no-underline hover:text-primary">
                      {c.industry}
                    </Link>
                  </>
                )}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {c.website && (
                  <Button asChild className="rounded-full">
                    <a href={c.website} target="_blank" rel="noopener noreferrer nofollow">
                      Visit {host ?? 'website'}
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                )}
                <Button asChild variant="outline" className="rounded-full">
                  <Link to={`/search?q=${encodeURIComponent(c.name)}`}>
                    <MessageSquare className="h-4 w-4" />
                    Mentions on MoonMovement
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
          <div className="min-w-0 space-y-4">
            <section className="panel overflow-hidden" aria-labelledby="register-title">
              <h2 id="register-title" className="border-b border-sidebar-border px-5 py-4 text-lg">From the register</h2>
              <dl>
                {c.legalName && c.legalName.toLowerCase() !== c.name.toLowerCase() && <Fact label="Legal name">{c.legalName}</Fact>}
                {c.cin && <Fact label="CIN / LLPIN"><span className="font-mono text-[13px]">{c.cin}</span></Fact>}
                {c.status && <Fact label="Status">{c.status}</Fact>}
                {c.industry && <Fact label="Industry">{c.industry}</Fact>}
                {c.sector && <Fact label="Sector">{c.sector}</Fact>}
                <Fact label="Location">
                  {c.city}, {c.state}
                  {c.precision === 'state' && <span className="block text-xs text-muted-foreground">Shown at state level on the map</span>}
                </Fact>
                {c.website && (
                  <Fact label="Website">
                    <a href={c.website} target="_blank" rel="noopener noreferrer nofollow" className="text-primary">{host ?? c.website}</a>
                  </Fact>
                )}
              </dl>
            </section>

            {services.length > 0 && (
              <section className="panel p-5" aria-labelledby="services-title">
                <h2 id="services-title" className="mb-3 text-lg">Services</h2>
                <ul className="flex flex-wrap gap-2">
                  {services.map((s) => (
                    <li key={s} className="rounded-full border border-sidebar-border px-3 py-1 text-xs text-foreground/85">{s}</li>
                  ))}
                </ul>
              </section>
            )}

            {c.related.length > 0 && (
              <section className="panel overflow-hidden" aria-labelledby="related-title">
                <header className="flex items-baseline justify-between border-b border-sidebar-border px-5 py-4">
                  <h2 id="related-title" className="text-lg">More {c.industry} in {c.place?.name ?? c.city}</h2>
                  <Link to={`/cities/${c.placeSlug}?industry=${encodeURIComponent(c.industry ?? '')}`} className="shrink-0 text-xs font-bold">
                    See all
                  </Link>
                </header>
                <ul>{c.related.map((r) => <CompanyRow key={r.slug} company={r} showPlace={false} />)}</ul>
              </section>
            )}
          </div>

          <aside className="space-y-4">
            <section className="panel p-5">
              <p className="text-xs text-muted-foreground">{c.place?.precision === 'state' ? 'In the state of' : 'One of'}</p>
              <p className="tabular font-display text-3xl">{fmt(c.placeCount)}</p>
              <p className="text-sm text-muted-foreground">
                registered startups in {c.place?.name ?? c.city}
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <Button asChild variant="outline" size="sm" className="rounded-full">
                  <Link to={`/cities/${c.placeSlug}`}>Explore {c.place?.name ?? c.city}</Link>
                </Button>
                <Button asChild variant="ghost" size="sm" className="rounded-full">
                  <Link to={`/map?place=${c.placeSlug}`}>Show on the map</Link>
                </Button>
              </div>
            </section>
            <DataNote asOf={c.sourceAsOf} />
          </aside>
        </div>
      </div>
    </MainLayout>
  );
};

export default CompanyDetail;
