import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Film,
  Image as ImageIcon,
  Plus,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { Button, Chip, IconButton, Input } from '../../../components/ui';
import { compressImage, validateVideoDuration } from '../../../lib/media';
import { useAppStore } from '../../../store/useAppStore';

const FILTERS = [
  { name: 'Original', css: '' },
  { name: 'Warm', css: 'sepia-[.2] saturate-125' },
  { name: 'Crisp', css: 'contrast-110 brightness-105' },
  { name: 'B&W', css: 'grayscale' },
];

const MAX_MEDIA = 4;

interface DraftMedia {
  url: string;
  mediaType: 'image' | 'video';
}

export function CreateScreen() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialType = params.get('type') === 'story' ? 'story' : null;

  const owner = useAppStore((s) => s.owner);
  const pets = useAppStore((s) => s.pets);
  const activePetId = useAppStore((s) => s.activePetId);
  const addPost = useAppStore((s) => s.addPost);
  const addStory = useAppStore((s) => s.addStory);
  const showToast = useAppStore((s) => s.showToast);

  const [kind, setKind] = useState<'post' | 'reel' | 'story' | null>(initialType);
  const [stage, setStage] = useState<'pick' | 'details'>('pick');
  const [postAsPet, setPostAsPet] = useState(false);
  const [selectedPetId, setSelectedPetId] = useState(activePetId);
  const [isStray, setIsStray] = useState(false);
  const [openForAdoption, setOpenForAdoption] = useState(false);
  const [mediaItems, setMediaItems] = useState<DraftMedia[]>([]);
  const [previewIdx, setPreviewIdx] = useState(0);
  const [crop, setCrop] = useState<'1:1' | '4:5'>('4:5');
  const [filterIdx, setFilterIdx] = useState(0);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [tagsInput, setTagsInput] = useState('');

  const pet = pets.find((p) => p.id === selectedPetId) || pets[0];
  const activeMedia = mediaItems[previewIdx] || mediaItems[0];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    const maxItems = kind === 'story' ? 1 : MAX_MEDIA;
    const remaining = maxItems - mediaItems.length;
    if (kind !== 'story' && remaining <= 0) {
      showToast(`Maximum ${MAX_MEDIA} images or videos allowed`, 'alert');
      return;
    }

    const toProcess = kind === 'story' ? [files[0]] : files.slice(0, remaining);
    const added: DraftMedia[] = [];

    for (const file of toProcess) {
      if (file.type.startsWith('video/')) {
        const res = await validateVideoDuration(file, 60);
        if (!res.valid) {
          showToast(
            `${file.name} exceeds 60s video limit (${res.duration}s)`,
            'alert'
          );
          continue;
        }
        added.push({ url: res.url, mediaType: 'video' });
      } else {
        try {
          const compressed = await compressImage(file, 1600);
          added.push({ url: compressed.dataUrl, mediaType: 'image' });
        } catch {
          showToast(`Could not read ${file.name}`, 'alert');
        }
      }
    }

    if (added.length === 0) return;

    if (kind === 'story') {
      setMediaItems([added[0]]);
      setPreviewIdx(0);
    } else {
      setMediaItems((prev) => {
        const next = [...prev, ...added].slice(0, MAX_MEDIA);
        setPreviewIdx(next.length - 1);
        return next;
      });
    }
  };

  const handlePublish = () => {
    if (mediaItems.length === 0 || !activeMedia) {
      showToast('Please select a photo or video first', 'alert');
      return;
    }

    const authorId = postAsPet && pet ? pet.id : owner.uid;
    const authorHandle = postAsPet && pet ? pet.handle : owner.username;
    const authorName = postAsPet && pet ? pet.name : owner.name;
    const authorAvatar = postAsPet && pet ? pet.avatar : owner.photo;
    const authorSpecies = postAsPet && pet ? pet.species : 'Other';
    const authorAccent = postAsPet && pet ? pet.accentBg : '#E9C9A8';

    if (kind === 'story') {
      addStory({
        id: `st_${Date.now()}`,
        petId: authorId,
        petHandle: authorHandle,
        petName: authorName,
        avatar: authorAvatar,
        ringColor: '#F26B2C',
        bgColor: authorAccent,
        mediaUrl: activeMedia.url,
        mediaType: activeMedia.mediaType,
        caption: '',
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
      petId: authorId,
      ownerId: owner.uid,
      petHandle: authorHandle,
      petName: authorName,
      petAvatar: authorAvatar,
      species: authorSpecies,
      location: location.trim() || owner.city,
      type: kind === 'reel' ? 'reel' : 'post',
      media: mediaItems.map((m) => ({
        url: m.url,
        mediaType: m.mediaType,
        alt: caption.trim() || `${authorName} post`,
        bgColor: authorAccent,
      })),
      isStray,
      openForAdoption,
      caption: caption.trim(),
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

  const handleBack = () => {
    if (kind && stage === 'details') {
      setStage('pick');
      return;
    }
    if (kind && !initialType) {
      setKind(null);
      setMediaItems([]);
      setStage('pick');
      return;
    }
    navigate(-1);
  };

  return (
    <div className="flex flex-col gap-4 p-4 pb-8 min-h-screen">
      {/* Instagram-style top bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <IconButton aria-label="Back" onClick={handleBack}>
            <ArrowLeft size={20} />
          </IconButton>
          <h1 className="font-heading font-extrabold text-[20px]">
            {!kind
              ? 'Create'
              : kind === 'story'
              ? 'New story'
              : kind === 'reel'
              ? 'New reel'
              : 'New post'}
          </h1>
        </div>

        {kind && stage === 'pick' && mediaItems.length > 0 && (
          <button
            type="button"
            onClick={() => setStage('details')}
            className="min-h-[44px] px-4 rounded-full bg-[var(--primary)] text-[#221C18] font-semibold text-[14px] cursor-pointer"
          >
            Next
          </button>
        )}

        {kind && stage === 'details' && (
          <button
            type="button"
            onClick={handlePublish}
            className="min-h-[44px] px-4 rounded-full bg-[var(--primary)] text-[#221C18] font-semibold text-[14px] cursor-pointer"
          >
            Share
          </button>
        )}
      </div>

      {!kind ? (
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              setKind('post');
              setStage('pick');
              setMediaItems([]);
            }}
            className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 flex flex-col items-start gap-2 text-left cursor-pointer hover:border-[var(--primary)]"
          >
            <ImageIcon size={26} className="text-[var(--primary-text)]" />
            <div className="font-heading font-extrabold text-[17px]">Post</div>
            <div className="text-[12px] text-[var(--muted)]">
              Up to 4 photos or videos
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setKind('reel');
              setStage('pick');
              setMediaItems([]);
            }}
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
            onClick={() => {
              setKind('story');
              setStage('pick');
              setMediaItems([]);
            }}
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
      ) : stage === 'pick' ? (
        <div className="flex flex-col gap-4 flex-1">
          {mediaItems.length === 0 ? (
            <div className="flex-1 min-h-[360px] rounded-[20px] border-2 border-dashed border-[var(--border-strong)] bg-[var(--surface)] flex flex-col items-center justify-center gap-4 p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-[var(--surface-subtle)] flex items-center justify-center text-[var(--primary-text)]">
                <Upload size={28} />
              </div>
              <div>
                <div className="font-heading font-extrabold text-[18px]">
                  Select {kind === 'story' ? 'a photo or video' : 'photos or videos'}
                </div>
                <p className="text-[13px] text-[var(--muted)] mt-1">
                  {kind === 'story'
                    ? 'Choose 1 photo or video (max 60s) from your device'
                    : `Choose up to ${MAX_MEDIA} photos or videos (max 60s each)`}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2.5">
                <label className="min-h-[44px] px-5 rounded-full bg-[var(--primary)] text-[#221C18] font-semibold text-[14px] inline-flex items-center gap-2 cursor-pointer">
                  <ImageIcon size={17} /> Choose from gallery
                  <input
                    type="file"
                    accept={kind === 'reel' ? 'video/*,image/*' : 'image/*,video/*'}
                    multiple={kind !== 'story'}
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                <label className="min-h-[44px] px-5 rounded-full bg-[var(--surface)] border border-[var(--border-strong)] text-[var(--text)] font-semibold text-[14px] inline-flex items-center gap-2 cursor-pointer">
                  <Camera size={17} /> Camera
                  <input
                    type="file"
                    accept="image/*,video/*"
                    capture="environment"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          ) : (
            <>
              {/* Live Instagram-style Preview */}
              <div
                className={`w-full rounded-[16px] overflow-hidden bg-[#14110F] ${
                  crop === '1:1' ? 'aspect-square' : 'aspect-[4/5]'
                }`}
              >
                {activeMedia.mediaType === 'video' ? (
                  <video
                    src={activeMedia.url}
                    controls
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={activeMedia.url}
                    alt="Preview"
                    className={`w-full h-full object-cover ${FILTERS[filterIdx].css}`}
                  />
                )}
              </div>

              {/* Aspect & Filter bar */}
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                <Chip active={crop === '1:1'} onClick={() => setCrop('1:1')}>
                  1:1
                </Chip>
                <Chip active={crop === '4:5'} onClick={() => setCrop('4:5')}>
                  4:5
                </Chip>
                {activeMedia.mediaType === 'image' &&
                  FILTERS.map((f, i) => (
                    <Chip
                      key={f.name}
                      active={filterIdx === i}
                      onClick={() => setFilterIdx(i)}
                    >
                      {f.name}
                    </Chip>
                  ))}
              </div>

              {/* Selected thumbnails + add more (up to 4) */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {mediaItems.map((m, idx) => (
                  <div
                    key={`${m.url.slice(0, 28)}_${idx}`}
                    className={`relative w-16 h-16 rounded-[12px] overflow-hidden border-2 shrink-0 ${
                      idx === previewIdx
                        ? 'border-[var(--primary)]'
                        : 'border-[var(--border)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setPreviewIdx(idx)}
                      className="w-full h-full cursor-pointer"
                    >
                      {m.mediaType === 'video' ? (
                        <div className="w-full h-full bg-[#221C18] text-white flex items-center justify-center">
                          <Film size={20} />
                        </div>
                      ) : (
                        <img
                          src={m.url}
                          alt={`Selected ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove item ${idx + 1}`}
                      onClick={() => {
                        setMediaItems((prev) =>
                          prev.filter((_, i) => i !== idx)
                        );
                        setPreviewIdx(0);
                      }}
                      className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                    >
                      <X size={11} />
                    </button>
                  </div>
                ))}

                {kind !== 'story' && mediaItems.length < MAX_MEDIA && (
                  <label className="w-16 h-16 rounded-[12px] border-2 border-dashed border-[var(--border-strong)] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-[var(--muted)] cursor-pointer shrink-0 hover:border-[var(--primary)]">
                    <Plus size={18} className="text-[var(--primary-text)]" />
                    <span>
                      {mediaItems.length}/{MAX_MEDIA}
                    </span>
                    <input
                      type="file"
                      accept="image/*,video/*"
                      multiple
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              <div className="mt-auto">
                <Button fullWidth onClick={() => setStage('details')}>
                  Next
                </Button>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4 flex-1">
          {/* Preview header */}
          <div className="flex gap-3 items-center bg-[var(--surface)] rounded-[16px] p-3 border border-[var(--border)]">
            <div className="w-16 h-16 rounded-[10px] overflow-hidden bg-[#14110F] shrink-0">
              {activeMedia?.mediaType === 'video' ? (
                <div className="w-full h-full flex items-center justify-center text-white">
                  <Film size={22} />
                </div>
              ) : (
                <img
                  src={activeMedia?.url}
                  alt="Thumbnail"
                  className={`w-full h-full object-cover ${FILTERS[filterIdx].css}`}
                />
              )}
            </div>
            <div className="text-[13px] text-[var(--muted)]">
              {kind === 'story'
                ? 'Ready to share to your 24h story.'
                : `${mediaItems.length} ${mediaItems.length === 1 ? 'item' : 'items'} selected`}
            </div>
          </div>

          {/* Separate caption writing for posts/reels only */}
          {kind !== 'story' && (
            <div className="flex flex-col gap-1.5">
              <label className="text-[14px] font-semibold">Caption</label>
              <textarea
                rows={3}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write a caption for your post..."
                className="w-full rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface)] p-3 text-[14px] text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] resize-none"
              />
            </div>
          )}

          {/* Optional: Post as a pet? */}
          <div className="bg-[var(--surface)] rounded-[14px] p-3.5 border border-[var(--border)] flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[14px] font-semibold">
                Post as a pet? (optional)
              </span>
              <div className="flex gap-2">
                <Chip active={!postAsPet} onClick={() => setPostAsPet(false)}>
                  No
                </Chip>
                <Chip active={postAsPet} onClick={() => setPostAsPet(true)}>
                  Yes
                </Chip>
              </div>
            </div>

            {postAsPet && (
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-[var(--muted)]">
                  Select pet name
                </label>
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
            )}
          </div>

          {/* Stray / Open for adoption */}
          {kind !== 'story' && (
            <div className="bg-[var(--surface)] rounded-[14px] p-3.5 border border-[var(--border)] flex flex-col gap-2">
              <span className="text-[14px] font-semibold">
                Animal status (optional)
              </span>
              <div className="flex flex-wrap gap-2">
                <Chip active={isStray} onClick={() => setIsStray((v) => !v)}>
                  Stray animal
                </Chip>
                <Chip
                  active={openForAdoption}
                  onClick={() => setOpenForAdoption((v) => !v)}
                >
                  Open for adoption
                </Chip>
              </div>
            </div>
          )}

          {kind !== 'story' && (
            <>
              <Input
                label="Add location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Salt Lake, Kolkata"
              />
              <Input
                label="Tags"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="#pets #adopt"
              />
            </>
          )}

          <div className="mt-auto pt-2">
            <Button fullWidth onClick={handlePublish}>
              Share
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
