import { useState } from 'react';
import { ArrowLeft, Camera, LocateFixed, Plus, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, IconButton, Input } from '../../../components/ui';
import { encodeGeohash } from '../../../lib/geo';
import { compressImage } from '../../../lib/media';
import { getCurrentPosition } from '../../../lib/native';
import { useAppStore } from '../../../store/useAppStore';
import type { Species } from '../../../types';
import { MapView } from '../components/MapView';

const RADII: (1 | 2 | 5 | 10 | 25)[] = [1, 2, 5, 10, 25];
const MAX_PHOTOS = 4;

export function ReportLostScreen() {
  const navigate = useNavigate();
  const pets = useAppStore((s) => s.pets);
  const owner = useAppStore((s) => s.owner);
  const addLostAlert = useAppStore((s) => s.addLostAlert);
  const showToast = useAppStore((s) => s.showToast);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectionMode, setSelectionMode] = useState<'my_pet' | 'other'>(
    pets.length > 0 ? 'my_pet' : 'other'
  );
  const [petId, setPetId] = useState(pets[0]?.id || '');
  const [customName, setCustomName] = useState('');
  const [customSpecies, setCustomSpecies] = useState<Species>('Dog');
  const [customBreed, setCustomBreed] = useState('');
  const [customSex, setCustomSex] = useState<'Male' | 'Female'>('Male');
  const [customAge, setCustomAge] = useState('2 years');
  const [photos, setPhotos] = useState<string[]>(
    pets[0]?.avatar ? [pets[0].avatar] : []
  );

  const [pin, setPin] = useState({ lat: 22.5735, lng: 88.4331 });
  const [radiusKm, setRadiusKm] = useState<1 | 2 | 5 | 10 | 25>(5);
  const [lastSeenAt, setLastSeenAt] = useState('Today, 6:30 pm');
  const [approxLocation, setApproxLocation] = useState('Sector V, Salt Lake');
  const [collar, setCollar] = useState('Red collar');
  const [temperament, setTemperament] = useState('Friendly, responds to name');
  const [description, setDescription] = useState('');
  const [reward, setReward] = useState('3000');
  const [contactMode, setContactMode] = useState<'chat' | 'call' | 'both'>(
    'both'
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    owner.phone || '+91 98300 12345'
  );
  const [callNumber, setCallNumber] = useState(
    owner.phone || '+91 98300 12345'
  );

  const selectedPet = pets.find((p) => p.id === petId) || pets[0];
  const displayPetName =
    selectionMode === 'other'
      ? customName.trim() || 'this animal'
      : selectedPet?.name || 'your pet';

  const handleSelectMyPet = (id: string) => {
    setSelectionMode('my_pet');
    setPetId(id);
    const pet = pets.find((p) => p.id === id);
    if (pet?.avatar) {
      setPhotos([pet.avatar]);
    }
  };

  const handleSelectOther = () => {
    setSelectionMode('other');
    setPhotos([]);
  };

  const handleAddPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    const remaining = MAX_PHOTOS - photos.length;
    if (remaining <= 0) {
      showToast(`Maximum ${MAX_PHOTOS} photos allowed`, 'alert');
      return;
    }

    const toProcess = files.slice(0, remaining);
    if (files.length > remaining) {
      showToast(`Only ${MAX_PHOTOS} photos max — added first ${remaining}`);
    }

    try {
      const compressed = await Promise.all(
        toProcess.map((file) => compressImage(file, 1600))
      );
      setPhotos((prev) => [
        ...prev,
        ...compressed.map((c) => c.dataUrl),
      ].slice(0, MAX_PHOTOS));
    } catch {
      showToast('Could not process one of the selected images', 'alert');
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleNextFromStep1 = () => {
    if (selectionMode === 'other' && !customName.trim()) {
      showToast('Please enter the animal’s name or label', 'alert');
      return;
    }
    if (photos.length === 0) {
      showToast('Please add at least 1 photo (up to 4)', 'alert');
      return;
    }
    setStep(2);
  };

  const handleUseLocation = async () => {
    const pos = await getCurrentPosition();
    setPin(pos);
    showToast('Updated pin to your current location');
  };

  const needsWhatsapp = contactMode === 'chat' || contactMode === 'both';
  const needsCall = contactMode === 'call' || contactMode === 'both';

  const handlePublish = () => {
    if (selectionMode === 'my_pet' && !selectedPet) return;
    if (needsWhatsapp && !whatsappNumber.trim()) {
      showToast('Please enter your WhatsApp number for chat', 'alert');
      return;
    }
    if (needsCall && !callNumber.trim()) {
      showToast('Please enter your phone number for calls', 'alert');
      return;
    }
    const id = `alert_${Date.now()}`;
    const isOther = selectionMode === 'other';
    const petName = isOther ? customName.trim() : selectedPet.name;
    const species = isOther ? customSpecies : selectedPet.species;
    const breed = isOther ? customBreed.trim() || customSpecies : selectedPet.breed;
    const sex = isOther ? customSex : selectedPet.sex;
    const ageText = isOther ? customAge.trim() || 'Unknown age' : selectedPet.ageText;

    addLostAlert({
      id,
      ownerId: owner.uid,
      ownerName: owner.name,
      petId: isOther ? `custom_${Date.now()}` : selectedPet.id,
      petName,
      species,
      breed,
      sex,
      ageText,
      collar,
      temperament,
      description:
        description ||
        `${isOther ? breed : `${selectedPet.colour} ${breed}`}, ${collar}.`,
      photos: photos.length > 0 ? photos : [selectedPet.avatar],
      accentBg: isOther ? '#E9C9A8' : selectedPet.accentBg,
      lastSeenAt,
      approxLocation,
      lat: pin.lat,
      lng: pin.lng,
      geohash: encodeGeohash(pin.lat, pin.lng),
      radiusKm,
      rewardInr: reward ? Number(reward) || undefined : undefined,
      status: 'lost',
      contactMode,
      whatsappNumber: needsWhatsapp ? whatsappNumber.trim() : undefined,
      callNumber: needsCall ? callNumber.trim() : undefined,
      sightings: [],
      createdAt: 'Just now',
    });
    showToast(`Alert published to ~140 nearby neighbours!`, 'alert');
    navigate(`/lost/${id}`);
  };

  return (
    <div className="flex flex-col gap-3 p-4 min-h-screen">
      <div className="flex items-center gap-3">
        <IconButton
          aria-label="Back"
          onClick={() => (step > 1 ? setStep((s) => (s - 1) as 1 | 2) : navigate('/lost'))}
        >
          <ArrowLeft size={20} />
        </IconButton>
        <div>
          <h1 className="font-heading font-extrabold text-[20px]">
            {step === 1
              ? 'Which animal is lost?'
              : step === 2
              ? `Where was ${displayPetName} last seen?`
              : 'Details & review'}
          </h1>
          <div className="text-[12px] text-[var(--muted)]">
            Step {step} of 3
          </div>
        </div>
      </div>

      {step === 1 && (
        <div className="flex flex-col gap-3 flex-1 pt-2">
          {pets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelectMyPet(p.id)}
              className={`flex items-center gap-3 p-3 rounded-[16px] border text-left cursor-pointer ${
                selectionMode === 'my_pet' && petId === p.id
                  ? 'border-[var(--primary)] bg-[var(--primary)]/10'
                  : 'border-[var(--border)] bg-[var(--surface)]'
              }`}
            >
              <img
                src={p.avatar}
                alt={p.name}
                className="w-16 h-16 rounded-[12px] object-cover"
              />
              <div>
                <div className="font-bold text-[16px]">{p.name}</div>
                <div className="text-[13px] text-[var(--muted)]">
                  {p.breed} · {p.sex} · {p.ageText}
                </div>
              </div>
            </button>
          ))}

          {/* Option to report any lost animal */}
          <button
            type="button"
            onClick={handleSelectOther}
            className={`flex items-center gap-3 p-3.5 rounded-[16px] border text-left cursor-pointer ${
              selectionMode === 'other'
                ? 'border-[var(--primary)] bg-[var(--primary)]/10'
                : 'border-dashed border-[var(--border-strong)] bg-[var(--surface)]'
            }`}
          >
            <div className="w-14 h-14 rounded-[12px] bg-[var(--surface-subtle)] flex items-center justify-center shrink-0">
              <Plus size={22} className="text-[var(--primary-text)]" />
            </div>
            <div>
              <div className="font-bold text-[16px]">
                Add any lost animal
              </div>
              <div className="text-[13px] text-[var(--muted)]">
                Report a neighbour’s pet, stray, or any animal not in your profile
              </div>
            </div>
          </button>

          {selectionMode === 'other' && (
            <div className="bg-[var(--surface)] rounded-[16px] p-3.5 border border-[var(--border)] flex flex-col gap-3">
              <Input
                label="Animal name or label"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g. Tommy, Brown Indie Dog"
                required
              />
              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-semibold">Species</label>
                  <select
                    value={customSpecies}
                    onChange={(e) => setCustomSpecies(e.target.value as Species)}
                    className="min-h-[48px] rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-[14px]"
                  >
                    {(['Dog', 'Cat', 'Bird', 'Rabbit', 'Other'] as Species[]).map(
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
                    value={customSex}
                    onChange={(e) =>
                      setCustomSex(e.target.value as 'Male' | 'Female')
                    }
                    className="min-h-[48px] rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-[14px]"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Input
                  label="Breed / look"
                  value={customBreed}
                  onChange={(e) => setCustomBreed(e.target.value)}
                  placeholder="e.g. Golden Mix"
                />
                <Input
                  label="Approx. age"
                  value={customAge}
                  onChange={(e) => setCustomAge(e.target.value)}
                  placeholder="e.g. 2 years"
                />
              </div>
            </div>
          )}

          {/* Photos upload (up to 4 images) */}
          <div className="bg-[var(--surface)] rounded-[16px] p-3.5 border border-[var(--border)] flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[14px]">
                Photos ({photos.length}/{MAX_PHOTOS})
              </span>
              <span className="text-[12px] text-[var(--muted)]">
                Add up to 4 clear photos
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {photos.map((src, idx) => (
                <div
                  key={`${src.slice(0, 32)}_${idx}`}
                  className="relative aspect-square rounded-[12px] overflow-hidden border border-[var(--border)] bg-[var(--surface-subtle)]"
                >
                  <img
                    src={src}
                    alt={`Lost animal ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label={`Remove photo ${idx + 1}`}
                    onClick={() => handleRemovePhoto(idx)}
                    className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/65 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}

              {photos.length < MAX_PHOTOS && (
                <label className="aspect-square rounded-[12px] border-2 border-dashed border-[var(--border-strong)] flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-[var(--muted)] cursor-pointer hover:border-[var(--primary)]">
                  <Camera size={18} className="text-[var(--primary-text)]" />
                  <span>Add</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleAddPhotos}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          <div className="mt-auto pt-2">
            <Button fullWidth onClick={handleNextFromStep1}>
              Next: location &amp; radius
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-3 flex-1">
          <MapView
            center={pin}
            zoom={13}
            height={250}
            draggablePin
            onPinMove={setPin}
            markers={[
              {
                id: 'lost_preview',
                lat: pin.lat,
                lng: pin.lng,
                label: 'Last seen',
                color: '#D92D3A',
                radiusKm,
              },
            ]}
          />
          <Button variant="outline" fullWidth onClick={handleUseLocation}>
            <LocateFixed size={16} /> Use my current location
          </Button>

          <div className="font-semibold text-[14px]">
            Alert radius: {radiusKm} km
          </div>
          <div className="grid grid-cols-5 gap-2">
            {RADII.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRadiusKm(r)}
                className={`h-[44px] rounded-[22px] border font-semibold cursor-pointer ${
                  r === radiusKm
                    ? 'bg-[var(--primary)] text-[#221C18] border-[var(--primary)]'
                    : 'bg-[var(--surface)] border-[var(--border-strong)]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <Input
            label="Area / landmark"
            value={approxLocation}
            onChange={(e) => setApproxLocation(e.target.value)}
          />
          <Input
            label="Last seen time"
            value={lastSeenAt}
            onChange={(e) => setLastSeenAt(e.target.value)}
          />

          <div className="mt-auto pt-2">
            <Button fullWidth onClick={() => setStep(3)}>
              Next: details &amp; review
            </Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-3 flex-1">
          <Input
            label="Collar & marks"
            value={collar}
            onChange={(e) => setCollar(e.target.value)}
          />
          <Input
            label="Temperament"
            value={temperament}
            onChange={(e) => setTemperament(e.target.value)}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-[14px] font-semibold">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={`Brown and white ${selectionMode === 'other' ? customBreed || customSpecies : selectedPet?.breed || 'pet'}, answers to ${displayPetName}.`}
              className="rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface)] p-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>
          <Input
            label="Reward in ₹ (optional, paid directly by owner)"
            type="number"
            value={reward}
            onChange={(e) => setReward(e.target.value)}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-[14px] font-semibold">Contact preference</label>
            <div className="grid grid-cols-3 gap-2">
              {(['both', 'chat', 'call'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setContactMode(m)}
                  className={`h-[44px] rounded-full border text-[13px] font-semibold capitalize cursor-pointer ${
                    contactMode === m
                      ? 'bg-[var(--primary)] text-[#221C18] border-[var(--primary)]'
                      : 'bg-[var(--surface)] border-[var(--border-strong)]'
                  }`}
                >
                  {m === 'both' ? 'Chat & Call' : m === 'chat' ? 'WhatsApp Chat' : 'Call'}
                </button>
              ))}
            </div>
          </div>

          {needsWhatsapp && (
            <Input
              label="WhatsApp number (shown to finder)"
              type="tel"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="+91 98300 12345"
              required
            />
          )}

          {needsCall && (
            <Input
              label="Call number (shown to finder)"
              type="tel"
              value={callNumber}
              onChange={(e) => setCallNumber(e.target.value)}
              placeholder="+91 98300 12345"
              required
            />
          )}

          <div className="bg-[var(--surface-subtle)] rounded-[14px] p-3 text-[13px]">
            <b>Preview:</b> Alerting ~140 Petogram users within {radiusKm} km of{' '}
            {approxLocation}.
          </div>

          <div className="mt-auto pt-2">
            <Button variant="alert" fullWidth onClick={handlePublish}>
              Publish lost alert
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

