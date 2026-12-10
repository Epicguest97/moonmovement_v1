import React from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { MessageSquare, Share, Bookmark, MoreHorizontal, Edit } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface PostFooterProps {
  postId: string;
  commentCount: number;
  subreddit: string;
  authorUsername?: string;
  onEditClick?: () => void;
}

const action =
  'relative z-20 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground';

const PostFooter = ({ commentCount, postId, authorUsername, onEditClick }: PostFooterProps) => {
  const currentUsername = localStorage.getItem('username');
  const isAuthor = currentUsername === authorUsername;

  const handleShare = async () => {
    const url = `${window.location.origin}/post/${postId}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied');
    } catch {
      toast.error("Couldn't copy the link. Copy it from the address bar instead.");
    }
  };

  return (
    <div className="-ml-2.5 mt-2 flex items-center justify-between">
      <div className="flex items-center gap-0.5">
        <Link to={`/post/${postId}`} className={action}>
          <MessageSquare className="h-4 w-4" />
          <span className="tabular">{commentCount}</span>
          <span className="max-sm:sr-only">{commentCount === 1 ? 'comment' : 'comments'}</span>
        </Link>

        <button type="button" className={action} onClick={handleShare}>
          <Share className="h-4 w-4" />
          <span className="max-sm:sr-only">Share</span>
        </button>

        {isAuthor && onEditClick && (
          <button type="button" className={action} onClick={onEditClick}>
            <Edit className="h-4 w-4" />
            <span className="max-sm:sr-only">Edit</span>
          </button>
        )}
      </div>

      <div className="flex items-center gap-0.5">
        <button type="button" className={action}>
          <Bookmark className="h-4 w-4" />
          <span className="max-sm:sr-only">Save</span>
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className={action} aria-label="More actions">
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>Hide</DropdownMenuItem>
            <DropdownMenuItem>Report</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Block community</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};

export default PostFooter;
