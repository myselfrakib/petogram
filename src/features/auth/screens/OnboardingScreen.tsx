import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Camera, CheckCircle2, MapPin } from 'lucide-react';
import { Avatar, Button, Input } from '../../../components/ui';
import { auth } from '../../../lib/firebase';
import { compressImage } from '../../../lib/media';
import { useAppStore } from '../../../store/useAppStore';
import type { Species } from '../../../types';

const TAKEN_USERNAMES = ['admin', 'petogram', 'support'];

export function OnboardingScreen() {
  const navigate = useNavigate();
  const owner = useAppStore((s) => s.owner);
  const updateOwner = useAppStore((s) => s.updateOwner);
  const addPet = useAppStore((s) => s.addPet);
  const showToast = useAppStore((s) => s.showToast);

  const [step, setStep] = useState<'owner' | 'pet' | 'permissions'>('owner');

  const [ownerName, setOwnerName] = useState(
    auth.currentUser?.displayName || ''
  );
  const [username, setUsername] = useState('');
  const [ownerPhoto, setOwnerPhoto] = useState('');
  const [ownerBio, setOwnerBio] = useState('');
  const [city, setCity] = useState('Kolkata');

  const [petName, setPetName] = useState('');
  const [petPhoto, setPetPhoto] = useState('');
  const [species, setSpecies] = useState<Species>('Dog');
  const [breed, setBreed] = useState('');
  const [sex, setSex] = useState<'Male' | 'Female'>('Male');
  const [colour, setColour] = useState('');
  const [vaccinated, setVaccinated] = useState(true);

  const isUsernameFree =
    username.trim().length >= 3 &&
    !TAKEN_USERNAMES.includes(username.trim().toLowerCase());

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

  const handleSaveOwner = () => {
    if (!isUsernameFree) return;
    updateOwner({
      uid: auth.currentUser?.uid || owner.uid,
      name: ownerName.trim(),
      username: username.trim(),
      photo: ownerPhoto,
      bio: ownerBio.trim(),
      city: city.trim() || 'Kolkata',
      phone: auth.currentUser?.phoneNumber || owner.phone,
    });
    setStep('pet');
  };

  const handleAddPet = (addAnother: boolean) => {
    if (petName.trim()) {
      addPet({
        id: `pet_${Date.now()}`,
        ownerId: auth.currentUser?.uid || owner.uid,
        ownerName: ownerName.trim() || owner.name,
        handle: petName.trim().toLowerCase().replace(/\s+/g, '_'),
        name: petName.trim(),
        species,
        breed: breed || 'Indie',
        sex,
        ageText: '1 year',
        colour: colour || 'Brown',
        vaccinated,
        bio: `${breed || species} in ${city}`,
        city,
        avatar: petPhoto,
        accentBg: '#E9C9A8',
        postsCount: 0,
        followersCount: 0,
        followingCount: 0,
        highlights: [],
      });
      showToast(`${petName.trim()} added!`, 'success');
    }
    if (addAnother) {
      setPetName('');
      setPetPhoto('');
      setBreed('');
      setColour('');
    } else {
      setStep('permissions');
    }
  };

  return (
    <div className="min-h-screen flex flex-col gap-4 p-6 bg-[var(--bg)]">
      <div className="text-[12px] font-semibold text-[var(--muted)]">
        Onboarding ·{' '}
        {step === 'owner'
          ? 'Step 1 of 3: Your profile'
          : step === 'pet'
          ? 'Step 2 of 3: Add a pet'
          : 'Step 3 of 3: Alerts & Location'}
      </div>

      {step === 'owner' && (
        <div className="flex flex-col gap-3.5 flex-1">
          <h1 className="font-heading font-extrabold text-[26px]">
            Create your profile
          </h1>

          <div className="flex items-center gap-3.5">
            <Avatar
              src={ownerPhoto}
              alt={ownerName || 'Profile'}
              size={64}
            />
            <div className="flex flex-col gap-1">
              <label className="min-h-[40px] px-4 rounded-full bg-[var(--surface)] border border-[var(--border-strong)] text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer">
                <Camera size={15} />{' '}
                {ownerPhoto ? 'Change photo' : 'Upload photo (optional)'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handlePickPhoto(e, setOwnerPhoto)}
                  className="hidden"
                />
              </label>
              {ownerPhoto && (
                <button
                  type="button"
                  onClick={() => setOwnerPhoto('')}
                  className="text-left text-[12px] text-[var(--muted)] underline cursor-pointer"
                >
                  Remove photo
                </button>
              )}
            </div>
          </div>

          <Input
            label="Your name"
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            placeholder="e.g. Rakib"
          />
          <div>
            <Input
              label="Unique username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. rakib_kolkata"
            />
            <div className="mt-1 text-[12px] flex items-center gap-1">
              {isUsernameFree ? (
                <span className="text-[var(--success)] flex items-center gap-1 font-medium">
                  <CheckCircle2 size={14} /> @{username} is available
                </span>
              ) : (
                <span className="text-[var(--alert)] font-medium">
                  Enter at least 3 characters
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[14px] font-semibold text-[var(--text)]">
              Bio (optional)
            </label>
            <textarea
              rows={2}
              value={ownerBio}
              onChange={(e) => setOwnerBio(e.target.value)}
              placeholder="Tell neighbours a little about you and your pets..."
              className="w-full rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface)] p-3 text-[14px] text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>

          <Input
            label="City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <div className="mt-auto pt-2">
            <Button
              fullWidth
              disabled={!isUsernameFree || !ownerName.trim()}
              onClick={handleSaveOwner}
            >
              Continue
            </Button>
          </div>
        </div>
      )}

      {step === 'pet' && (
        <div className="flex flex-col gap-3 flex-1">
          <h1 className="font-heading font-extrabold text-[26px]">
            Create pet profile
          </h1>

          <div className="flex items-center gap-3.5">
            <Avatar src={petPhoto} alt={petName || 'Pet'} size={60} />
            <label className="min-h-[40px] px-4 rounded-full bg-[var(--surface)] border border-[var(--border-strong)] text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer">
              <Camera size={15} />{' '}
              {petPhoto ? 'Change pet photo' : 'Pet photo (optional)'}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handlePickPhoto(e, setPetPhoto)}
                className="hidden"
              />
            </label>
          </div>

          <Input
            label="Pet name"
            value={petName}
            onChange={(e) => setPetName(e.target.value)}
            placeholder="e.g. Bruno"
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
            label="Breed"
            value={breed}
            onChange={(e) => setBreed(e.target.value)}
            placeholder="e.g. Labrador"
          />
          <Input
            label="Colour & marks"
            value={colour}
            onChange={(e) => setColour(e.target.value)}
            placeholder="e.g. Golden cream, white chest patch"
          />
          <label className="flex items-center gap-2 min-h-[44px] cursor-pointer">
            <input
              type="checkbox"
              checked={vaccinated}
              onChange={(e) => setVaccinated(e.target.checked)}
              className="w-4 h-4 accent-[var(--primary)]"
            />
            <span className="text-[14px]">Up to date on vaccinations</span>
          </label>

          <div className="mt-auto flex flex-col gap-2">
            <Button
              fullWidth
              disabled={!petName.trim()}
              onClick={() => handleAddPet(false)}
            >
              Add pet
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                disabled={!petName.trim()}
                onClick={() => handleAddPet(true)}
              >
                Add another
              </Button>
              <Button
                variant="ghost"
                onClick={() => setStep('permissions')}
              >
                Skip for now
              </Button>
            </div>
          </div>
        </div>
      )}

      {step === 'permissions' && (
        <div className="flex flex-col gap-4 flex-1">
          <h1 className="font-heading font-extrabold text-[26px]">
            Help keep neighbourhood pets safe
          </h1>
          <div className="bg-[var(--surface)] rounded-[16px] p-4 flex gap-3 items-start border border-[var(--border)]">
            <div className="w-10 h-10 rounded-full bg-[var(--surface-subtle)] flex items-center justify-center shrink-0">
              <MapPin size={20} className="text-[var(--primary-text)]" />
            </div>
            <div>
              <div className="font-semibold">Approximate location</div>
              <p className="text-[13px] text-[var(--muted)]">
                Used to show lost pet alerts near you and nearby vets. Exact
                home addresses are never shared.
              </p>
            </div>
          </div>
          <div className="bg-[var(--surface)] rounded-[16px] p-4 flex gap-3 items-start border border-[var(--border)]">
            <div className="w-10 h-10 rounded-full bg-[var(--surface-subtle)] flex items-center justify-center shrink-0">
              <Bell size={20} className="text-[var(--alert)]" />
            </div>
            <div>
              <div className="font-semibold">Push alerts</div>
              <p className="text-[13px] text-[var(--muted)]">
                Get instant alerts when a pet goes missing inside your radius.
              </p>
            </div>
          </div>
          <div className="mt-auto flex flex-col gap-2">
            <Button
              fullWidth
              onClick={() => {
                showToast('Location & alerts enabled', 'success');
                navigate('/');
              }}
            >
              Allow location &amp; alerts
            </Button>
            <Button variant="ghost" fullWidth onClick={() => navigate('/')}>
              Not now
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
