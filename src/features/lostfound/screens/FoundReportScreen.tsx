import { useState } from 'react';
import { ArrowLeft, Camera } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, IconButton, Input } from '../../../components/ui';
import { compressImage } from '../../../lib/media';
import { getCurrentPosition } from '../../../lib/native';
import { useAppStore } from '../../../store/useAppStore';
import type { Species } from '../../../types';

export function FoundReportScreen() {
  const navigate = useNavigate();
  const owner = useAppStore((s) => s.owner);
  const addFoundReport = useAppStore((s) => s.addFoundReport);
  const showToast = useAppStore((s) => s.showToast);

  const [species, setSpecies] = useState<Species>('Dog');
  const [breedGuess, setBreedGuess] = useState('');
  const [place, setPlace] = useState('');
  const [wherePetIsNow, setWherePetIsNow] = useState('Safe with me');
  const [note, setNote] = useState('');
  const [photo, setPhoto] = useState('');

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

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    const pos = await getCurrentPosition();
    addFoundReport({
      id: `found_${Date.now()}`,
      reporterName: owner.name || owner.username || 'Finder',
      species,
      breedGuess: breedGuess.trim() || species,
      place: place.trim(),
      wherePetIsNow: wherePetIsNow.trim(),
      note: note.trim(),
      photo,
      lat: pos.lat,
      lng: pos.lng,
      createdAt: 'Just now',
    });
    showToast('Found report published!', 'success');
    navigate('/lost');
  };

  return (
    <form onSubmit={handlePublish} className="flex flex-col gap-3 p-4 min-h-screen">
      <div className="flex items-center gap-3">
        <IconButton aria-label="Back" onClick={() => navigate('/lost')}>
          <ArrowLeft size={20} />
        </IconButton>
        <h1 className="font-heading font-extrabold text-[22px]">
          Report a found pet
        </h1>
      </div>

      <div className="flex items-center gap-3">
        {photo && (
          <img
            src={photo}
            alt="Found pet"
            className="w-16 h-16 rounded-[12px] object-cover border border-[var(--border)]"
          />
        )}
        <label className="min-h-[44px] px-4 rounded-full bg-[var(--surface)] border border-[var(--border-strong)] text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer">
          <Camera size={16} /> {photo ? 'Change photo' : 'Upload photo'}
          <input
            type="file"
            accept="image/*"
            onChange={handlePhotoPick}
            className="hidden"
          />
        </label>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[14px] font-semibold">Species</label>
        <select
          value={species}
          onChange={(e) => setSpecies(e.target.value as Species)}
          className="min-h-[48px] rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-[14px]"
        >
          {(['Dog', 'Cat', 'Bird', 'Rabbit', 'Other'] as Species[]).map((sp) => (
            <option key={sp} value={sp}>
              {sp}
            </option>
          ))}
        </select>
      </div>

      <Input
        label="Breed or appearance"
        value={breedGuess}
        onChange={(e) => setBreedGuess(e.target.value)}
        placeholder="e.g. Brown beagle with red collar"
        required
      />
      <Input
        label="Where did you find them?"
        value={place}
        onChange={(e) => setPlace(e.target.value)}
        placeholder="Area or landmark"
        required
      />
      <Input
        label="Where is the pet right now?"
        value={wherePetIsNow}
        onChange={(e) => setWherePetIsNow(e.target.value)}
        required
      />
      <Input
        label="Notes"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Collar, injuries, temperament..."
      />

      <div className="mt-auto flex flex-col gap-2">
        <Button type="submit" fullWidth>
          Publish found report
        </Button>
      </div>
    </form>
  );
}
