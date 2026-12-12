import { API_BASE_URL } from '@/config';

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import PageHero from '@/components/layout/PageHero';
import { Users, Plus } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface Community {
  id: number;
  name: string;
  description: string;
  memberCount: number;
  onlineCount: number;
  bannerImage?: string;
  icon?: string;
  createdAt: string;
}

interface CommunityWithJoinStatus extends Community {
  isJoined: boolean;
}

const Communities = () => {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [communities, setCommunities] = useState<CommunityWithJoinStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCommunities();
  }, [isLoggedIn]);

  const fetchCommunities = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/community`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch communities');
      }
      
      const communitiesData = await response.json();
      
      // Check join status for each community if user is logged in
      if (isLoggedIn) {
        const token = localStorage.getItem('token');
        const communitiesWithStatus = await Promise.all(
          communitiesData.map(async (community: Community) => {
            try {
              const membershipResponse = await fetch(
                `${API_BASE_URL}/community/${community.id}/membership`,
                {
                  headers: {
                    'Authorization': `Bearer ${token}`
                  }
                }
              );
              
              if (membershipResponse.ok) {
                const membershipData = await membershipResponse.json();
                return { ...community, isJoined: membershipData.isMember };
              }
              return { ...community, isJoined: false };
            } catch (err) {
              console.error('Error checking membership for community:', community.name, err);
              return { ...community, isJoined: false };
            }
          })
        );
        setCommunities(communitiesWithStatus);
      } else {
        setCommunities(communitiesData.map((community: Community) => ({ ...community, isJoined: false })));
      }
    } catch (err) {
      console.error('Error fetching communities:', err);
      setError('Failed to load communities');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinLeave = async (communityId: number, isCurrentlyJoined: boolean) => {
    if (!isLoggedIn) {
      navigate('/auth');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const endpoint = isCurrentlyJoined ? 'leave' : 'join';
      const method = isCurrentlyJoined ? 'DELETE' : 'POST';
      
      const response = await fetch(`${API_BASE_URL}/community/${communityId}/${endpoint}`, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        // Update the community status locally
        setCommunities(prev => prev.map(community => 
          community.id === communityId 
            ? { 
                ...community, 
                isJoined: !isCurrentlyJoined,
                memberCount: community.memberCount + (isCurrentlyJoined ? -1 : 1)
              }
            : community
        ));
      } else {
        throw new Error('Failed to update membership');
      }
    } catch (err) {
      console.error('Error updating membership:', err);
      setError('Failed to update membership');
    }
  };

  const filteredCommunities = communities.filter(community =>
    community.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    community.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatMemberCount = (count: number) => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    }
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}k`;
    }
    return count.toString();
  };

  const skeletonCards = Array.from({ length: 4 });

  return (
    <MainLayout>
      <div className="w-full max-w-full space-y-5 overflow-x-hidden">
        <PageHero
          art="/art/communities.svg"
          eyebrow="Communities"
          kana="コミュニティ"
          title="Find your people, city by city."
          description="Topic rooms for founders, operators and students. Join a few, lurk in others, start your own."
          loading={loading}
          stats={[
            { label: 'communities', value: communities.length, icon: Users },
            {
              label: 'members',
              value: formatMemberCount(communities.reduce((sum, c) => sum + (c.memberCount || 0), 0)),
            },
          ]}
          search={{ value: searchTerm, onChange: setSearchTerm, placeholder: 'Search communities' }}
        />

        <section className="panel overflow-hidden">
          <header className="flex flex-col gap-3 border-b border-sidebar-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg">All communities</h2>
              <p className="text-sm text-muted-foreground" aria-live="polite">
                {loading
                  ? 'Loading…'
                  : searchTerm
                    ? `${filteredCommunities.length} match "${searchTerm}"`
                    : `${filteredCommunities.length} to explore`}
              </p>
            </div>
            {isLoggedIn && (
              <Button onClick={() => navigate('/manage-communities')} variant="outline" size="sm" className="rounded-full">
                <Plus className="mr-1.5 h-4 w-4" />
                New community
              </Button>
            )}
          </header>

          {error && (
            <p role="alert" className="border-b border-sidebar-border bg-destructive/10 px-5 py-3 text-sm text-destructive">
              {error}
            </p>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2">
              {skeletonCards.map((_, i) => (
                <div key={i} className="overflow-hidden rounded-lg border border-sidebar-border">
                  <div className="screentone h-24 animate-pulse bg-sidebar-accent" />
                  <div className="space-y-2 p-4 pt-8">
                    <div className="h-4 w-1/3 animate-pulse rounded bg-foreground/10" />
                    <div className="h-3 w-full animate-pulse rounded bg-foreground/10" />
                    <div className="h-3 w-2/3 animate-pulse rounded bg-foreground/10" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredCommunities.length === 0 ? (
            <div className="screentone px-6 py-14 text-center">
              <Users className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
              <h3 className="mb-1 text-lg">No communities found</h3>
              <p className="text-sm text-muted-foreground">
                {searchTerm ? 'Try a shorter search, or a city name.' : 'Be the first to start one.'}
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2">
              {filteredCommunities.map((community) => (
                <li
                  key={community.id}
                  className="group relative flex flex-col overflow-hidden rounded-lg border border-sidebar-border bg-background/40 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/50"
                >
                  <div className="screentone relative h-24 bg-sidebar-accent">
                    {community.bannerImage && (
                      <img
                        src={community.bannerImage}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover opacity-80 transition-opacity duration-200 group-hover:opacity-100"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-background/70 to-transparent" />
                  </div>

                  <div className="absolute left-4 top-[4.25rem] h-12 w-12 overflow-hidden rounded-full border-[3px] border-sidebar bg-primary text-primary-foreground">
                    {community.icon ? (
                      <img src={community.icon} alt="" loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center font-display text-lg">
                        {community.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-4 pt-3">
                    <div className="mb-2 flex items-start justify-between gap-3 pl-14">
                      <h3 className="min-w-0 truncate pt-0.5 text-base font-bold">
                        <Link
                          to={`/r/${community.name}`}
                          className="after:absolute after:inset-0 hover:text-primary focus-visible:outline-none"
                        >
                          <span className="text-muted-foreground">r/</span>
                          {community.name}
                        </Link>
                      </h3>
                      <Button
                        onClick={() => handleJoinLeave(community.id, community.isJoined)}
                        size="sm"
                        variant={community.isJoined ? 'outline' : 'default'}
                        className="relative z-10 h-7 shrink-0 rounded-full px-3.5 text-xs"
                        aria-label={`${community.isJoined ? 'Leave' : 'Join'} r/${community.name}`}
                      >
                        {community.isJoined ? 'Joined' : 'Join'}
                      </Button>
                    </div>

                    <p className="mb-4 line-clamp-2 text-sm text-foreground/75">{community.description}</p>

                    <p className="mt-auto flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        <span className="tabular">{formatMemberCount(community.memberCount)}</span> members
                      </span>
                      <span aria-hidden>·</span>
                      <span>
                        Since{' '}
                        {new Date(community.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                      </span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </MainLayout>
  );
};

export default Communities;
