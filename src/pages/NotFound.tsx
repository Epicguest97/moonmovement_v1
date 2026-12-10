import { Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { MoonPhase } from '@/components/brand/MoonPhase';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error('404 Error: User attempted to access non-existent route:', location.pathname);
  }, [location.pathname]);

  return (
    <div className="screentone flex min-h-screen items-center justify-center bg-background p-6">
      <div className="panel w-full max-w-md p-8">
        <MoonPhase fraction={0} size={56} className="mb-5" />
        <h1 className="mb-2 text-4xl">404</h1>
        <p className="mb-1 text-lg font-bold">There's nothing at this address.</p>
        <p className="mb-7 text-muted-foreground">
          <code className="break-all rounded bg-sidebar-accent px-1.5 py-0.5 text-sm">{location.pathname}</code> may have
          been moved or deleted.
        </p>
        <Button asChild className="font-bold">
          <Link to="/">Back to the feed</Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
