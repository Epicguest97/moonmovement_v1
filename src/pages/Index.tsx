import { API_BASE_URL } from '@/config';
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { PostCard, Post } from '@/components/post/PostCard';
import CreatePostModal from '@/components/post/CreatePostModal';
import { Button } from '@/components/ui/button';
import { Flame, TrendingUp, Clock } from 'lucide-react';
import Hero from '@/components/home/Hero';

const Index = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [sortBy, setSortBy] = useState<'hot' | 'new' | 'top'>('hot');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCreatePostModalOpen, setIsCreatePostModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(true);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const searchQuery = searchParams.get('search') || '';

  const fetchPosts = useCallback(async (page: number = 1, append: boolean = false) => {
    try {
      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError(null);
      
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${API_BASE_URL}/posts?page=${page}&limit=10`, {
        headers: {
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch posts');
      }
      
      const data = await response.json();
      console.log('API Response:', data);
      
      const transformedPosts: Post[] = data.posts.map((post: any) => ({
        ...post,
        id: post.id.toString(),
        voteScore: post.likeCount || 0,
        commentCount: post.comments?.length || 0,
        timestamp: new Date(post.createdAt).toLocaleString(),
        subreddit: post.subreddit || 'general',
        poll: post.poll || null
      }));
      
      if (append) {
        setPosts(prevPosts => [...prevPosts, ...transformedPosts]);
      } else {
        setPosts(transformedPosts);
      }
      
      setHasNextPage(data.pagination.hasNextPage);
      setCurrentPage(page);
      
    } catch (err) {
      console.error('Failed to fetch posts:', err);
      setError('Failed to load posts. Please try again.');
      if (!append) {
        setPosts([]);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchPosts(1, false);
  }, [fetchPosts]);

  // Infinite scroll handler
  useEffect(() => {
    const handleScroll = () => {
      if (loadingMore || !hasNextPage) return;
      
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      
      // Trigger load more when user scrolls to 80% of the page
      if (scrollTop + windowHeight >= documentHeight * 0.8) {
        fetchPosts(currentPage + 1, true);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPage, hasNextPage, loadingMore, fetchPosts]);

  const subreddits = useMemo(() => {
    const subs = posts.map(post => post.subreddit || 'general');
    return Array.from(new Set(subs));
  }, [posts]);

  const sortedPosts = useMemo(() => {
    let filtered = [...posts];
    
    if (searchQuery) {
      filtered = filtered.filter(post => {
        const authorName = typeof post.author === 'string' ? post.author : post.author.username;
        return post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
               post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
               post.subreddit.toLowerCase().includes(searchQuery.toLowerCase()) ||
               authorName.toLowerCase().includes(searchQuery.toLowerCase());
      });
    }
    
    switch (sortBy) {
      case 'new':
        return filtered.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      case 'top':
        return filtered.sort((a, b) => b.voteScore - a.voteScore);
      case 'hot':
      default:
        return filtered;
    }
  }, [sortBy, searchQuery, posts]);

  const handleSortChange = (newSort: 'hot' | 'new' | 'top') => {
    setSortBy(newSort);
    // Reset pagination when sorting changes
    setCurrentPage(1);
    setHasNextPage(true);
    fetchPosts(1, false);
  };

  const handleCommunityClick = (communityName: string) => {
    navigate(`/r/${communityName}`);
  };

  const sortTabs = [
    { key: 'hot' as const, label: 'Popular', icon: Flame },
    { key: 'new' as const, label: 'New', icon: Clock },
    { key: 'top' as const, label: 'Top', icon: TrendingUp },
  ];

  const renderFeedBody = () => {
    if (loading && posts.length === 0) {
      return (
        <div className="space-y-0 divide-y divide-sidebar-border" aria-busy="true" aria-label="Loading posts">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex gap-4 p-4">
              <div className="h-10 w-8 animate-pulse rounded-md bg-sidebar-accent" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-32 animate-pulse rounded bg-sidebar-accent" />
                <div className="h-4 w-3/4 animate-pulse rounded bg-sidebar-accent" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-sidebar-accent" />
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (error && posts.length === 0) {
      return (
        <div className="screentone px-6 py-12 text-center">
          <h2 className="mb-2 font-sans text-lg font-bold">Posts didn't load</h2>
          <p className="mx-auto mb-5 max-w-sm text-sm text-muted-foreground">
            The server didn't respond. Check your connection, then try again.
          </p>
          <Button onClick={() => fetchPosts(1, false)} className="font-bold">Try again</Button>
        </div>
      );
    }

    if (sortedPosts.length === 0) {
      return (
        <div className="screentone px-6 py-12 text-center">
          <h2 className="mb-2 font-sans text-lg font-bold">
            {searchQuery ? `Nothing matches "${searchQuery}"` : 'No posts yet'}
          </h2>
          <p className="mx-auto mb-5 max-w-sm text-sm text-muted-foreground">
            {searchQuery
              ? 'Try a shorter search, or a community name.'
              : 'Start the first thread: what are you building, and what are you stuck on?'}
          </p>
          {searchQuery ? (
            <Button variant="outline" onClick={() => navigate('/')}>Clear search</Button>
          ) : (
            <Button onClick={() => setIsCreatePostModalOpen(true)} className="font-bold">Write a post</Button>
          )}
        </div>
      );
    }

    return (
      <>
        <ul className="divide-y divide-sidebar-border">
          {sortedPosts.map((post) => (
            <li key={post.id}>
              <PostCard post={post} isFirst={false} isLast={false} />
            </li>
          ))}
        </ul>
        {loadingMore && (
          <p className="border-t border-sidebar-border p-6 text-center text-sm text-muted-foreground">Loading more posts…</p>
        )}
        {!hasNextPage && posts.length > 0 && (
          <p className="border-t border-sidebar-border p-5 text-center text-sm text-muted-foreground">
            You're all caught up.
          </p>
        )}
      </>
    );
  };

  return (
    <MainLayout>
      <div className="w-full space-y-5">
        {!searchQuery && <Hero onCompose={() => setIsCreatePostModalOpen(true)} />}

        {searchQuery && (
          <div className="px-4 md:px-0">
            <h1 className="font-sans text-xl font-bold">
              Results for "<span className="break-all">{searchQuery}</span>"
            </h1>
            <p className="text-sm text-muted-foreground">
              {sortedPosts.length} {sortedPosts.length === 1 ? 'post' : 'posts'}
            </p>
          </div>
        )}

        <section className="panel overflow-hidden max-md:rounded-none max-md:border-x-0" aria-label="Posts">
          <div className="flex items-center gap-1 border-b border-sidebar-border px-2 sm:px-3" role="tablist" aria-label="Sort posts">
            {sortTabs.map(({ key, label, icon: Icon }) => {
              const active = sortBy === key;
              return (
                <button
                  key={key}
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSortChange(key)}
                  className={
                    'relative flex items-center gap-1.5 px-3 py-3 text-sm transition-colors ' +
                    (active ? 'font-bold text-foreground' : 'text-muted-foreground hover:text-foreground')
                  }
                >
                  <Icon className={'h-4 w-4 ' + (active ? 'text-primary' : '')} />
                  {label}
                  {active && <span className="absolute inset-x-3 -bottom-px h-[3px] rounded-t bg-primary" aria-hidden />}
                </button>
              );
            })}
          </div>
          {renderFeedBody()}
        </section>
      </div>

      <CreatePostModal
        isOpen={isCreatePostModalOpen}
        onClose={() => setIsCreatePostModalOpen(false)}
      />
    </MainLayout>
  );
};

export default Index;
