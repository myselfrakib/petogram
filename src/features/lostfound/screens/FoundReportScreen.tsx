import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, IconButton, Input } from '../../../components/ui';
import { useAppStore } from '../../../store/useAppStore';
import type { Species } from '../../../types';

export function FoundReportScreen() {
  const navigate = useNavigate();
  const owner = useAppStore((s) => s.owner);
  const addFoundReport = useAppStore((s) => s.addFoundReport);
  const showToast = useAppStore((s) => s.showToast);

  const [species, setSpecies] = useState<Species>('Dog');
  const [breedGuess, setBreedGuess] = useState('');
  const [place, setPlace] = useState('Salt Lake, Kolkata');
  const [wherePetIsNow, setWherePetIsNow] = useState('Safe with me');
  const [note, setNote] = useState('');

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    addFoundReport({
      id: `found_${Date.now()}`,
      reporterName: owner.name,
      species,
      breedGuess: breedGuess || species,
      place,
      wherePetIsNow,
      note,
      photo:
        'https://images.unsplash.com/photo-1591160690555-5debfba289f0?w=800&auto=format&fit=crop',
      lat: 22.58,
      lng: 88.41,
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

