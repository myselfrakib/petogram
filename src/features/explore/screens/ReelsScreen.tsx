import { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  MessageCircle,
  PawPrint,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '../../../components/ui';
import { useAppStore } from '../../../store/useAppStore';

export function ReelsScreen() {
  const navigate = useNavigate();
  const posts = useAppStore((s) => s.posts);
  const toggleLike = useAppStore((s) => s.toggleLike);
  const toggleSave = useAppStore((s) => s.toggleSave);
  const toggleFollow = useAppStore((s) => s.toggleFollow);
  const followedHandles = useAppStore((s) => s.followedHandles);
  const showToast = useAppStore((s) => s.showToast);

  const reels = posts.filter((p) => p.type === 'reel');
  const [muted, setMuted] = useState(true);
  const [idx, setIdx] = useState(0);

  const current = reels[idx] || posts[0];
  const isFollowing = current && followedHandles.includes(current.petHandle);

  if (!current) return null;

  return (
    <div className="min-h-screen bg-[#14110F] text-white flex flex-col relative">
      <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="w-11 h-11 rounded-full bg-black/45 flex items-center justify-center cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft size={20} />
        </button>
        <span className="font-heading font-extrabold text-[18px]">Reels</span>
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          className="w-11 h-11 rounded-full bg-black/45 flex items-center justify-center cursor-pointer"
          aria-label="Toggle sound"
        >
          {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      </div>

      {/* Visual vertical reel frame */}
      <div className="flex-1 relative overflow-hidden">
        <img
          src={current.media[0]?.url}
          alt={current.caption}
          className="w-full h-full object-cover min-h-screen"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30" />

        {/* Right action column */}
        <div className="absolute right-3 bottom-24 flex flex-col items-center gap-4 z-20">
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
            onClick={() => showToast('Reel link copied')}
            className="w-12 h-12 rounded-full bg-black/45 flex items-center justify-center cursor-pointer"
          >
            <Share2 size={22} />
          </button>
        </div>

        {/* Bottom meta */}
        <div className="absolute left-4 right-20 bottom-8 z-20 flex flex-col gap-2">
          <div className="flex items-center gap-2.5">
            <Avatar src={current.petAvatar} alt={current.petName} size={38} />
            <span className="font-semibold text-[15px]">
              {current.petHandle}
            </span>
            <button
              type="button"
              onClick={() => toggleFollow(current.petHandle)}
              className="px-3 py-1 rounded-full border border-white/60 text-[12px] font-semibold cursor-pointer"
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          </div>
          <p className="text-[14px] text-white/95">{current.caption}</p>
          {reels.length > 1 && (
            <div className="flex gap-2 pt-1">
              {reels.map((r, i) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setIdx(i)}
                  className={`px-3 py-1 rounded-full text-[12px] font-semibold cursor-pointer ${
                    i === idx
                      ? 'bg-[var(--primary)] text-[#221C18]'
                      : 'bg-white/20 text-white'
                  }`}
                >
                  Reel {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

