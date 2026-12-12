import { API_BASE_URL } from '@/config';
import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import MainLayout from '@/components/layout/MainLayout';
import { ArrowLeft, ArrowUpRight, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Update the interface to match the actual news API structure
interface NewsItem {
  id: number;
  title: string;
  summary: string;
  content: string;
  publishedAt: string;
  source: string;
  category: string;
  url: string;
  imageUrl?: string;
  funding?: string;
  company?: string;
  tags?: string[];
}

const NewsDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [newsItem, setNewsItem] = useState<NewsItem | null>(null);
  const [relatedNews, setRelatedNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNews = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        // Changed to fetch from the news API instead of posts API
        const response = await fetch(`${API_BASE_URL}/news`);
        if (!response.ok) {
          throw new Error('Failed to fetch news');
        }
        const allNews = await response.json();
        
        // Find the specific news item by ID
        const newsData = allNews.find((news: NewsItem) => news.id === parseInt(id));
        if (!newsData) {
          throw new Error('News article not found');
        }
        
        setNewsItem(newsData);
        
        // Get related news (other news items, excluding current one)
        const related = allNews
          .filter((news: NewsItem) => news.id !== parseInt(id))
          .slice(0, 3);
        setRelatedNews(related);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch news');
        console.error('Error fetching news:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [id]);

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied');
    } catch {
      toast.error("Couldn't copy the link. Copy it from the address bar instead.");
    }
  };

  const backLink = (
    <Link
      to="/news"
      className="inline-flex items-center gap-1.5 rounded-md px-1 text-sm text-muted-foreground no-underline transition-colors hover:text-foreground"
    >
      <ArrowLeft className="h-4 w-4" />
      All news
    </Link>
  );

  if (loading) {
    return (
      <MainLayout>
        <div className="space-y-4" aria-busy="true">
          {backLink}
          <article className="panel overflow-hidden">
            <div className="screentone aspect-[2/1] max-h-80 w-full animate-pulse bg-sidebar-accent" />
            <div className="space-y-3 p-6 sm:p-8">
              <div className="h-3 w-40 animate-pulse rounded bg-foreground/10" />
              <div className="h-8 w-4/5 animate-pulse rounded bg-foreground/10" />
              <div className="h-8 w-3/5 animate-pulse rounded bg-foreground/10" />
              <div className="h-4 w-full animate-pulse rounded bg-foreground/10" />
            </div>
          </article>
        </div>
      </MainLayout>
    );
  }

  if (error || !newsItem) {
    return (
      <MainLayout>
        <div className="space-y-4">
          {backLink}
          <div className="panel screentone px-6 py-16 text-center">
            <h1 className="mb-2 text-2xl">This story has drifted off</h1>
            <p className="mx-auto mb-6 max-w-sm text-sm text-muted-foreground">
              It may have been removed, or the link is wrong.
            </p>
            <Button onClick={() => navigate('/news')}>Back to news</Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  const hasExternal = newsItem.url && /^https?:\/\//.test(newsItem.url);

  return (
    <MainLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          {backLink}
          <Button onClick={handleShare} variant="ghost" size="sm" className="text-muted-foreground">
            <Share2 className="h-4 w-4" />
            Share
          </Button>
        </div>

        <article className="panel overflow-hidden">
          {newsItem.imageUrl && (
            <figure className="screentone aspect-[2/1] max-h-96 w-full overflow-hidden border-b border-sidebar-border bg-sidebar-accent">
              <img src={newsItem.imageUrl} alt="" className="h-full w-full object-cover" />
            </figure>
          )}

          <div className="p-6 sm:p-9">
            <p className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
              <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                {newsItem.category?.replace(/-/g, ' ')}
              </span>
              <time dateTime={newsItem.publishedAt}>{formatDate(newsItem.publishedAt)}</time>
              {newsItem.source && (
                <>
                  <span aria-hidden>·</span>
                  <span>{newsItem.source}</span>
                </>
              )}
            </p>

            <h1 className="mb-5 max-w-[24ch] text-[1.9rem] leading-[1.12] [text-wrap:balance] sm:text-[2.5rem]">
              {newsItem.title}
            </h1>

            {newsItem.summary && (
              <p className="mb-7 max-w-[60ch] border-l-[3px] border-primary pl-4 text-lg leading-relaxed text-foreground/85">
                {newsItem.summary}
              </p>
            )}

            <div className="max-w-[65ch] space-y-4 text-[1.02rem] leading-[1.75] text-foreground/80">
              {newsItem.content
                ?.split('\n')
                .filter((p) => p.trim())
                .map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>

            {(newsItem.funding || (newsItem.tags && newsItem.tags.length > 0)) && (
              <div className="mt-7 flex flex-wrap items-center gap-2">
                {newsItem.funding && (
                  <span className="rounded-full border border-primary/40 px-2.5 py-0.5 text-xs font-bold text-primary tabular">
                    {newsItem.funding}
                  </span>
                )}
                {newsItem.tags?.map((t) => (
                  <span key={t} className="rounded-full bg-sidebar-accent px-2.5 py-0.5 text-xs text-muted-foreground">
                    #{t}
                  </span>
                ))}
              </div>
            )}

            {hasExternal && (
              <a
                href={newsItem.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-1.5 text-sm font-bold text-primary no-underline hover:underline"
              >
                Read the original
                <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
          </div>
        </article>

        {relatedNews.length > 0 && (
          <section className="panel p-5 sm:p-6" aria-labelledby="related-title">
            <h2 id="related-title" className="mb-4 font-sans text-base font-bold">
              More stories
            </h2>
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {relatedNews.map((news) => (
                <li key={news.id} className="group relative">
                  <div className="screentone mb-2.5 aspect-[16/10] overflow-hidden rounded-md border border-sidebar-border bg-sidebar-accent">
                    {news.imageUrl && (
                      <img
                        src={news.imageUrl}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    )}
                  </div>
                  <h3 className="mb-1 line-clamp-2 text-sm font-bold leading-snug">
                    <Link
                      to={`/news/${news.id}`}
                      className="text-foreground no-underline after:absolute after:inset-0 group-hover:text-primary"
                    >
                      {news.title}
                    </Link>
                  </h3>
                  <p className="text-xs text-muted-foreground">{formatDate(news.publishedAt)}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </MainLayout>
  );
};

export default NewsDetail;
