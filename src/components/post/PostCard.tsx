import { API_BASE_URL } from '@/config';
import React, { useState } from 'react';
import { MoonPhase, phaseForScore } from '@/components/brand/MoonPhase';
import PostHeader from './PostHeader';
import PostContent from './PostContent';
import PostFooter from './PostFooter';
import EditPostDialog from './EditPostDialog';
import { useNavigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';

export interface Post {
  id: string;
  title: string;
  content?: string;
  imageUrl?: string;
  videoUrl?: string;
  linkUrl?: string;
  author: string | { username: string; id: string };
  subreddit: string;
  voteScore: number;
  commentCount: number;
  timestamp: string;
  poll?: {
    id: number;
    question: string;
    options: {
      id: number;
      text: string;
      votes: any[];
    }[];
    expiresAt?: string;
  };
}

interface PostCardProps {
  post: Post;
  isFirst?: boolean;
  isLast?: boolean;
  onPostUpdate?: () => void;
}

const formatScore = (n: number) => (Math.abs(n) >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`);

export const PostCard = ({ post, isFirst = true, isLast = false, onPostUpdate }: PostCardProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [postData, setPostData] = useState(post);
  
  const isMainFeed = location.pathname === '/';
  const hideTextContent = isMainFeed && !!post.imageUrl;
  const hasOnlyText = !post.imageUrl && !post.linkUrl;

  const handleEditPost = async (title: string, content: string) => {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('You must be logged in to edit posts');
    }

    try {
      const response = await fetch(`${API_BASE_URL}/posts/${post.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, content })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update post');
      }

      const updatedPost = await response.json();
      setPostData({ ...postData, title, content });
      
      if (onPostUpdate) {
        onPostUpdate();
      }
    } catch (error) {
      console.error('Error updating post:', error);
      throw error;
    }
  };

  const score = postData.voteScore || 0;
  const phase = phaseForScore(score);

  return (
    <>
      <article className="post-card relative flex gap-3 px-3 py-3.5 sm:gap-4 sm:px-4">
        <div
          className="flex w-9 shrink-0 flex-col items-center gap-1 pt-0.5"
          title={`${phase.name}: ${score} ${score === 1 ? 'vote' : 'votes'}`}
        >
          <MoonPhase fraction={phase.fraction} size={24} />
          <span className="tabular text-xs font-bold text-foreground">{formatScore(score)}</span>
          <span className="sr-only">{score === 1 ? 'vote' : 'votes'}</span>
        </div>

        <div className="min-w-0 flex-1">
          <PostHeader post={postData} />

          <PostContent
            post={postData}
            isDetailView={false}
            hideTextContent={hideTextContent}
          />

          <PostFooter
            commentCount={postData.commentCount || 0}
            postId={postData.id}
            subreddit={postData.subreddit}
            authorUsername={typeof postData.author === 'string' ? postData.author : postData.author.username}
            onEditClick={() => setIsEditDialogOpen(true)}
          />
        </div>
      </article>

      <EditPostDialog
        isOpen={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        onSave={handleEditPost}
        initialTitle={postData.title}
        initialContent={postData.content}
      />
    </>
  );
};

export default PostCard;
