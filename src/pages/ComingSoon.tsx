import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { MoonPhase } from '@/components/brand/MoonPhase';

const sectionNames: Record<string, string> = {
  '/events': 'Events',
  '/districts': 'Cities',
  '/misc': 'This section',
};

const ComingSoon: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const name = sectionNames[pathname] || 'This section';

  return (
    <MainLayout>
      <section className="panel relative overflow-hidden p-8 sm:p-10">
        <div className="screentone pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative">
          <MoonPhase fraction={0.22} size={48} className="mb-5" />
          <h1 className="mb-2 text-3xl">{name} is still waxing</h1>
          <p className="mb-7 max-w-md text-muted-foreground">
            It isn't ready yet. In the meantime, the feed and communities are where founders are talking.
          </p>
          <Button onClick={() => navigate('/')} className="font-bold">
            Back to the feed
          </Button>
        </div>
      </section>
    </MainLayout>
  );
};

export default ComingSoon;
