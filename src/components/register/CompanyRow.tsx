import React from 'react';
import { Link } from 'react-router-dom';
import { Globe, MapPin } from 'lucide-react';
import CompanyMark from '@/components/startup/CompanyMark';
import { CompanySummary, hostOf } from '@/lib/register';
import { cn } from '@/lib/utils';

/** One company in a list. The whole row links to its profile. */
const CompanyRow = ({ company, showPlace = true, dense = false }: { company: CompanySummary; showPlace?: boolean; dense?: boolean }) => {
  const host = hostOf(company.website);
  return (
    <li
      className={cn(
        'group relative flex items-center gap-3 border-b border-sidebar-border transition-colors last:border-0 hover:bg-foreground/[0.03]',
        dense ? 'px-4 py-2.5' : 'px-4 py-3.5 sm:px-5',
      )}
    >
      <CompanyMark name={company.name} sector={company.industry || company.name} size={dense ? 34 : 40} />
      <div className="min-w-0 flex-1">
        <h3 className={cn('truncate font-bold leading-tight', dense ? 'text-sm' : 'text-[0.95rem]')}>
          <Link
            to={`/companies/${company.slug}`}
            className="text-foreground no-underline after:absolute after:inset-0 group-hover:text-primary"
          >
            {company.name}
          </Link>
        </h3>
        <p className="mt-0.5 flex min-w-0 items-center gap-1.5 truncate text-[13px] text-muted-foreground">
          {showPlace && (
            <span className="flex shrink-0 items-center gap-1">
              <MapPin className="h-3 w-3" />
              {company.city}
            </span>
          )}
          {showPlace && company.industry && <span aria-hidden>·</span>}
          {company.industry && <span className="truncate">{company.industry}</span>}
        </p>
      </div>
      {host && !dense && (
        <span className="hidden shrink-0 items-center gap-1 text-xs text-muted-foreground sm:flex">
          <Globe className="h-3.5 w-3.5" />
          <span className="max-w-[10rem] truncate">{host}</span>
        </span>
      )}
    </li>
  );
};

export default CompanyRow;
