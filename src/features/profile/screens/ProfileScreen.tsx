import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import {
  Camera,
  Edit3,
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
  const updatePet = useAppStore((s) => s.updatePet);
  const addPet = useAppStore((s) => s.addPet);
  const posts = useAppStore((s) => s.posts);
  const owner = useAppStore((s) => s.owner);
  const updateOwner = useAppStore((s) => s.updateOwner);
  const followedHandles = useAppStore((s) => s.followedHandles);
  const toggleFollow = useAppStore((s) => s.toggleFollow);
  const startChatWith = useAppStore((s) => s.startChatWith);
  const showToast = useAppStore((s) => s.showToast);

  const [remotePet, setRemotePet] = useState<PetProfile | null>(null);
  const localPet = petId ? pets.find((p) => p.id === petId) : undefined;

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

  const viewedExternalPet = petId ? localPet || remotePet : null;
  const isExternalView = Boolean(
    viewedExternalPet && viewedExternalPet.ownerId !== owner.uid
  );

  const [tab, setTab] = useState<'Posts' | 'Reels' | 'Tagged'>('Posts');
  const [qrOpen, setQrOpen] = useState(false);
  const [editOwnerOpen, setEditOwnerOpen] = useState(false);
  const [editingPet, setEditingPet] = useState<PetProfile | null>(null);
  const [addPetOpen, setAddPetOpen] = useState(false);

  const [ownerNameInput, setOwnerNameInput] = useState(owner.name);
  const [ownerBioInput, setOwnerBioInput] = useState(owner.bio || '');
  const [ownerCityInput, setOwnerCityInput] = useState(owner.city);
  const [ownerPhotoInput, setOwnerPhotoInput] = useState(owner.photo);

  const [editPetName, setEditPetName] = useState('');
  const [editPetBreed, setEditPetBreed] = useState('');
  const [editPetBio, setEditPetBio] = useState('');
  const [editPetAvatar, setEditPetAvatar] = useState('');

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

  // External pet profile view (e.g. clicking another user's pet in feed)
  if (isExternalView && viewedExternalPet) {
    const extPosts = posts.filter((p) => p.petId === viewedExternalPet.id);
    const extGrid =
      tab === 'Posts'
        ? extPosts.filter((p) => p.type === 'post')
        : tab === 'Reels'
        ? extPosts.filter((p) => p.type === 'reel')
        : [];
    const isFollowing = followedHandles.includes(viewedExternalPet.handle);

    return (
      <div className="flex flex-col pb-4">
        <header className="flex items-center justify-between px-4 py-3">
          <div className="font-heading font-extrabold text-[20px]">
            @{viewedExternalPet.handle}
          </div>
          <IconButton
            tone="surface"
            aria-label="Settings menu"
            onClick={() => navigate('/settings')}
          >
            <Menu size={20} />
          </IconButton>
        </header>

        <div className="flex items-center gap-5 px-4 py-1">
          <div className="w-[84px] h-[84px] rounded-full p-[3px] border-[3px] border-[var(--primary)] shrink-0">
            <Avatar
              src={viewedExternalPet.avatar}
              alt={viewedExternalPet.name}
              size={72}
              bgColor={viewedExternalPet.accentBg}
            />
          </div>
          <div className="flex-1 grid grid-cols-3 text-center">
            <div>
              <div className="font-heading font-extrabold text-[20px]">
                {extPosts.length}
              </div>
              <div className="text-[13px]">Posts</div>
            </div>
            <div>
              <div className="font-heading font-extrabold text-[20px]">
                {viewedExternalPet.followersCount}
              </div>
              <div className="text-[13px]">Followers</div>
            </div>
            <div>
              <div className="font-heading font-extrabold text-[20px]">
                {viewedExternalPet.followingCount}
              </div>
              <div className="text-[13px]">Following</div>
            </div>
          </div>
        </div>

        <div className="px-4 py-3 text-[14px] leading-relaxed">
          <div className="font-bold">{viewedExternalPet.name}</div>
          <div className="text-[var(--muted)]">
            {viewedExternalPet.breed} · {viewedExternalPet.sex} ·{' '}
            {viewedExternalPet.ageText}
          </div>
          <div>{viewedExternalPet.bio}</div>
          <div className="text-[var(--muted)]">
            Pet parent: {viewedExternalPet.ownerName} · {viewedExternalPet.city}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 px-4 pb-3">
          <Button
            variant={isFollowing ? 'secondary' : 'primary'}
            onClick={() => toggleFollow(viewedExternalPet.handle)}
          >
            {isFollowing ? 'Following' : 'Follow'}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              const chatId = startChatWith(
                viewedExternalPet.name,
                viewedExternalPet.handle,
                viewedExternalPet.avatar
              );
              navigate(`/inbox/${chatId}`);
            }}
          >
            Message
          </Button>
          <Button variant="secondary" onClick={() => setQrOpen(true)}>
            <QrCode size={15} /> QR tag
          </Button>
        </div>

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

        <div className="grid grid-cols-3 gap-[3px] pt-[3px]">
          {extGrid.length === 0 ? (
            <div className="col-span-3 py-10 text-center text-[var(--muted)] text-[14px]">
              No {tab.toLowerCase()} yet.
            </div>
          ) : (
            extGrid.map((item) => (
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
      </div>
    );
  }

  // Unified Owner Profile showing ALL pets together
  const myPetIds = new Set(pets.map((p) => p.id));
  const myPosts = posts.filter(
    (p) => p.ownerId === owner.uid || myPetIds.has(p.petId)
  );
  const gridItems =
    tab === 'Posts'
      ? myPosts.filter((p) => p.type === 'post')
      : tab === 'Reels'
      ? myPosts.filter((p) => p.type === 'reel')
      : posts.filter((p) => p.savedByMe);

  const totalFollowers = pets.reduce((sum, p) => sum + (p.followersCount || 0), 0);
  const totalFollowing = pets.reduce((sum, p) => sum + (p.followingCount || 0), 0);

  return (
    <div className="flex flex-col pb-4">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3">
        <div className="font-heading font-extrabold text-[20px] truncate">
          @{owner.username || 'petogram'}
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

      {/* Owner Avatar & Unified Counts */}
      <div className="flex items-center gap-5 px-4 py-1">
        <div className="w-[84px] h-[84px] rounded-full p-[3px] border-[3px] border-[var(--primary)] shrink-0">
          <Avatar
            src={owner.photo}
            alt={owner.name || 'Owner'}
            size={72}
          />
        </div>
        <div className="flex-1 grid grid-cols-3 text-center">
          <div>
            <div className="font-heading font-extrabold text-[20px]">
              {myPosts.length}
            </div>
            <div className="text-[13px]">Posts</div>
          </div>
          <div>
            <div className="font-heading font-extrabold text-[20px]">
              {totalFollowers}
            </div>
            <div className="text-[13px]">Followers</div>
          </div>
          <div>
            <div className="font-heading font-extrabold text-[20px]">
              {totalFollowing}
            </div>
            <div className="text-[13px]">Following</div>
          </div>
        </div>
      </div>

      {/* Owner Info */}
      <div className="px-4 py-3 text-[14px] leading-relaxed">
        <div className="font-bold">{owner.name || 'Pet Parent'}</div>
        {owner.bio && <div className="mt-0.5">{owner.bio}</div>}
        <div className="text-[var(--muted)]">
          {owner.city || 'Kolkata'} · {pets.length}{' '}
          {pets.length === 1 ? 'pet' : 'pets'}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-3 gap-2 px-4">
        <Button
          variant="secondary"
          onClick={() => {
            setOwnerNameInput(owner.name);
            setOwnerBioInput(owner.bio || '');
            setOwnerCityInput(owner.city);
            setOwnerPhotoInput(owner.photo);
            setEditOwnerOpen(true);
          }}
        >
          Edit profile
        </Button>
        <Button
          variant="secondary"
          onClick={async () => {
            const ok = await shareContent({
              title: `${owner.name} on Petogram`,
              text: `Follow @${owner.username} on Petogram!`,
            });
            if (ok) showToast('Profile link copied');
          }}
        >
          <Share2 size={15} /> Share
        </Button>
        <Button variant="secondary" onClick={() => setQrOpen(true)}>
          <QrCode size={15} /> QR tag
        </Button>
      </div>

      {/* ALL PETS IN ONE PROFILE */}
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-heading font-extrabold text-[16px]">
            My Pets ({pets.length})
          </h2>
          <button
            type="button"
            onClick={() => setAddPetOpen(true)}
            className="min-h-[36px] px-3 rounded-full bg-[var(--primary)] text-[#221C18] text-[12px] font-semibold cursor-pointer"
          >
            + Add pet
          </button>
        </div>

        {pets.length === 0 ? (
          <div className="bg-[var(--surface)] rounded-[14px] p-4 border border-dashed border-[var(--border-strong)] text-center text-[13px] text-[var(--muted)]">
            No pets added yet. Tap <b>+ Add pet</b> to list your pets here.
          </div>
        ) : (
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {pets.map((p) => (
              <div
                key={p.id}
                className="min-w-[165px] max-w-[180px] bg-[var(--surface)] rounded-[14px] p-2.5 border border-[var(--border)] flex flex-col gap-1.5 shrink-0"
              >
                <div className="flex items-center gap-2.5">
                  <Avatar
                    src={p.avatar}
                    alt={p.name}
                    size={42}
                    bgColor={p.accentBg}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-[14px] truncate">
                      {p.name}
                    </div>
                    <div className="text-[11px] text-[var(--muted)] truncate">
                      {p.breed}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Edit ${p.name}`}
                    onClick={() => {
                      setEditingPet(p);
                      setEditPetName(p.name);
                      setEditPetBreed(p.breed);
                      setEditPetBio(p.bio);
                      setEditPetAvatar(p.avatar);
                    }}
                    className="w-8 h-8 rounded-full hover:bg-[var(--surface-subtle)] flex items-center justify-center text-[var(--muted)] cursor-pointer shrink-0"
                  >
                    <Edit3 size={14} />
                  </button>
                </div>
                <div className="text-[11px] text-[var(--muted)] truncate">
                  {p.species} · {p.sex} · {p.ageText}
                </div>
              </div>
            ))}
          </div>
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

      {/* Unified Grid */}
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

      {/* QR Tag Sheet */}
      <BottomSheet
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        title={`@${owner.username || 'petogram'}’s QR Tag`}
      >
        <div className="flex flex-col items-center gap-3 text-center py-2">
          <div className="p-4 rounded-[20px] bg-white border border-[var(--border-strong)]">
            <QrCode size={150} className="text-[#221C18]" />
          </div>
          <div className="font-heading font-extrabold text-[18px]">
            {owner.name} · {pets.map((p) => p.name).join(', ') || 'Petogram'}
          </div>
          <p className="text-[13px] text-[var(--muted)] max-w-[280px]">
            Anyone scanning this collar tag can view your profile and reach{' '}
            {owner.name} via masked calling or Petogram chat without exposing
            your personal phone number.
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

      {/* Edit Owner Profile Sheet */}
      <BottomSheet
        open={editOwnerOpen}
        onClose={() => setEditOwnerOpen(false)}
        title="Edit profile"
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Avatar
              src={ownerPhotoInput || owner.photo}
              alt={ownerNameInput || 'Owner'}
              size={56}
            />
            <label className="min-h-[44px] px-4 rounded-full bg-[var(--surface-subtle)] text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer">
              <Camera size={16} /> Change photo
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handlePickPhoto(e, setOwnerPhotoInput)}
                className="hidden"
              />
            </label>
          </div>
          <Input
            label="Your name"
            value={ownerNameInput}
            onChange={(e) => setOwnerNameInput(e.target.value)}
          />
          <Input
            label="Bio"
            value={ownerBioInput}
            onChange={(e) => setOwnerBioInput(e.target.value)}
            placeholder="About you and your pets..."
          />
          <Input
            label="City"
            value={ownerCityInput}
            onChange={(e) => setOwnerCityInput(e.target.value)}
          />
          <Button
            fullWidth
            onClick={() => {
              updateOwner({
                name: ownerNameInput.trim() || owner.name,
                bio: ownerBioInput.trim(),
                city: ownerCityInput.trim() || owner.city,
                photo: ownerPhotoInput,
              });
              showToast('Profile updated', 'success');
              setEditOwnerOpen(false);
            }}
          >
            Save changes
          </Button>
        </div>
      </BottomSheet>

      {/* Edit Pet Sheet */}
      <BottomSheet
        open={Boolean(editingPet)}
        onClose={() => setEditingPet(null)}
        title={`Edit ${editingPet?.name || 'pet'}`}
      >
        {editingPet && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <Avatar
                src={editPetAvatar || editingPet.avatar}
                alt={editPetName || editingPet.name}
                size={56}
              />
              <label className="min-h-[44px] px-4 rounded-full bg-[var(--surface-subtle)] text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer">
                <Camera size={16} /> Change photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handlePickPhoto(e, setEditPetAvatar)}
                  className="hidden"
                />
              </label>
            </div>
            <Input
              label="Pet name"
              value={editPetName}
              onChange={(e) => setEditPetName(e.target.value)}
            />
            <Input
              label="Breed"
              value={editPetBreed}
              onChange={(e) => setEditPetBreed(e.target.value)}
            />
            <Input
              label="Bio"
              value={editPetBio}
              onChange={(e) => setEditPetBio(e.target.value)}
            />
            <Button
              fullWidth
              onClick={() => {
                updatePet(editingPet.id, {
                  name: editPetName.trim() || editingPet.name,
                  breed: editPetBreed.trim() || editingPet.breed,
                  bio: editPetBio.trim(),
                  avatar: editPetAvatar || editingPet.avatar,
                });
                showToast('Pet updated', 'success');
                setEditingPet(null);
              }}
            >
              Save changes
            </Button>
          </div>
        )}
      </BottomSheet>

      {/* Add Pet Sheet */}
      <BottomSheet
        open={addPetOpen}
        onClose={() => setAddPetOpen(false)}
        title="Add a pet"
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Avatar src={newPetAvatar} alt={newPetName || 'Pet'} size={56} />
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
            Add pet to profile
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
