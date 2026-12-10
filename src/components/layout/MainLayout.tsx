import React, { useEffect, useState } from 'react';
import Header from './Header';
import LeftSidebar from './LeftSidebar';
import FloatingChatWidget from '@/components/chat/FloatingChatWidget';
import { useLocation } from 'react-router-dom';
import { useIsMobile } from '@/hooks/use-mobile';
import '@/styles/theme.css';
import RightRail from './RightRail';
import { cn } from '@/lib/utils';

interface MainLayoutProps {
  children: React.ReactNode;
  hideChat?: boolean;
  rightSidebar?: React.ReactNode;
  mainContentClassName?: string;
  sidebarClassName?: string;
}

const MainLayout = ({
  children,
  hideChat = false,
  rightSidebar,
  mainContentClassName = 'max-w-3xl',
  sidebarClassName = 'w-72',
}: MainLayoutProps) => {
  const isMobile = useIsMobile();
  const location = useLocation();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Close the drawer whenever the route changes
  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-background">
      <div className="fixed inset-x-0 top-0 z-50">
        <Header onToggleMobileSidebar={() => setMobileSidebarOpen((o) => !o)} />
      </div>

      {isMobile && mobileSidebarOpen && (
        <>
          <div
            className="fixed inset-0 top-[var(--header-h)] z-30 bg-night/70 backdrop-blur-[2px]"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="fixed left-0 top-[var(--header-h)] z-40 h-[calc(100vh-var(--header-h))] w-72 overflow-y-auto border-r border-sidebar-border bg-background p-3 animate-in slide-in-from-left duration-200">
            <LeftSidebar />
          </div>
        </>
      )}

      <div className="mx-auto flex w-full max-w-[1320px] gap-6 px-0 pt-[calc(var(--header-h)+1rem)] md:px-6">
        {!isMobile && (
          <aside className="w-56 shrink-0">
            <div className="sticky top-[calc(var(--header-h)+1rem)] max-h-[calc(100vh-var(--header-h)-2rem)] overflow-y-auto pb-6">
              <LeftSidebar />
            </div>
          </aside>
        )}

        <main className={cn('min-w-0 flex-1 pb-16', !isMobile && mainContentClassName)}>
          {children}
        </main>

        {!isMobile && (
          <aside className={cn('hidden shrink-0 xl:block', sidebarClassName)}>
            <div className="sticky top-[calc(var(--header-h)+1rem)] space-y-5">
              {rightSidebar || <RightRail />}
            </div>
          </aside>
        )}
      </div>

      {!isMobile && !hideChat && <FloatingChatWidget />}
    </div>
  );
};

export default MainLayout;
