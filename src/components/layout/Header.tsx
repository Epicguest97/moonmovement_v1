import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Bell, User, Settings as SettingsIcon, Menu, LogOut, PenLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/contexts/AuthContext';
import { useIsMobile } from '@/hooks/use-mobile';
import Logo from '@/components/brand/Logo';

interface HeaderProps {
  onToggleMobileSidebar?: () => void;
}

const Avatar = ({ name }: { name?: string }) => (
  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-sidebar-border bg-primary font-display text-sm text-primary-foreground">
    {(name || '?').charAt(0).toUpperCase()}
  </span>
);

const Header = ({ onToggleMobileSidebar }: HeaderProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const { user, isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const searchRef = useRef<HTMLInputElement>(null);

  // "/" jumps to search, like most dev tools
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable;
      if (e.key === '/' && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      searchRef.current?.blur();
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const userMenu = isLoggedIn ? (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="rounded-full" aria-label="Account menu">
          <Avatar name={user?.username} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <span className="block text-sm font-bold">{user?.username || 'Your account'}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate(user?.username ? `/u/${user.username}` : '/profile')}>
          <User className="mr-2 h-4 w-4" />
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate('/settings')}>
          <SettingsIcon className="mr-2 h-4 w-4" />
          Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ) : (
    <Button asChild size="sm" className="h-9 px-4 font-bold">
      <Link to="/auth">Log in</Link>
    </Button>
  );

  return (
    <header className="h-[var(--header-h)] w-full border-b border-sidebar-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1320px] items-center gap-3 px-3 md:gap-6 md:px-6">
        {isMobile && (
          <Button variant="ghost" size="icon" onClick={onToggleMobileSidebar} aria-label="Open navigation">
            <Menu className="h-5 w-5" />
          </Button>
        )}

        <div className={isMobile ? 'flex-1' : 'w-56 shrink-0'}>
          <Logo />
        </div>

        {!isMobile && (
          <form onSubmit={handleSearch} className="max-w-xl flex-1" role="search">
            <label className="relative block">
              <span className="sr-only">Search posts, communities and founders</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                ref={searchRef}
                type="search"
                placeholder="Search posts, communities, founders"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10 w-full rounded-full border border-sidebar-border bg-sidebar pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none"
              />
              <kbd className="pointer-events-none absolute right-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded border border-sidebar-border text-[11px] text-muted-foreground">
                /
              </kbd>
            </label>
          </form>
        )}

        <div className="ml-auto flex items-center gap-1.5 md:gap-2">
          {isMobile ? (
            <Button variant="ghost" size="icon" onClick={() => navigate('/search')} aria-label="Search">
              <Search className="h-5 w-5" />
            </Button>
          ) : (
            isLoggedIn && (
              <Button
                size="sm"
                variant="outline"
                className="h-9 gap-2 rounded-full border-sidebar-border bg-transparent px-4"
                onClick={() => navigate('/submit')}
              >
                <PenLine className="h-4 w-4" />
                New post
              </Button>
            )
          )}

          {isLoggedIn && !isMobile && (
            <Button variant="ghost" size="icon" aria-label="Notifications" className="rounded-full">
              <Bell className="h-5 w-5" />
            </Button>
          )}

          {userMenu}
        </div>
      </div>
    </header>
  );
};

export default Header;
