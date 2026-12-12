import { API_BASE_URL } from '@/config';
import React, { useState, useEffect, useMemo } from 'react';
import { Clock, Flame, IndianRupee, Newspaper } from 'lucide-react';
import NewsCard, { NewsItem } from './NewsCard';
import TabBar from '@/components/layout/TabBar';
import { Button } from '@/components/ui/button';

type SortKey = 'trending' | 'latest' | 'funding';

const sortTabs = [
  { key: 'trending' as const, label: 'Trending', icon: Flame },
  { key: 'latest' as const, label: 'Latest', icon: Clock },
  { key: 'funding' as const, label: 'Funding', icon: IndianRupee },
];

const parseAmount = (s?: string) => (s ? parseFloat(s.replace(/[^\d.-]/g, '')) || 0 : 0);

const NewsList = ({ query = '' }: { query?: string }) => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortKey>('trending');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(`${API_BASE_URL}/news`);
        if (!response.ok) throw new Error(`Server responded ${response.status}`);
        const data = await response.json();
        if (!cancelled) setNews(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to fetch news');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? news.filter((n) =>
          [n.title, n.summary, n.category, n.company, n.source, ...(n.tags || [])]
            .filter(Boolean)
            .some((v) => String(v).toLowerCase().includes(q)),
        )
      : news;
    if (sortBy === 'latest') {
      return [...filtered].sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    }
    if (sortBy === 'funding') {
      return [...filtered]
        .filter((n) => n.funding || n.category?.toLowerCase() === 'funding')
        .sort((a, b) => parseAmount(b.funding) - parseAmount(a.funding));
    }
    return filtered;
  }, [news, query, sortBy]);

  const renderBody = () => {
    if (loading) {
      return (
        <ul aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => (
            <li key={i} className="flex gap-4 border-b border-sidebar-border p-5 last:border-0">
              <div className="flex-1 space-y-2.5">
                <div className="h-3 w-24 animate-pulse rounded bg-foreground/10" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-foreground/10" />
                <div className="h-3 w-3/5 animate-pulse rounded bg-foreground/10" />
              </div>
              <div className="screentone hidden h-24 w-36 animate-pulse rounded-md bg-sidebar-accent sm:block" />
            </li>
          ))}
        </ul>
      );
    }
    if (error) {
      return (
        <div className="screentone px-6 py-14 text-center">
          <h3 className="mb-1 text-lg">News didn't load</h3>
          <p className="mb-5 text-sm text-muted-foreground">The server didn't respond. Check your connection, then try again.</p>
          <Button onClick={() => setAttempt((n) => n + 1)}>Try again</Button>
        </div>
      );
    }
    if (visible.length === 0) {
      return (
        <div className="screentone px-6 py-14 text-center">
          <Newspaper className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <h3 className="mb-1 text-lg">{query ? 'No stories match' : 'No stories yet'}</h3>
          <p className="text-sm text-muted-foreground">
            {query ? 'Try a company name or a tag like "funding".' : 'Check back soon.'}
          </p>
        </div>
      );
    }
    return (
      <ul>
        {visible.map((item) => (
          <li key={item.id} className="border-b border-sidebar-border last:border-0">
            <NewsCard news={item} />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <section className="panel overflow-hidden" aria-label="News stories">
      <TabBar tabs={sortTabs} value={sortBy} onChange={setSortBy} label="Sort news">
        {!loading && !error && (
          <span className="pr-2 text-xs text-muted-foreground tabular" aria-live="polite">
            {visible.length} {visible.length === 1 ? 'story' : 'stories'}
          </span>
        )}
      </TabBar>
      {renderBody()}
    </section>
  );
};

export default NewsList;
