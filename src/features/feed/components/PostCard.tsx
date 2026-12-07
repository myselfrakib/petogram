import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  MoreHorizontal,
  PawPrint,
  Share2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, BottomSheet, Button, Input } from '../../../components/ui';
import { ReelVideo } from '../../../components/ui/ReelVideo';
import { shareContent } from '../../../lib/native';
import { useAppStore } from '../../../store/useAppStore';
import type { PostItem } from '../../../types';

export function PostCard({ post }: { post: PostItem }) {
  const navigate = useNavigate();
  const activePetId = useAppStore((s) => s.activePetId);
  const followedHandles = useAppStore((s) => s.followedHandles);
  const toggleLike = useAppStore((s) => s.toggleLike);
  const toggleSave = useAppStore((s) => s.toggleSave);
  const toggleFollow = useAppStore((s) => s.toggleFollow);
  const addComment = useAppStore((s) => s.addComment);
  const deletePost = useAppStore((s) => s.deletePost);
  const toggleCommentsOff = useAppStore((s) => s.toggleCommentsOff);
  const muteHandle = useAppStore((s) => s.muteHandle);
  const blockHandle = useAppStore((s) => s.blockHandle);
  const addReport = useAppStore((s) => s.addReport);
  const showToast = useAppStore((s) => s.showToast);

  const [slideIdx, setSlideIdx] = useState(0);
  const [dragStartX, setDragStartX] = useState<number | null>(null);
  const [pawBurst, setPawBurst] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [commentText, setCommentText] = useState('');

  const isOwn = post.petId === activePetId;
  const isFollowing = followedHandles.includes(post.petHandle);

  const handleDoubleTap = () => {
    if (!post.likedByMe) {
      toggleLike(post.id);
    }
    setPawBurst(true);
    setTimeout(() => setPawBurst(false), 700);
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(post.id, commentText.trim());
    setCommentText('');
  };

  return (
    <>
      <article className="bg-[var(--surface)] rounded-[16px] overflow-hidden border border-[var(--border)]">
        {/* Header */}
        <div className="flex items-center gap-2.5 px-3 py-2.5">
          <button
            type="button"
            onClick={() => navigate(`/pet/${post.petId}`)}
            className="cursor-pointer"
          >
            <Avatar src={post.petAvatar} alt={post.petName} size={36} />
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate(`/pet/${post.petId}`)}
                className="font-semibold text-[14px] truncate cursor-pointer"
              >
                {post.petHandle}
              </button>
              {!isOwn && !isFollowing && (
                <button
                  type="button"
                  onClick={() => {
                    toggleFollow(post.petHandle);
                    showToast(`Following ${post.petHandle}`);
                  }}
                  className="text-[12px] font-semibold text-[var(--primary-text)] cursor-pointer"
                >
                  • Follow
                </button>
              )}
            </div>
            <div className="text-[12px] text-[var(--muted)] truncate">
              {post.location}
            </div>
          </div>

          <button
            type="button"
            aria-label="Post options"
            onClick={() => setMenuOpen(true)}
            className="w-[44px] h-[44px] flex items-center justify-center text-[var(--text)] cursor-pointer"
          >
            <MoreHorizontal size={20} />
          </button>
        </div>

        {/* Slidable Media Carousel */}
        <div
          onDoubleClick={handleDoubleTap}
          onPointerDown={(e) => {
            if (post.media.length > 1) setDragStartX(e.clientX);
          }}
          onPointerUp={(e) => {
            if (dragStartX === null || post.media.length <= 1) return;
            const delta = e.clientX - dragStartX;
            setDragStartX(null);
            if (delta < -40 && slideIdx < post.media.length - 1) {
              setSlideIdx((i) => i + 1);
            } else if (delta > 40 && slideIdx > 0) {
              setSlideIdx((i) => i - 1);
            }
          }}
          onPointerLeave={() => setDragStartX(null)}
          style={{ backgroundColor: post.media[slideIdx]?.bgColor || '#E9C9A8' }}
          className="relative h-[330px] w-full select-none overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing"
        >
          <motion.div
            animate={{ x: `-${slideIdx * 100}%` }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="flex h-full w-full"
          >
            {post.media.map((item, idx) => (
              <div
                key={`${item.url}_${idx}`}
                style={{ backgroundColor: item.bgColor || '#E9C9A8' }}
                className="w-full h-full shrink-0"
              >
                {item.mediaType === 'video' ? (
                  <ReelVideo src={item.url} />
                ) : (
                  <img
                    src={item.url}
                    alt={item.alt || post.caption}
                    className="w-full h-full object-cover pointer-events-none"
                    loading="lazy"
                  />
                )}
              </div>
            ))}
          </motion.div>

          {post.media.length > 1 && (
            <>
              <span className="absolute top-3 right-3 bg-black/60 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full">
                {slideIdx + 1}/{post.media.length}
              </span>
              {slideIdx > 0 && (
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() => setSlideIdx((i) => i - 1)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft size={18} />
                </button>
              )}
              {slideIdx < post.media.length - 1 && (
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() => setSlideIdx((i) => i + 1)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight size={18} />
                </button>
              )}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {post.media.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => setSlideIdx(idx)}
                    className={`h-1.5 rounded-full cursor-pointer transition-all ${
                      idx === slideIdx ? 'bg-[var(--primary)] w-3.5' : 'bg-white/75 w-1.5'
                    }`}
                  />
                ))}
              </div>
            </>
          )}

          <AnimatePresence>
            {pawBurst && (
              <motion.div
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1.25, opacity: 1 }}
                exit={{ scale: 1.6, opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <div className="w-20 h-20 rounded-full bg-[var(--primary)]/90 flex items-center justify-center text-[#221C18] shadow-xl">
                  <PawPrint size={42} fill="currentColor" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Action Row */}
        <div className="flex items-center gap-1 px-2 pt-1">
          <button
            type="button"
            onClick={() => toggleLike(post.id)}
            className={`min-h-[44px] px-2.5 flex items-center gap-1.5 font-semibold cursor-pointer ${
              post.likedByMe ? 'text-[var(--primary-text)]' : 'text-[var(--text)]'
            }`}
          >
            <PawPrint
              size={19}
              fill={post.likedByMe ? 'currentColor' : 'none'}
            />
            <span>{post.likeCount}</span>
          </button>

          {!post.commentsOff && (
            <button
              type="button"
              onClick={() => setCommentsOpen(true)}
              className="min-h-[44px] px-2.5 flex items-center gap-1.5 font-semibold text-[var(--text)] cursor-pointer"
            >
              <MessageCircle size={19} />
              <span>{post.commentCount}</span>
            </button>
          )}

          <button
            type="button"
            onClick={async () => {
              const ok = await shareContent({
                title: `${post.petHandle} on Petogram`,
                text: post.caption,
                url: `${window.location.origin}/p/${post.id}`,
              });
              if (ok) showToast('Post link ready to share');
            }}
            className="min-h-[44px] px-2.5 flex items-center gap-1.5 font-semibold text-[var(--text)] cursor-pointer"
          >
            <Share2 size={18} />
            <span>Share</span>
          </button>

          <button
            type="button"
            aria-label="Save post"
            onClick={() => {
              toggleSave(post.id);
              showToast(post.savedByMe ? 'Removed from saved' : 'Saved post');
            }}
            className={`ml-auto min-h-[44px] px-2.5 flex items-center gap-1 font-semibold cursor-pointer ${
              post.savedByMe ? 'text-[var(--primary-text)]' : 'text-[var(--text)]'
            }`}
          >
            <Bookmark
              size={19}
              fill={post.savedByMe ? 'currentColor' : 'none'}
            />
          </button>
        </div>

        {/* Caption & status badges */}
        <div className="px-3 pb-3.5 text-[14px]">
          {(post.isStray || post.openForAdoption) && (
            <div className="flex flex-wrap gap-1.5 mb-1.5">
              {post.isStray && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--surface-subtle)] text-[var(--text)]">
                  Stray animal
                </span>
              )}
              {post.openForAdoption && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--success)]/15 text-[var(--success)]">
                  Open for adoption
                </span>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={() => navigate(`/pet/${post.petId}`)}
            className="font-semibold mr-1.5 cursor-pointer hover:underline"
          >
            {post.petHandle}
          </button>
          <span>{post.caption}</span>
          {post.tags.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1.5 text-[12px] text-[var(--primary-text)] font-medium">
              {post.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          )}
          <div className="mt-1 text-[11px] text-[var(--muted)]">
            {post.createdAt}
          </div>
        </div>
      </article>

      {/* Comments BottomSheet */}
      <BottomSheet
        open={commentsOpen}
        onClose={() => setCommentsOpen(false)}
        title={`Comments (${post.commentCount})`}
      >
        <div className="flex flex-col gap-3 mb-4 max-h-[45vh] overflow-y-auto">
          {post.comments.length === 0 ? (
            <p className="text-[14px] text-[var(--muted)] py-4 text-center">
              No comments yet. Be the first to say hi!
            </p>
          ) : (
            post.comments.map((c) => (
              <div key={c.id} className="flex gap-2.5 items-start">
                <button
                  type="button"
                  onClick={() => {
                    setCommentsOpen(false);
                    navigate(`/pet/${c.petId}`);
                  }}
                  className="cursor-pointer shrink-0"
                >
                  <Avatar src={c.petAvatar} alt={c.petHandle} size={32} />
                </button>
                <div className="flex-1 bg-[var(--bg)] rounded-[12px] px-3 py-2">
                  <div className="flex justify-between items-center">
                    <button
                      type="button"
                      onClick={() => {
                        setCommentsOpen(false);
                        navigate(`/pet/${c.petId}`);
                      }}
                      className="font-semibold text-[13px] cursor-pointer hover:underline"
                    >
                      {c.petHandle}
                    </button>
                    <span className="text-[11px] text-[var(--muted)]">
                      {c.createdAt}
                    </span>
                  </div>
                  <p className="text-[13px] mt-0.5">{c.text}</p>
                </div>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSendComment} className="flex gap-2">
          <Input
            placeholder="Write a comment..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
          <Button type="submit" disabled={!commentText.trim()}>
            Post
          </Button>
        </form>
      </BottomSheet>

      {/* Post Options BottomSheet */}
      <BottomSheet
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        title="Post options"
      >
        <div className="flex flex-col gap-2">
          <Button
            variant="outline"
            fullWidth
            onClick={() => {
              navigator.clipboard?.writeText(
                `${window.location.origin}/p/${post.id}`
              );
              showToast('Link copied');
              setMenuOpen(false);
            }}
          >
            Copy link
          </Button>

          {isOwn ? (
            <>
              <Button
                variant="outline"
                fullWidth
                onClick={() => {
                  toggleCommentsOff(post.id);
                  showToast(
                    post.commentsOff ? 'Comments turned on' : 'Comments turned off'
                  );
                  setMenuOpen(false);
                }}
              >
                {post.commentsOff ? 'Turn on comments' : 'Turn off comments'}
              </Button>
              <Button
                variant="alert"
                fullWidth
                onClick={() => {
                  deletePost(post.id);
                  showToast('Post deleted');
                  setMenuOpen(false);
                }}
              >
                Delete post
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                fullWidth
                onClick={() => {
                  toggleFollow(post.petHandle);
                  showToast(
                    isFollowing
                      ? `Unfollowed ${post.petHandle}`
                      : `Following ${post.petHandle}`
                  );
                  setMenuOpen(false);
                }}
              >
                {isFollowing ? 'Unfollow' : 'Follow'}
              </Button>
              <Button
                variant="outline"
                fullWidth
                onClick={() => {
                  muteHandle(post.petHandle);
                  showToast(`Muted ${post.petHandle}`);
                  setMenuOpen(false);
                }}
              >
                Mute {post.petHandle}
              </Button>
              <Button
                variant="outline"
                fullWidth
                onClick={() => {
                  addReport({
                    targetType: 'post',
                    targetId: post.id,
                    targetLabel: `Post by @${post.petHandle}`,
                    reason: 'Inappropriate content',
                    reportedBy: 'bruno_the_lab',
                  });
                  showToast('Report submitted to moderators');
                  setMenuOpen(false);
                }}
              >
                Report post
              </Button>
              <Button
                variant="alert"
                fullWidth
                onClick={() => {
                  blockHandle(post.petHandle);
                  showToast(`Blocked ${post.petHandle}`, 'alert');
                  setMenuOpen(false);
                }}
              >
                Block {post.petHandle}
              </Button>
            </>
          )}
        </div>
      </BottomSheet>
    </>
  );
}

