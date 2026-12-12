import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Share2 } from 'lucide-react';
import { toast } from 'sonner';

export interface NewsItem {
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

interface NewsCardProps {
  news: NewsItem;
  /** kept for older callers; layout no longer depends on position */
  isFirst?: boolean;
  isLast?: boolean;
}

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const NewsCard = ({ news }: NewsCardProps) => {
  const share = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/news/${news.id}`);
      toast.success('Link copied');
    } catch {
      toast.error("Couldn't copy the link. Copy it from the address bar instead.");
    }
  };

  const hasExternal = news.url && /^https?:\/\//.test(news.url);

  return (
    <article className="group relative flex gap-4 p-4 transition-colors hover:bg-foreground/[0.03] sm:gap-5 sm:p-5">
      <div className="min-w-0 flex-1">
        <p className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <span className="rounded bg-primary/10 px-1.5 py-0.5 font-bold uppercase tracking-wider text-primary text-[10px]">
            {news.category?.replace(/-/g, ' ')}
          </span>
          <time dateTime={news.publishedAt}>{formatDate(news.publishedAt)}</time>
          {news.source && (
            <>
              <span aria-hidden>·</span>
              <span>{news.source}</span>
            </>
          )}
        </p>

        <h3 className="mb-1.5 text-base font-bold leading-snug [text-wrap:pretty] sm:text-[1.05rem]">
          <Link to={`/news/${news.id}`} className="after:absolute after:inset-0 group-hover:text-primary focus-visible:outline-none">
            {news.title}
          </Link>
        </h3>

        <p className="line-clamp-2 text-sm text-foreground/70">{news.summary}</p>

        <div className="relative z-10 mt-3 flex items-center gap-1 text-xs">
          {news.funding && (
            <span className="mr-2 rounded-full border border-sidebar-border px-2 py-0.5 font-bold text-foreground tabular">
              {news.funding}
            </span>
          )}
          <button
            onClick={share}
            className="flex items-center gap-1 rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share
          </button>
          {hasExternal && (
            <a
              href={news.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
            >
              Source
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      {news.imageUrl && (
        <div className="screentone h-20 w-24 shrink-0 overflow-hidden rounded-md border border-sidebar-border bg-sidebar-accent sm:h-28 sm:w-40">
          <img
            src={news.imageUrl}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        </div>
      )}
    </article>
  );
};

export default NewsCard;
