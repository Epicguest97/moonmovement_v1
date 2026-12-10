import React from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNowStrict } from 'date-fns';
import { Post } from './PostCard';

interface PostHeaderProps {
  post: Post;
}

const relativeTime = (post: Post) => {
  const raw = (post as Post & { createdAt?: string }).createdAt;
  if (!raw) return null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return null;
  return { label: `${formatDistanceToNowStrict(d)} ago`, iso: d.toISOString(), full: d.toLocaleString('en-IN') };
};

const PostHeader = ({ post }: PostHeaderProps) => {
  const author = typeof post.author === 'string' ? post.author : post.author?.username;
  const time = relativeTime(post);

  return (
    <div className="mb-1.5">
      <div className="relative z-20 mb-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs">
        <Link to={`/r/${post.subreddit}`} className="font-bold text-primary hover:underline">
          r/{post.subreddit}
        </Link>
        {author && (
          <Link to={`/u/${author}`} className="text-muted-foreground hover:text-foreground">
            u/{author}
          </Link>
        )}
        {time && (
          <time dateTime={time.iso} title={time.full} className="text-muted-foreground/80">
            {time.label}
          </time>
        )}
      </div>

      <Link to={`/post/${post.id}`} className="relative z-20 block">
        <h3 className="text-[1.05rem] font-bold leading-snug text-foreground transition-colors hover:text-primary">
          {post.title}
        </h3>
      </Link>
    </div>
  );
};

export default PostHeader;
