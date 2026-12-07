import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  MessageCircle,
  PawPrint,
  Share2,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Avatar } from '../../../components/ui';
import { ReelVideo } from '../../../components/ui/ReelVideo';
import { useAppStore } from '../../../store/useAppStore';

export function ReelsScreen() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const targetId = params.get('id');

  const posts = useAppStore((s) => s.posts);
  const toggleLike = useAppStore((s) => s.toggleLike);
  const toggleSave = useAppStore((s) => s.toggleSave);
  const toggleFollow = useAppStore((s) => s.toggleFollow);
  const followedHandles = useAppStore((s) => s.followedHandles);
  const showToast = useAppStore((s) => s.showToast);

  const reels = posts.filter(
    (p) => p.type === 'reel' || p.media[0]?.mediaType === 'video'
  );
  const initialIdx = targetId
    ? Math.max(
        0,
        reels.findIndex((r) => r.id === targetId)
      )
    : 0;
  const [idx, setIdx] = useState(initialIdx);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setExpanded(false);
  }, [idx]);

  const current = reels[idx] || posts[0];
  const isFollowing = current && followedHandles.includes(current.petHandle);

  if (!current) {
    return (
      <div className="h-screen bg-[#14110F] text-white flex flex-col items-center justify-center p-6">
        <p className="text-[14px] text-white/80">No videos or reels yet.</p>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mt-4 px-5 py-2.5 rounded-full bg-[var(--primary)] text-[#221C18] font-semibold cursor-pointer"
        >
          Go back
        </button>
      </div>
    );
  }

  return (
    <div className="h-screen overflow-hidden bg-[#14110F] text-white flex flex-col relative">
      <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="w-11 h-11 rounded-full bg-black/45 flex items-center justify-center cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft size={20} />
        </button>
        <span className="font-heading font-extrabold text-[18px]">Videos</span>
        <div className="w-11" />
      </div>

      {/* Visual vertical reel frame */}
      <div className="flex-1 relative overflow-hidden h-full">
        {current.media[0]?.mediaType === 'video' ? (
          <ReelVideo src={current.media[0].url} />
        ) : (
          <img
            src={current.media[0]?.url}
            alt={current.caption}
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/35 pointer-events-none" />

        {/* Right action column */}
        <div className="absolute right-3 bottom-16 flex flex-col items-center gap-4 z-20">
          <button
            type="button"
            onClick={() => toggleLike(current.id)}
            className="flex flex-col items-center gap-1 cursor-pointer"
          >
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center ${
                current.likedByMe
                  ? 'bg-[var(--primary)] text-[#221C18]'
                  : 'bg-black/45 text-white'
              }`}
            >
              <PawPrint
                size={22}
                fill={current.likedByMe ? 'currentColor' : 'none'}
              />
            </div>
            <span className="text-[12px] font-semibold">
              {current.likeCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate(`/p/${current.id}`)}
            className="flex flex-col items-center gap-1 cursor-pointer"
          >
            <div className="w-12 h-12 rounded-full bg-black/45 flex items-center justify-center">
              <MessageCircle size={22} />
            </div>
            <span className="text-[12px] font-semibold">
              {current.commentCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => toggleSave(current.id)}
            className="w-12 h-12 rounded-full bg-black/45 flex items-center justify-center cursor-pointer"
          >
            <Bookmark
              size={22}
              fill={current.savedByMe ? 'currentColor' : 'none'}
            />
          </button>

          <button
            type="button"
            onClick={() => showToast('Link copied')}
            className="w-12 h-12 rounded-full bg-black/45 flex items-center justify-center cursor-pointer"
          >
            <Share2 size={22} />
          </button>
        </div>

        {/* Bottom caption & author overlay, cleanly positioned above the timeline */}
        <div className="absolute left-4 right-20 bottom-6 z-20 flex flex-col gap-1.5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate(`/pet/${current.petId}`)}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <Avatar src={current.petAvatar} alt={current.petName} size={36} />
              <span className="font-semibold text-[15px] hover:underline">
                @{current.petHandle}
              </span>
            </button>
            <button
              type="button"
              onClick={() => toggleFollow(current.petHandle)}
              className="px-3 py-1 rounded-full border border-white/60 text-[12px] font-semibold cursor-pointer"
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          </div>

          {current.caption && (
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              className="text-left cursor-pointer"
            >
              <p
                className={`text-[14px] leading-snug text-white/95 ${
                  expanded ? '' : 'line-clamp-2'
                }`}
              >
                {current.caption}
              </p>
            </button>
          )}

          {current.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 text-[12px] text-[var(--primary)] font-medium">
              {current.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          )}

          {reels.length > 1 && (
            <div className="flex gap-2 pt-1 overflow-x-auto no-scrollbar">
              {reels.map((r, i) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setIdx(i)}
                  className={`px-3 py-1 rounded-full text-[12px] font-semibold shrink-0 cursor-pointer ${
                    i === idx
                      ? 'bg-[var(--primary)] text-[#221C18]'
                      : 'bg-white/20 text-white'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
