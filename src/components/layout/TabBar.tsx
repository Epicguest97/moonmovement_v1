import React from 'react';
import { cn } from '@/lib/utils';

export interface TabItem<K extends string> {
  key: K;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}

interface TabBarProps<K extends string> {
  tabs: TabItem<K>[];
  value: NoInfer<K>;
  onChange: (key: NoInfer<K>) => void;
  label: string;
  className?: string;
  children?: React.ReactNode;
}

/** Underlined tab strip used at the top of feed panels. */
function TabBar<K extends string>({ tabs, value, onChange, label, className, children }: TabBarProps<K>) {
  return (
    <div
      className={cn('flex items-center gap-1 border-b border-sidebar-border px-2 sm:px-3', className)}
      role="tablist"
      aria-label={label}
    >
      {tabs.map(({ key, label: text, icon: Icon }) => {
        const active = value === key;
        return (
          <button
            key={key}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(key)}
            className={cn(
              'relative flex items-center gap-1.5 px-3 py-3 text-sm transition-colors',
              active ? 'font-bold text-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {Icon && <Icon className={cn('h-4 w-4', active && 'text-primary')} />}
            {text}
            {active && <span className="absolute inset-x-3 -bottom-px h-[3px] rounded-t bg-primary" aria-hidden />}
          </button>
        );
      })}
      {children && <div className="ml-auto flex items-center">{children}</div>}
    </div>
  );
}

export default TabBar;
