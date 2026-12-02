import { ArrowLeft } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { EmptyState, IconButton } from '../../../components/ui';
import { useAppStore } from '../../../store/useAppStore';
import { PostCard } from '../components/PostCard';

export function PostDetailScreen() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const posts = useAppStore((s) => s.posts);
  const post = posts.find((p) => p.id === postId);

  return (
    <div className="flex flex-col p-4 gap-3">
      <div className="flex items-center gap-3">
        <IconButton aria-label="Back" onClick={() => navigate(-1)}>
          <ArrowLeft size={20} />
        </IconButton>
        <h1 className="font-heading font-extrabold text-[20px]">Post</h1>
      </div>

      {post ? (
        <PostCard post={post} />
      ) : (
        <EmptyState
          title="Post not found"
          description="This post may have been removed."
          actionLabel="Back to Home"
          onAction={() => navigate('/')}
        />
      )}
    </div>
  );
}

