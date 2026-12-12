import { API_BASE_URL } from '@/config';
import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, 
  Trophy, 
  Calendar, 
  TrendingUp, 
  Users, 
  MapPin,
  Map as MapIcon,
  FileText,
  ChevronDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/contexts/AuthContext';

// Define Event interface
interface Event {
  id: number;
  title: string;
  eventDate: string;
  location: string;
}

// Define News interface
interface NewsItem {
  id: number;
  title: string;
  summary: string;
  publishedAt: string;
  category: string;
}

// Add these interfaces after the existing ones
interface Community {
  id: number;
  name: string;
  memberCount: number;
  description?: string;
}

interface City {
  slug: string;
  name: string;
  state: string;
  count: number;
  precision: 'city' | 'state';
}

const LeftSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { isLoggedIn } = useAuth();
  const [openDropdowns, setOpenDropdowns] = useState<string[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [loadingNews, setLoadingNews] = useState(false);
  const [loadingCommunities, setLoadingCommunities] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const [reachedEnd, setReachedEnd] = useState(false);
  const [sidebarHeight, setSidebarHeight] = useState<number | null>(null);

  const navigationItems = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Hall of Fame', path: '/unicorns-india', icon: Trophy },
    { name: 'Startup Map', path: '/map', icon: MapIcon },
    { name: 'Events', path: '/events', icon: Calendar, hasDropdown: true },
    { name: "What's Happening", path: '/news', icon: TrendingUp, hasDropdown: true },
    { name: 'Communities', path: '/communities', icon: Users, hasDropdown: true },
    { name: 'Cities', path: '/cities', icon: MapPin, hasDropdown: true },
    { name: 'For everything else', path: '/misc', icon: FileText, hasDropdown: true }
  ];

  // Fetch events/news when their respective dropdowns are opened
  useEffect(() => {
    if (openDropdowns.includes('Events')) {
      fetchEvents();
    }
    if (openDropdowns.includes("What's Happening")) {
      fetchNews();
    }
    if (openDropdowns.includes('Communities')) {
      fetchCommunities();
    }
    if (openDropdowns.includes('Cities')) {
      fetchCities();
    }
  }, [openDropdowns]);

  const fetchEvents = async () => {
    try {
      setLoadingEvents(true);
      const response = await fetch(`${API_BASE_URL}/events?upcoming=true`);
      if (response.ok) {
        const data = await response.json();
        // Get only upcoming events, max 5
        const upcomingEvents = data
          .filter((event: Event) => new Date(event.eventDate) >= new Date())
          .slice(0, 5);
        setEvents(upcomingEvents);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoadingEvents(false);
    }
  };

  const fetchNews = async () => {
    try {
      setLoadingNews(true);
      const response = await fetch(`${API_BASE_URL}/news`);
      if (response.ok) {
        const data = await response.json();
        // Get latest 5 news items
        const latestNews = data.slice(0, 5);
        setNews(latestNews);
      }
    } catch (error) {
      console.error('Error fetching news:', error);
    } finally {
      setLoadingNews(false);
    }
  };

  const fetchCommunities = async () => {
    try {
      setLoadingCommunities(true);
      const response = await fetch(`${API_BASE_URL}/community`);
      if (response.ok) {
        const data = await response.json();
        // Get top 5 communities by member count
        const topCommunities = data
          .sort((a: Community, b: Community) => b.memberCount - a.memberCount)
          .slice(0, 5);
        setCommunities(topCommunities);
      }
    } catch (error) {
      console.error('Error fetching communities:', error);
    } finally {
      setLoadingCommunities(false);
    }
  };

  const fetchCities = async () => {
    try {
      setLoadingCities(true);
      const response = await fetch(`${API_BASE_URL}/places`);
      if (response.ok) {
        const data: City[] = await response.json();
        setCities(data.filter((c) => c.precision === 'city').slice(0, 5));
      }
    } catch (error) {
      console.error('Error fetching cities:', error);
    } finally {
      setLoadingCities(false);
    }
  };

  const toggleDropdown = (name: string) => {
    setOpenDropdowns(prev => 
      prev.includes(name) 
        ? prev.filter(item => item !== name) // Remove if already open
        : [...prev, name] // Add if not already open
    );
  };

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  // Fix the sidebar positioning and scrolling behavior

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });

  type Row = { key: string | number; label: string; meta: string; to: string };

  const dropdownData: Record<string, { loading: boolean; rows: Row[]; empty: string; footer?: { label: string; to: string } }> = {
    Events: {
      loading: loadingEvents,
      rows: events.map((e) => ({ key: e.id, label: e.title, meta: formatDate(e.eventDate), to: `/events/${e.id}` })),
      empty: 'No upcoming events yet',
      footer: { label: 'All events', to: '/events' },
    },
    "What's Happening": {
      loading: loadingNews,
      rows: news.map((n) => ({ key: n.id, label: n.title, meta: formatDate(n.publishedAt), to: `/news/${n.id}` })),
      empty: 'No news yet',
    },
    Communities: {
      loading: loadingCommunities,
      rows: communities.map((c) => ({ key: c.id, label: `r/${c.name}`, meta: `${c.memberCount}`, to: `/r/${c.name}` })),
      empty: 'No communities yet',
      footer: { label: 'Browse communities', to: '/communities' },
    },
    Cities: {
      loading: loadingCities,
      rows: cities.map((c) => ({ key: c.slug, label: c.name, meta: c.count.toLocaleString('en-IN'), to: `/cities/${c.slug}` })),
      empty: 'No cities listed yet',
      footer: { label: 'All cities', to: '/cities' },
    },
  };

  return (
    <div ref={sidebarRef} className={cn('w-full', isMobile ? 'pt-1' : '')}>
      <nav aria-label="Main" className="space-y-0.5">
        {navigationItems.map((item) => {
          const active = isActive(item.path);
          const open = openDropdowns.includes(item.name);
          const data = dropdownData[item.name];
          return (
            <div key={item.path}>
              <div
                className={cn(
                  'group relative flex items-center rounded-lg transition-colors',
                  active ? 'bg-sidebar-accent' : 'hover:bg-sidebar-accent/60'
                )}
              >
                {active && (
                  <span className="absolute -left-0.5 top-1.5 bottom-1.5 w-[3px] rounded-full bg-primary" aria-hidden />
                )}
                <Link
                  to={item.path}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex flex-1 items-center gap-3 rounded-lg px-3 py-2 text-[0.92rem] transition-colors',
                    active ? 'font-bold text-foreground' : 'text-muted-foreground group-hover:text-foreground'
                  )}
                >
                  <item.icon className={cn('h-[18px] w-[18px]', active && 'text-primary')} />
                  {item.name}
                </Link>
                {item.hasDropdown && data && (
                  <button
                    onClick={() => toggleDropdown(item.name)}
                    aria-expanded={open}
                    aria-label={`${open ? 'Hide' : 'Show'} ${item.name}`}
                    className="mr-1 rounded-md p-1.5 text-muted-foreground hover:text-foreground"
                  >
                    <ChevronDown className={cn('h-4 w-4 transition-transform duration-200', open && 'rotate-180')} />
                  </button>
                )}
              </div>

              {open && data && (
                <div className="my-1 ml-[1.35rem] border-l border-dashed border-sidebar-border pl-3 animate-in fade-in-0 slide-in-from-top-1 duration-200">
                  {data.loading ? (
                    <p className="py-2 text-xs text-muted-foreground">Loading…</p>
                  ) : data.rows.length ? (
                    <ul className="space-y-0.5 py-1">
                      {data.rows.map((row) => (
                        <li key={row.key}>
                          <button
                            onClick={() => navigate(row.to)}
                            className="flex w-full items-baseline gap-2 rounded-md px-2 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:bg-sidebar-accent/60 hover:text-foreground"
                          >
                            <span className="flex-1 truncate">{row.label}</span>
                            <span className="tabular shrink-0 text-[11px] text-primary/80">{row.meta}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="py-2 text-xs text-muted-foreground">{data.empty}</p>
                  )}
                  {data.footer && !data.loading && data.rows.length > 0 && (
                    <Link to={data.footer.to} className="block px-2 pb-1 text-xs font-bold text-primary hover:underline">
                      {data.footer.label}
                    </Link>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {!isLoggedIn && (
        <div className="panel mt-6 p-4">
          <p className="mb-3 text-sm text-muted-foreground">
            Join to post, vote and talk to founders near you.
          </p>
          <Link
            to="/auth"
            className="inline-flex h-9 w-full items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground transition-transform hover:-translate-y-px"
          >
            Create an account
          </Link>
        </div>
      )}
    </div>
  );
};

export default LeftSidebar;
