import { useState } from 'react';
import { PawPrint, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { TopBar } from '../../../components/layout/TopBar';
import { ListStateGate, StoryRing } from '../../../components/ui';
import { useAppStore } from '../../../store/useAppStore';
import { PostCard } from '../components/PostCard';

export function HomeScreen() {
  const navigate = useNavigate();
  const owner = useAppStore((s) => s.owner);
  const pets = useAppStore((s) => s.pets);
  const stories = useAppStore((s) => s.stories);
  const posts = useAppStore((s) => s.posts);
  const blockedHandles = useAppStore((s) => s.blockedHandles);
  const mutedHandles = useAppStore((s) => s.mutedHandles);
  const lostAlerts = useAppStore((s) => s.lostAlerts);
  const dismissedBannerAlertId = useAppStore((s) => s.dismissedBannerAlertId);
  const dismissBanner = useAppStore((s) => s.dismissBanner);

  const [loading] = useState(false);

  const visiblePosts = posts.filter(
    (p) =>
      !blockedHandles.includes(p.petHandle) &&
      !mutedHandles.includes(p.petHandle)
  );

  const nearestAlert = lostAlerts.find((a) => a.status === 'lost');
  const showBanner =
    nearestAlert && dismissedBannerAlertId !== nearestAlert.id;

  return (
    <div className="flex flex-col pb-4">
      <TopBar />

      {/* Stories row */}
      <div className="flex gap-3.5 px-4 py-2 overflow-x-auto no-scrollbar">
        <StoryRing
          isAdd
          label="Your story"
          onClick={() => navigate('/create?type=story')}
        />
        {stories.map((st) => {
          const liveAvatar =
            st.petId === owner.uid
              ? owner.photo
              : pets.find((p) => p.id === st.petId)?.avatar ?? st.avatar;
          return (
            <StoryRing
              key={st.id}
              src={liveAvatar}
              label={st.petName}
              viewed={st.viewed}
              onClick={() => navigate(`/stories/${st.id}`)}
            />
          );
        })}
      </div>

      {/* Lost nearby banner */}
      {showBanner && nearestAlert && (
        <div className="mx-4 my-2 rounded-[16px] bg-[var(--alert)] text-white px-3.5 py-3 flex items-center justify-between gap-2 shadow-sm">
          <button
            type="button"
            onClick={() => navigate(`/lost/${nearestAlert.id}`)}
            className="text-left flex-1 text-[13px] cursor-pointer"
          >
            <b>Lost nearby:</b> {nearestAlert.petName},{' '}
            {nearestAlert.breed.toLowerCase()}, 1.2 km
          </button>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate(`/lost/${nearestAlert.id}`)}
              className="font-semibold text-[13px] underline cursor-pointer"
            >
              View
            </button>
            <button
              type="button"
              aria-label="Dismiss alert banner"
              onClick={() => dismissBanner(nearestAlert.id)}
              className="w-7 h-7 rounded-full hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Feed */}
      <div className="px-4 flex flex-col gap-3 mt-1">
        <ListStateGate
          loading={loading}
          empty={visiblePosts.length === 0}
          emptyProps={{
            icon: <PawPrint size={24} />,
            title: 'Your feed is quiet',
            description: 'Follow pets in Explore or share your pet’s first moment.',
            actionLabel: 'Explore pets',
            onAction: () => navigate('/explore'),
          }}
        >
          {visiblePosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </ListStateGate>
      </div>
    </div>
  );
}

