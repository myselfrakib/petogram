import { useState } from 'react';
import { ArrowLeft, Camera } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Button, IconButton, Input } from '../../../components/ui';
import { compressImage } from '../../../lib/media';
import { useAppStore } from '../../../store/useAppStore';

export function EditProfileScreen() {
  const navigate = useNavigate();
  const owner = useAppStore((s) => s.owner);
  const updateOwner = useAppStore((s) => s.updateOwner);
  const showToast = useAppStore((s) => s.showToast);

  const [name, setName] = useState(owner.name);
  const [username, setUsername] = useState(owner.username);
  const [bio, setBio] = useState(owner.bio || '');
  const [city, setCity] = useState(owner.city);
  const [photo, setPhoto] = useState(owner.photo);

  const handlePhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressImage(file, 1600);
      setPhoto(compressed.dataUrl);
    } catch {
      showToast('Could not read selected photo', 'alert');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateOwner({
      name: name.trim() || owner.name,
      username: username.trim() || owner.username,
      bio: bio.trim(),
      city: city.trim() || owner.city,
      photo,
    });
    showToast('Profile updated', 'success');
    navigate('/profile');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3.5 p-4 pb-8 min-h-screen"
    >
      <div className="flex items-center gap-3">
        <IconButton aria-label="Back" onClick={() => navigate(-1)}>
          <ArrowLeft size={20} />
        </IconButton>
        <h1 className="font-heading font-extrabold text-[22px]">
          Edit profile
        </h1>
      </div>

      <div className="flex items-center gap-3.5 pt-1">
        <Avatar src={photo} alt={name || 'Profile'} size={68} />
        <div className="flex flex-col gap-1">
          <label className="min-h-[44px] px-4 rounded-full bg-[var(--surface)] border border-[var(--border-strong)] text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer">
            <Camera size={16} /> {photo ? 'Change photo' : 'Upload photo'}
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoPick}
              className="hidden"
            />
          </label>
          {photo && (
            <button
              type="button"
              onClick={() => setPhoto('')}
              className="text-left text-[12px] text-[var(--muted)] underline cursor-pointer"
            >
              Remove photo
            </button>
          )}
        </div>
      </div>

      <Input
        label="Your name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />

      <Input
        label="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        required
      />

      <div className="flex flex-col gap-1.5">
        <label className="text-[14px] font-semibold">Bio</label>
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="About you and your pets..."
          className="w-full rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface)] p-3 text-[14px] text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        />
      </div>

      <Input
        label="City"
        value={city}
        onChange={(e) => setCity(e.target.value)}
      />

      <div className="mt-auto pt-2">
        <Button type="submit" fullWidth>
          Save changes
        </Button>
      </div>
    </form>
  );
}
