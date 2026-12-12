import React from 'react';
import { Database } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const RegisterEmpty = () => (
  <div className="screentone px-6 py-14 text-center">
    <Database className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
    <h3 className="mb-1 text-lg">The register hasn't been loaded yet</h3>
    <p className="mx-auto max-w-sm text-sm text-muted-foreground">
      Once the Startup India data is imported, every recognised startup will appear here by city.
    </p>
  </div>
);

export const RegisterError = ({ onRetry }: { onRetry: () => void }) => (
  <div className="screentone px-6 py-14 text-center">
    <h3 className="mb-1 text-lg">This didn't load</h3>
    <p className="mb-5 text-sm text-muted-foreground">The server didn't respond. Check your connection, then try again.</p>
    <Button onClick={onRetry}>Try again</Button>
  </div>
);

export const ListSkeleton = ({ rows = 6 }: { rows?: number }) => (
  <ul aria-busy="true">
    {Array.from({ length: rows }).map((_, i) => (
      <li key={i} className="flex items-center gap-3 border-b border-sidebar-border px-5 py-3.5 last:border-0">
        <div className="h-10 w-10 animate-pulse rounded-lg bg-foreground/10" />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 w-1/3 animate-pulse rounded bg-foreground/10" />
          <div className="h-3 w-1/2 animate-pulse rounded bg-foreground/10" />
        </div>
      </li>
    ))}
  </ul>
);

/** Prev / next pager with page count */
export const Pager = ({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) =>
  pages > 1 ? (
    <nav className="flex items-center justify-between border-t border-sidebar-border px-5 py-3 text-sm" aria-label="Pages">
      <Button variant="outline" size="sm" className="rounded-full" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        Previous
      </Button>
      <span className="tabular text-muted-foreground">
        Page {page.toLocaleString('en-IN')} of {pages.toLocaleString('en-IN')}
      </span>
      <Button variant="outline" size="sm" className="rounded-full" disabled={page >= pages} onClick={() => onPage(page + 1)}>
        Next
      </Button>
    </nav>
  ) : null;
