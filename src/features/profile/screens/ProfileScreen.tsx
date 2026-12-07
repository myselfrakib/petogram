import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import {
  Camera,
  ChevronDown,
  Menu,
  Plus,
  QrCode,
  Share2,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Avatar,
  BottomSheet,
  Button,
  EmptyState,
  IconButton,
  Input,
} from '../../../components/ui';
import { db } from '../../../lib/firebase';
import { compressImage } from '../../../lib/media';
import { shareContent } from '../../../lib/native';
import { useAppStore } from '../../../store/useAppStore';
import type { PetProfile } from '../../../types';

export function ProfileScreen() {
  const { petId } = useParams();
  const navigate = useNavigate();

  const pets = useAppStore((s) => s.pets);
  const activePetId = useAppStore((s) => s.activePetId);
  const setActivePet = useAppStore((s) => s.setActivePet);
  const updatePet = useAppStore((s) => s.updatePet);
  const addPet = useAppStore((s) => s.addPet);
  const posts = useAppStore((s) => s.posts);
  const owner = useAppStore((s) => s.owner);
  const followedHandles = useAppStore((s) => s.followedHandles);
  const toggleFollow = useAppStore((s) => s.toggleFollow);
  const startChatWith = useAppStore((s) => s.startChatWith);
  const showToast = useAppStore((s) => s.showToast);

  const [remotePet, setRemotePet] = useState<PetProfile | null>(null);
  const localPet =
    pets.find((p) => p.id === (petId || activePetId)) ||
    (!petId ? pets[0] : undefined);

  useEffect(() => {
    if (!petId || localPet) {
      setRemotePet(null);
      return;
    }
    const unsub = onSnapshot(
      doc(db, 'pets', petId),
      (snap) => {
        if (snap.exists()) {
          setRemotePet({ ...(snap.data() as PetProfile), id: snap.id });
        } else {
          setRemotePet(null);
        }
      },
      () => {}
    );
    return () => unsub();
  }, [petId, localPet]);

  const viewedPet = localPet || remotePet;
  const isOwn = viewedPet?.ownerId === owner.uid;

  const [tab, setTab] = useState<'Posts' | 'Reels' | 'Tagged'>('Posts');
  const [switchOpen, setSwitchOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [addPetOpen, setAddPetOpen] = useState(false);

  const [editName, setEditName] = useState(viewedPet?.name || '');
  const [editBio, setEditBio] = useState(viewedPet?.bio || '');
  const [editAvatar, setEditAvatar] = useState(viewedPet?.avatar || '');

  const [newPetName, setNewPetName] = useState('');
  const [newPetBreed, setNewPetBreed] = useState('');
  const [newPetAvatar, setNewPetAvatar] = useState('');

  const handlePickPhoto = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onDone: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressImage(file, 1600);
      onDone(compressed.dataUrl);
    } catch {
      showToast('Could not read selected photo', 'alert');
    }
  };

  if (!viewedPet) {
    return (
      <div className="flex flex-col pb-4">
        <header className="flex items-center justify-between px-4 py-3">
          <div className="font-heading font-extrabold text-[20px]">
            @{owner.username || 'profile'}
          </div>
          <div className="flex items-center gap-1.5">
            <IconButton
              tone="primary"
              aria-label="Create"
              onClick={() => navigate('/create')}
            >
              <Plus size={22} strokeWidth={2.5} />
            </IconButton>
            <IconButton
              tone="surface"
              aria-label="Settings menu"
              onClick={() => navigate('/settings')}
            >
              <Menu size={20} />
            </IconButton>
          </div>
        </header>

        <div className="p-4">
          <EmptyState
            title="No pet profiles yet"
            description="Add your pet to start sharing photos, stories, and health records."
            actionLabel="+ Add a pet"
            onAction={() => setAddPetOpen(true)}
          />
        </div>

        <BottomSheet
          open={addPetOpen}
          onClose={() => setAddPetOpen(false)}
          title="Add a pet"
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <Avatar
                src={newPetAvatar}
                alt={newPetName || 'Pet'}
                size={56}
              />
              <label className="min-h-[44px] px-4 rounded-full bg-[var(--surface-subtle)] text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer">
                <Camera size={16} /> Upload photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handlePickPhoto(e, setNewPetAvatar)}
                  className="hidden"
                />
              </label>
            </div>
            <Input
              label="Pet name"
              value={newPetName}
              onChange={(e) => setNewPetName(e.target.value)}
              placeholder="e.g. Coco"
            />
            <Input
              label="Breed"
              value={newPetBreed}
              onChange={(e) => setNewPetBreed(e.target.value)}
              placeholder="e.g. Beagle"
            />
            <Button
              fullWidth
              disabled={!newPetName.trim()}
              onClick={() => {
                addPet({
                  id: `pet_${Date.now()}`,
                  ownerId: owner.uid,
                  ownerName: owner.name,
                  handle: newPetName.trim().toLowerCase().replace(/\s+/g, '_'),
                  name: newPetName.trim(),
                  species: 'Dog',
                  breed: newPetBreed || 'Indie',
                  sex: 'Male',
                  ageText: '1 year',
                  colour: 'Brown',
                  vaccinated: true,
                  bio: 'New to Petogram!',
                  city: owner.city,
                  avatar: newPetAvatar,
                  accentBg: '#F0D58C',
                  postsCount: 0,
                  followersCount: 0,
                  followingCount: 0,
                  highlights: [],
                });
                showToast(`${newPetName.trim()} added!`, 'success');
                setNewPetName('');
                setNewPetBreed('');
                setNewPetAvatar('');
                setAddPetOpen(false);
              }}
            >
              Create pet profile
            </Button>
          </div>
        </BottomSheet>
      </div>
    );
  }

  const petPosts = posts.filter((p) => p.petId === viewedPet.id);
  const gridItems =
    tab === 'Posts'
      ? petPosts.filter((p) => p.type === 'post')
      : tab === 'Reels'
      ? petPosts.filter((p) => p.type === 'reel')
      : posts.slice(0, 2);

  const isFollowing = followedHandles.includes(viewedPet.handle);

  return (
    <div className="flex flex-col pb-4">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3">
        <button
          type="button"
          onClick={() => isOwn && setSwitchOpen(true)}
          className="min-h-[44px] flex items-center gap-1 font-heading font-extrabold text-[20px] cursor-pointer"
        >
          <span>{viewedPet.handle}</span>
          {isOwn && <ChevronDown size={18} />}
        </button>

        <div className="flex items-center gap-1.5">
          <IconButton
            tone="primary"
            aria-label="Create"
            onClick={() => navigate('/create')}
          >
            <Plus size={22} strokeWidth={2.5} />
          </IconButton>
          <IconButton
            tone="surface"
            aria-label="Settings menu"
            onClick={() => navigate('/settings')}
          >
            <Menu size={20} />
          </IconButton>
        </div>
      </header>

      {/* Avatar & Counts */}
      <div className="flex items-center gap-5 px-4 py-1">
        <div className="w-[84px] h-[84px] rounded-full p-[3px] border-[3px] border-[var(--primary)] shrink-0">
          <Avatar
            src={viewedPet.avatar}
            alt={viewedPet.name}
            size={72}
            bgColor={viewedPet.accentBg}
          />
        </div>
        <div className="flex-1 grid grid-cols-3 text-center">
          <div>
            <div className="font-heading font-extrabold text-[20px]">
              {petPosts.length}
            </div>
            <div className="text-[13px]">Posts</div>
          </div>
          <div>
            <div className="font-heading font-extrabold text-[20px]">
              {viewedPet.followersCount}
            </div>
            <div className="text-[13px]">Followers</div>
          </div>
          <div>
            <div className="font-heading font-extrabold text-[20px]">
              {viewedPet.followingCount}
            </div>
            <div className="text-[13px]">Following</div>
          </div>
        </div>
      </div>

      {/* Bio */}
      <div className="px-4 py-3 text-[14px] leading-relaxed">
        <div className="font-bold">{viewedPet.name}</div>
        <div className="text-[var(--muted)]">
          {viewedPet.breed} · {viewedPet.sex} · {viewedPet.ageText}
        </div>
        <div>{viewedPet.bio}</div>
        <div className="text-[var(--muted)]">
          Pet parent: {viewedPet.ownerName} · {viewedPet.city}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-3 gap-2 px-4">
        {isOwn ? (
          <Button
            variant="secondary"
            onClick={() => {
              setEditName(viewedPet.name);
              setEditBio(viewedPet.bio);
              setEditAvatar(viewedPet.avatar);
              setEditOpen(true);
            }}
          >
            Edit profile
          </Button>
        ) : (
          <Button
            variant={isFollowing ? 'secondary' : 'primary'}
            onClick={() => toggleFollow(viewedPet.handle)}
          >
            {isFollowing ? 'Following' : 'Follow'}
          </Button>
        )}

        {isOwn ? (
          <Button
            variant="secondary"
            onClick={async () => {
              const ok = await shareContent({
                title: `${viewedPet.name} on Petogram`,
                text: `Follow @${viewedPet.handle} on Petogram!`,
              });
              if (ok) showToast('Profile link copied');
            }}
          >
            <Share2 size={15} /> Share
          </Button>
        ) : (
          <Button
            variant="secondary"
            onClick={() => {
              const chatId = startChatWith(
                viewedPet.name,
                viewedPet.handle,
                viewedPet.avatar
              );
              navigate(`/inbox/${chatId}`);
            }}
          >
            Message
          </Button>
        )}

        <Button variant="secondary" onClick={() => setQrOpen(true)}>
          <QrCode size={15} /> QR tag
        </Button>
      </div>

      {/* Highlights */}
      <div className="flex gap-4 px-4 py-4 overflow-x-auto no-scrollbar">
        {viewedPet.highlights.map((h) => (
          <div key={h.id} className="flex flex-col items-center gap-1 shrink-0">
            <div
              style={{ backgroundColor: h.color }}
              className="w-[54px] h-[54px] rounded-full border-2 border-[var(--border-strong)]"
            />
            <span className="text-[12px]">{h.title}</span>
          </div>
        ))}
        {isOwn && (
          <button
            type="button"
            onClick={() => showToast('Create highlight coming soon')}
            className="flex flex-col items-center gap-1 shrink-0 cursor-pointer"
          >
            <div className="w-[54px] h-[54px] rounded-full border-2 border-dashed border-[var(--muted)] flex items-center justify-center text-[20px]">
              +
            </div>
            <span className="text-[12px]">New</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 border-t border-[var(--border)]">
        {(['Posts', 'Reels', 'Tagged'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`h-[44px] font-semibold text-[14px] border-b-[3px] transition-colors cursor-pointer ${
              tab === t
                ? 'border-[var(--primary)] text-[var(--text)]'
                : 'border-transparent text-[var(--muted)]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-3 gap-[3px] pt-[3px]">
        {gridItems.length === 0 ? (
          <div className="col-span-3 py-10 text-center text-[var(--muted)] text-[14px]">
            No {tab.toLowerCase()} yet.
          </div>
        ) : (
          gridItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(`/p/${item.id}`)}
              style={{ backgroundColor: item.media[0]?.bgColor || '#E9C9A8' }}
              className="aspect-square overflow-hidden cursor-pointer"
            >
              <img
                src={item.media[0]?.url}
                alt={item.caption}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </button>
          ))
        )}
      </div>

      {/* Switch Pet Sheet */}
      <BottomSheet
        open={switchOpen}
        onClose={() => setSwitchOpen(false)}
        title="Switch pet profile"
      >
        <div className="flex flex-col gap-2">
          {pets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setActivePet(p.id);
                setSwitchOpen(false);
                navigate('/profile');
              }}
              className={`flex items-center gap-3 p-3 rounded-[14px] border text-left cursor-pointer ${
                p.id === viewedPet.id
                  ? 'border-[var(--primary)] bg-[var(--primary)]/10'
                  : 'border-[var(--border)]'
              }`}
            >
              <Avatar src={p.avatar} alt={p.name} size={44} />
              <div className="flex-1">
                <div className="font-semibold">{p.name}</div>
                <div className="text-[12px] text-[var(--muted)]">
                  @{p.handle} · {p.breed}
                </div>
              </div>
              {p.id === viewedPet.id && (
                <span className="text-[12px] font-semibold text-[var(--primary-text)]">
                  Active
                </span>
              )}
            </button>
          ))}
          <Button
            variant="outline"
            fullWidth
            onClick={() => {
              setSwitchOpen(false);
              setAddPetOpen(true);
            }}
          >
            + Add another pet
          </Button>
        </div>
      </BottomSheet>

      {/* QR Tag Sheet */}
      <BottomSheet
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        title={`${viewedPet.name}’s QR Pet Tag`}
      >
        <div className="flex flex-col items-center gap-3 text-center py-2">
          <div className="p-4 rounded-[20px] bg-white border border-[var(--border-strong)]">
            <QrCode size={150} className="text-[#221C18]" />
          </div>
          <div className="font-heading font-extrabold text-[18px]">
            @{viewedPet.handle}
          </div>
          <p className="text-[13px] text-[var(--muted)] max-w-[280px]">
            Anyone scanning this collar tag can view {viewedPet.name}’s profile
            and reach {viewedPet.ownerName} via masked calling or Petogram chat
            without exposing your personal phone number.
          </p>
          <Button
            fullWidth
            onClick={() => {
              showToast('QR tag saved for printing', 'success');
              setQrOpen(false);
            }}
          >
            Download collar tag
          </Button>
        </div>
      </BottomSheet>

      {/* Edit Profile Sheet */}
      <BottomSheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit pet profile"
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Avatar
              src={editAvatar || viewedPet.avatar}
              alt={editName || viewedPet.name}
              size={56}
            />
            <label className="min-h-[44px] px-4 rounded-full bg-[var(--surface-subtle)] text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer">
              <Camera size={16} /> Change photo
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handlePickPhoto(e, setEditAvatar)}
                className="hidden"
              />
            </label>
          </div>
          <Input
            label="Pet name"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
          />
          <Input
            label="Bio"
            value={editBio}
            onChange={(e) => setEditBio(e.target.value)}
          />
          <Button
            fullWidth
            onClick={() => {
              updatePet(viewedPet.id, {
                name: editName.trim() || viewedPet.name,
                bio: editBio.trim(),
                avatar: editAvatar || viewedPet.avatar,
              });
              showToast('Profile updated', 'success');
              setEditOpen(false);
            }}
          >
            Save changes
          </Button>
        </div>
      </BottomSheet>

      {/* Add Pet Sheet */}
      <BottomSheet
        open={addPetOpen}
        onClose={() => setAddPetOpen(false)}
        title="Add a pet"
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Avatar
              src={newPetAvatar}
              alt={newPetName || 'Pet'}
              size={56}
            />
            <label className="min-h-[44px] px-4 rounded-full bg-[var(--surface-subtle)] text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer">
              <Camera size={16} /> Upload photo
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handlePickPhoto(e, setNewPetAvatar)}
                className="hidden"
              />
            </label>
          </div>
          <Input
            label="Pet name"
            value={newPetName}
            onChange={(e) => setNewPetName(e.target.value)}
            placeholder="e.g. Coco"
          />
          <Input
            label="Breed"
            value={newPetBreed}
            onChange={(e) => setNewPetBreed(e.target.value)}
            placeholder="e.g. Beagle"
          />
          <Button
            fullWidth
            disabled={!newPetName.trim()}
            onClick={() => {
              addPet({
                id: `pet_${Date.now()}`,
                ownerId: owner.uid,
                ownerName: owner.name,
                handle: newPetName.trim().toLowerCase().replace(/\s+/g, '_'),
                name: newPetName.trim(),
                species: 'Dog',
                breed: newPetBreed || 'Indie',
                sex: 'Male',
                ageText: '1 year',
                colour: 'Brown',
                vaccinated: true,
                bio: 'New to Petogram!',
                city: owner.city,
                avatar: newPetAvatar,
                accentBg: '#F0D58C',
                postsCount: 0,
                followersCount: 0,
                followingCount: 0,
                highlights: [],
              });
              showToast(`${newPetName.trim()} added!`, 'success');
              setNewPetName('');
              setNewPetBreed('');
              setNewPetAvatar('');
              setAddPetOpen(false);
            }}
          >
            Create pet profile
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}

