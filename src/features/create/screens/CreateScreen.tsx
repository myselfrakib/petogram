import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Film,
  Image as ImageIcon,
  Sparkles,
} from 'lucide-react';
import { Button, Chip, IconButton, Input } from '../../../components/ui';
import { compressImage } from '../../../lib/media';
import { useAppStore } from '../../../store/useAppStore';

const PRESET_PHOTOS = [
  'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&auto=format&fit=crop',
];

const FILTERS = [
  { name: 'Original', css: '' },
  { name: 'Warm', css: 'sepia-[.2] saturate-125' },
  { name: 'Crisp', css: 'contrast-110 brightness-105' },
  { name: 'B&W', css: 'grayscale' },
];

export function CreateScreen() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialType = params.get('type') === 'story' ? 'story' : null;

  const pets = useAppStore((s) => s.pets);
  const activePetId = useAppStore((s) => s.activePetId);
  const addPost = useAppStore((s) => s.addPost);
  const addStory = useAppStore((s) => s.addStory);
  const showToast = useAppStore((s) => s.showToast);

  const [kind, setKind] = useState<'post' | 'reel' | 'story' | null>(initialType);
  const [selectedPetId, setSelectedPetId] = useState(activePetId);
  const [photoUrl, setPhotoUrl] = useState(PRESET_PHOTOS[0]);
  const [crop, setCrop] = useState<'1:1' | '4:5'>('4:5');
  const [filterIdx, setFilterIdx] = useState(0);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('Salt Lake, Kolkata');
  const [tagsInput, setTagsInput] = useState('#kolkatapets');

  const pet = pets.find((p) => p.id === selectedPetId) || pets[0];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file, 1600);
      setPhotoUrl(compressed.dataUrl);
      showToast(`Compressed to ${compressed.width}×${compressed.height}`);
    } catch {
      showToast('Could not read selected image', 'alert');
    }
  };

  const handlePublish = () => {
    if (!pet) return;
    if (kind === 'story') {
      addStory({
        id: `st_${Date.now()}`,
        petId: pet.id,
        petHandle: pet.handle,
        petName: pet.name,
        avatar: pet.avatar,
        ringColor: '#F26B2C',
        bgColor: pet.accentBg,
        mediaUrl: photoUrl,
        caption: caption || `${pet.name} shared a moment`,
        createdAt: 'Just now',
        expiresAt: '24h left',
      });
      showToast('Story published (expires in 24h)', 'success');
      navigate('/');
      return;
    }

    const tags = tagsInput
      .split(/\s+/)
      .filter(Boolean)
      .map((t) => (t.startsWith('#') ? t : `#${t}`));

    addPost({
      id: `post_${Date.now()}`,
      petId: pet.id,
      ownerId: pet.ownerId,
      petHandle: pet.handle,
      petName: pet.name,
      petAvatar: pet.avatar,
      species: pet.species,
      location,
      type: kind === 'reel' ? 'reel' : 'post',
      media: [
        {
          url: photoUrl,
          alt: caption || `${pet.name} photo`,
          bgColor: pet.accentBg,
        },
      ],
      caption: caption || `Another great day with ${pet.name}!`,
      tags,
      likeCount: 0,
      commentCount: 0,
      createdAt: 'Just now',
      comments: [],
    });

    showToast(
      kind === 'reel' ? 'Reel uploaded!' : 'Post shared to feed!',
      'success'
    );
    navigate('/');
  };

  return (
    <div className="flex flex-col gap-4 p-4 pb-8">
      <div className="flex items-center gap-3">
        <IconButton aria-label="Back" onClick={() => navigate(-1)}>
          <ArrowLeft size={20} />
        </IconButton>
        <h1 className="font-heading font-extrabold text-[22px]">Create</h1>
      </div>

      {!kind ? (
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={() => setKind('post')}
            className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 flex flex-col items-start gap-2 text-left cursor-pointer hover:border-[var(--primary)]"
          >
            <ImageIcon size={26} className="text-[var(--primary-text)]" />
            <div className="font-heading font-extrabold text-[17px]">Post</div>
            <div className="text-[12px] text-[var(--muted)]">
              Photos &amp; carousels
            </div>
          </button>

          <button
            type="button"
            onClick={() => setKind('reel')}
            className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 flex flex-col items-start gap-2 text-left cursor-pointer hover:border-[var(--primary)]"
          >
            <Film size={26} className="text-[var(--primary-text)]" />
            <div className="font-heading font-extrabold text-[17px]">Reel</div>
            <div className="text-[12px] text-[var(--muted)]">
              Up to 60s vertical video
            </div>
          </button>

          <button
            type="button"
            onClick={() => setKind('story')}
            className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 flex flex-col items-start gap-2 text-left cursor-pointer hover:border-[var(--primary)]"
          >
            <Sparkles size={26} className="text-[var(--primary-text)]" />
            <div className="font-heading font-extrabold text-[17px]">Story</div>
            <div className="text-[12px] text-[var(--muted)]">
              Disappears after 24 h
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/lost/new')}
            className="bg-[var(--alert)]/10 border border-[var(--alert)]/40 rounded-[16px] p-5 flex flex-col items-start gap-2 text-left cursor-pointer"
          >
            <AlertTriangle size={26} className="text-[var(--alert)]" />
            <div className="font-heading font-extrabold text-[17px] text-[var(--alert)]">
              Lost pet
            </div>
            <div className="text-[12px] text-[var(--muted)]">
              Send nearby alert
            </div>
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Preview */}
          <div
            className={`w-full rounded-[16px] overflow-hidden bg-[var(--surface-subtle)] ${
              crop === '1:1' ? 'aspect-square' : 'aspect-[4/5]'
            }`}
          >
            <img
              src={photoUrl}
              alt="Preview"
              className={`w-full h-full object-cover ${FILTERS[filterIdx].css}`}
            />
          </div>

          {/* Upload or pick preset */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <label className="min-h-[44px] px-4 rounded-full bg-[var(--surface)] border border-[var(--border-strong)] flex items-center gap-2 text-[13px] font-semibold cursor-pointer shrink-0">
              <Camera size={16} /> Choose photo
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            {PRESET_PHOTOS.map((url, i) => (
              <button
                key={url}
                type="button"
                onClick={() => setPhotoUrl(url)}
                className={`w-11 h-11 rounded-[10px] overflow-hidden border-2 shrink-0 cursor-pointer ${
                  photoUrl === url
                    ? 'border-[var(--primary)]'
                    : 'border-transparent'
                }`}
              >
                <img
                  src={url}
                  alt={`Sample ${i + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>

          {/* Crop & Filter */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            <Chip active={crop === '1:1'} onClick={() => setCrop('1:1')}>
              Crop 1:1
            </Chip>
            <Chip active={crop === '4:5'} onClick={() => setCrop('4:5')}>
              Crop 4:5
            </Chip>
            {FILTERS.map((f, i) => (
              <Chip
                key={f.name}
                active={filterIdx === i}
                onClick={() => setFilterIdx(i)}
              >
                {f.name}
              </Chip>
            ))}
          </div>

          {/* Which pet */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[14px] font-semibold">Post as pet</label>
            <select
              value={selectedPetId}
              onChange={(e) => setSelectedPetId(e.target.value)}
              className="min-h-[48px] rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-[14px]"
            >
              {pets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (@{p.handle})
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Caption"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write something cute..."
          />

          {kind !== 'story' && (
            <>
              <Input
                label="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              <Input
                label="Tags"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
              />
            </>
          )}

          <div className="grid grid-cols-2 gap-2 pt-2">
            <Button variant="outline" onClick={() => setKind(null)}>
              Change type
            </Button>
            <Button onClick={handlePublish}>Share</Button>
          </div>
        </div>
      )}
    </div>
  );
}

