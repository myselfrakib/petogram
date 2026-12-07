import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { Heart, Pause, Play, Send, X } from 'lucide-react';
import { Avatar, Input } from '../../../components/ui';
import { useAppStore } from '../../../store/useAppStore';

export function StoryViewerScreen() {
  const { petId: storyOrPetId } = useParams();
  const navigate = useNavigate();
  const owner = useAppStore((s) => s.owner);
  const pets = useAppStore((s) => s.pets);
  const stories = useAppStore((s) => s.stories);
  const markStoryViewed = useAppStore((s) => s.markStoryViewed);
  const toggleStoryLike = useAppStore((s) => s.toggleStoryLike);
  const showToast = useAppStore((s) => s.showToast);

  const foundIdx = stories.findIndex(
    (s) => s.id === storyOrPetId || s.petId === storyOrPetId
  );
  const [idx, setIdx] = useState(foundIdx >= 0 ? foundIdx : 0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [reply, setReply] = useState('');
  const [heartBurst, setHeartBurst] = useState(false);

  const story = stories[idx];
  const storyId = story?.id;
  const storyViewed = story?.viewed;
  const liveStoryAvatar = story
    ? story.petId === owner.uid
      ? owner.photo
      : pets.find((p) => p.id === story.petId)?.avatar ?? story.avatar
    : '';

  useEffect(() => {
    if (storyId && !storyViewed) {
      markStoryViewed(storyId);
    }
  }, [storyId, storyViewed, markStoryViewed]);

  useEffect(() => {
    setProgress(0);
  }, [idx]);

  useEffect(() => {
    if (paused || !storyId) return;
    const timer = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          if (idx < stories.length - 1) {
            setIdx((i) => i + 1);
          } else {
            navigate(-1);
          }
          return 0;
        }
        return p + 2;
      });
    }, 100);
    return () => clearInterval(timer);
  }, [paused, idx, stories.length, navigate, storyId]);

  const triggerLike = (onlyIfUnliked = false) => {
    if (!story) return;
    if (!onlyIfUnliked || !story.likedByMe) {
      toggleStoryLike(story.id);
    }
    if (!story.likedByMe || onlyIfUnliked) {
      setHeartBurst(true);
      setTimeout(() => setHeartBurst(false), 650);
    }
  };

  if (!story) {
    return (
      <div className="h-screen bg-[#14110F] text-white flex flex-col items-center justify-center p-6">
        <p>Story expired or unavailable.</p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-4 px-5 py-2.5 rounded-full bg-[var(--primary)] text-[#221C18] font-semibold cursor-pointer"
        >
          Back home
        </button>
      </div>
    );
  }

  return (
    <div className="h-screen overflow-hidden bg-[#14110F] text-white flex flex-col relative select-none">
      {/* Progress bars */}
      <div className="flex gap-1.5 px-3 pt-3 z-20 shrink-0">
        {stories.map((st, i) => (
          <div
            key={st.id}
            className="h-1 flex-1 rounded-full bg-white/30 overflow-hidden"
          >
            <div
              className="h-full bg-white transition-all duration-100"
              style={{
                width:
                  i < idx ? '100%' : i === idx ? `${progress}%` : '0%',
              }}
            />
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 z-20 shrink-0">
        <button
          type="button"
          onClick={() => navigate(`/pet/${story.petId}`)}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <Avatar src={liveStoryAvatar} alt={story.petName} size={36} />
          <div>
            <div className="font-semibold text-[14px] hover:underline">
              {story.petHandle}
            </div>
            <div className="text-[11px] text-white/70">
              {story.createdAt} · {story.expiresAt}
            </div>
          </div>
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={paused ? 'Resume story' : 'Pause story'}
            onClick={() => setPaused((p) => !p)}
            className="w-10 h-10 rounded-full bg-black/40 flex items-center justify-center cursor-pointer"
          >
            {paused ? <Play size={18} /> : <Pause size={18} />}
          </button>
          <button
            type="button"
            aria-label="Close story"
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-black/40 flex items-center justify-center cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Story media (hold to pause, double-tap to like, tap left/right to navigate) */}
      <div
        onDoubleClick={() => triggerLike(true)}
        onPointerDown={() => setPaused(true)}
        onPointerUp={() => setPaused(false)}
        onPointerCancel={() => setPaused(false)}
        className="flex-1 min-h-0 relative flex items-center justify-center overflow-hidden mx-2 rounded-[20px]"
        style={{ backgroundColor: story.bgColor }}
      >
        {story.mediaType === 'video' ? (
          <video
            src={story.mediaUrl}
            autoPlay
            playsInline
            muted
            loop
            className="w-full h-full object-cover"
          />
        ) : (
          <img
            src={story.mediaUrl}
            alt={story.caption}
            className="w-full h-full object-cover"
          />
        )}
        <button
          type="button"
          aria-label="Previous story"
          onClick={() => idx > 0 && setIdx(idx - 1)}
          className="absolute inset-y-0 left-0 w-1/3 cursor-pointer bg-transparent border-0"
        />
        <button
          type="button"
          aria-label="Next story"
          onClick={() =>
            idx < stories.length - 1 ? setIdx(idx + 1) : navigate(-1)
          }
          className="absolute inset-y-0 right-0 w-1/3 cursor-pointer bg-transparent border-0"
        />

        <AnimatePresence>
          {heartBurst && (
            <motion.div
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1.35, opacity: 1 }}
              exit={{ scale: 1.7, opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              <Heart
                size={84}
                fill="#FF5A66"
                className="text-[#FF5A66] drop-shadow-xl"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {story.caption && (
          <div className="absolute bottom-4 inset-x-4 bg-black/55 backdrop-blur-sm rounded-[14px] px-4 py-2.5 text-[14px] pointer-events-none">
            {story.caption}
          </div>
        )}
      </div>

      {/* Reply + Instagram-style Like Heart bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!reply.trim()) return;
          showToast(`Replied to ${story.petHandle}`, 'success');
          setReply('');
        }}
        className="p-4 flex items-center gap-2 shrink-0"
      >
        <div className="flex-1">
          <Input
            placeholder={`Reply to ${story.petName}...`}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            className="bg-white/15 border-white/20 text-white placeholder:text-white/60"
          />
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 1.25 }}
          aria-label={story.likedByMe ? 'Unlike story' : 'Like story'}
          onClick={() => triggerLike(false)}
          className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center cursor-pointer shrink-0"
        >
          <Heart
            size={22}
            fill={story.likedByMe ? '#FF5A66' : 'none'}
            className={story.likedByMe ? 'text-[#FF5A66]' : 'text-white'}
          />
        </motion.button>
        <button
          type="submit"
          aria-label="Send reply"
          className="w-12 h-12 rounded-full bg-[var(--primary)] text-[#221C18] flex items-center justify-center cursor-pointer shrink-0"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
