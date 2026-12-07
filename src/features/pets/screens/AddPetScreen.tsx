import { useState } from 'react';
import { ArrowLeft, Camera } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Button, IconButton, Input } from '../../../components/ui';
import { compressImage } from '../../../lib/media';
import { useAppStore } from '../../../store/useAppStore';
import type { Species } from '../../../types';

function calculateAgeText(dobStr: string): string {
  if (!dobStr) return 'Age not set';
  const birth = new Date(dobStr);
  const now = new Date();
  if (Number.isNaN(birth.getTime()) || birth > now) return 'Age not set';

  let months =
    (now.getFullYear() - birth.getFullYear()) * 12 +
    (now.getMonth() - birth.getMonth());
  if (now.getDate() < birth.getDate()) months -= 1;

  if (months < 1) {
    const days = Math.max(
      1,
      Math.floor((now.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24))
    );
    return days < 7 ? `${days}d` : `${Math.floor(days / 7)} wk${days >= 14 ? 's' : ''}`;
  }
  if (months < 12) {
    return `${months} ${months === 1 ? 'month' : 'months'}`;
  }
  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  if (remMonths === 0) {
    return `${years} ${years === 1 ? 'year' : 'years'}`;
  }
  return `${years} yr${years > 1 ? 's' : ''} ${remMonths} mo${remMonths > 1 ? 's' : ''}`;
}

export function AddPetScreen() {
  const navigate = useNavigate();
  const owner = useAppStore((s) => s.owner);
  const addPet = useAppStore((s) => s.addPet);
  const showToast = useAppStore((s) => s.showToast);

  const [avatar, setAvatar] = useState('');
  const [name, setName] = useState('');
  const [species, setSpecies] = useState<Species>('Dog');
  const [sex, setSex] = useState<'Male' | 'Female'>('Male');
  const [breed, setBreed] = useState('');
  const [dob, setDob] = useState('');
  const [colour, setColour] = useState('');
  const [marks, setMarks] = useState('');
  const [vaccinated, setVaccinated] = useState(true);
  const [vaccinationDate, setVaccinationDate] = useState('');
  const [bio, setBio] = useState('');

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(now.getDate()).padStart(2, '0')}`;

  const handlePhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressImage(file, 1600);
      setAvatar(compressed.dataUrl);
    } catch {
      showToast('Could not read selected photo', 'alert');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (dob && dob > todayStr) {
      showToast('Birth date cannot be in the future', 'alert');
      return;
    }
    if (vaccinated && vaccinationDate && vaccinationDate > todayStr) {
      showToast('Last vaccination date cannot be in the future', 'alert');
      return;
    }

    addPet({
      id: `pet_${Date.now()}`,
      ownerId: owner.uid,
      ownerName: owner.name,
      handle: name.trim().toLowerCase().replace(/\s+/g, '_'),
      name: name.trim(),
      species,
      breed: breed.trim() || 'Indie',
      sex,
      dob: dob || undefined,
      ageText: calculateAgeText(dob),
      colour: colour.trim() || 'Not specified',
      marks: marks.trim() || undefined,
      vaccinated,
      vaccinationDate: vaccinated && vaccinationDate ? vaccinationDate : undefined,
      bio: bio.trim(),
      city: owner.city,
      avatar,
      accentBg: '#E9C9A8',
      postsCount: 0,
      followersCount: 0,
      followingCount: 0,
      highlights: [],
    });

    showToast(`${name.trim()} added to your profile!`, 'success');
    navigate('/profile');
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 p-4 pb-8 min-h-screen">
      <div className="flex items-center gap-3">
        <IconButton aria-label="Back" onClick={() => navigate(-1)}>
          <ArrowLeft size={20} />
        </IconButton>
        <h1 className="font-heading font-extrabold text-[22px]">Add a pet</h1>
      </div>

      {/* Pet photo */}
      <div className="flex items-center gap-3.5 pt-1">
        <Avatar src={avatar} alt={name || 'Pet'} size={68} />
        <div className="flex flex-col gap-1">
          <label className="min-h-[44px] px-4 rounded-full bg-[var(--surface)] border border-[var(--border-strong)] text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer">
            <Camera size={16} />{' '}
            {avatar ? 'Change photo' : 'Upload photo (optional)'}
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoPick}
              className="hidden"
            />
          </label>
          {avatar && (
            <button
              type="button"
              onClick={() => setAvatar('')}
              className="text-left text-[12px] text-[var(--muted)] underline cursor-pointer"
            >
              Remove photo
            </button>
          )}
        </div>
      </div>

      <Input
        label="Pet name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Bruno"
        required
      />

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-[14px] font-semibold">Species</label>
          <select
            value={species}
            onChange={(e) => setSpecies(e.target.value as Species)}
            className="min-h-[48px] rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-[14px]"
          >
            {(['Dog', 'Cat', 'Bird', 'Fish', 'Rabbit', 'Other'] as Species[]).map(
              (sp) => (
                <option key={sp} value={sp}>
                  {sp}
                </option>
              )
            )}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[14px] font-semibold">Sex</label>
          <select
            value={sex}
            onChange={(e) => setSex(e.target.value as 'Male' | 'Female')}
            className="min-h-[48px] rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-[14px]"
          >
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>
      </div>

      <Input
        label="Breed (optional)"
        value={breed}
        onChange={(e) => setBreed(e.target.value)}
        placeholder="e.g. Labrador, Indie"
      />

      <div className="flex flex-col gap-1.5">
        <Input
          label="Birth date (optional)"
          type="date"
          max={todayStr}
          value={dob}
          onChange={(e) => setDob(e.target.value)}
          error={
            dob && dob > todayStr
              ? 'Birth date cannot be in the future'
              : undefined
          }
        />
        {dob && dob <= todayStr && (
          <span className="text-[12px] font-semibold text-[var(--primary-text)]">
            Age: {calculateAgeText(dob)}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Colour (optional)"
          value={colour}
          onChange={(e) => setColour(e.target.value)}
          placeholder="e.g. Golden brown"
        />
        <Input
          label="Marks (optional)"
          value={marks}
          onChange={(e) => setMarks(e.target.value)}
          placeholder="e.g. White paws"
        />
      </div>

      <div className="bg-[var(--surface)] rounded-[14px] p-3.5 border border-[var(--border)] flex flex-col gap-2.5">
        <label className="flex items-center gap-2.5 min-h-[36px] cursor-pointer">
          <input
            type="checkbox"
            checked={vaccinated}
            onChange={(e) => setVaccinated(e.target.checked)}
            className="w-4 h-4 accent-[var(--primary)]"
          />
          <span className="text-[14px] font-semibold">Vaccinated</span>
        </label>

        {vaccinated && (
          <Input
            label="Last vaccination date (optional)"
            type="date"
            max={todayStr}
            value={vaccinationDate}
            onChange={(e) => setVaccinationDate(e.target.value)}
            error={
              vaccinationDate && vaccinationDate > todayStr
                ? 'Last vaccination date cannot be in the future'
                : undefined
            }
          />
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[14px] font-semibold">Bio / notes (optional)</label>
        <textarea
          rows={2}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Personality, favourite treats, allergies..."
          className="w-full rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface)] p-3 text-[14px] text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        />
      </div>

      <div className="mt-auto pt-2">
        <Button type="submit" fullWidth disabled={!name.trim()}>
          Save pet to profile
        </Button>
      </div>
    </form>
  );
}

