import React from 'react';
import { Info } from 'lucide-react';
import { formatAsOf } from '@/lib/register';
import { cn } from '@/lib/utils';

/**
 * What the register is and isn't. Shown on every map/directory page:
 * registration is not proof a company is operating, and some places are approximate.
 */
const DataNote = ({ asOf, className, compact }: { asOf?: string | null; className?: string; compact?: boolean }) => {
  const when = formatAsOf(asOf ?? null);
  return (
    <aside className={cn('flex gap-3 rounded-lg border border-sidebar-border bg-background/40 p-4 text-xs leading-relaxed text-muted-foreground', className)}>
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
      <p>
        Data from the Government of India's Startup India (DPIIT) register{when ? `, as of ${when}` : ''}. Being listed means
        a company registered as a startup, not that it is operating today.
        {!compact && (
          <>
            {' '}Locations are city-level; where the register's city couldn't be matched, the company is shown at its state.
            MoonMovement is not affiliated with DPIIT.
          </>
        )}
      </p>
    </aside>
  );
};

export default DataNote;
