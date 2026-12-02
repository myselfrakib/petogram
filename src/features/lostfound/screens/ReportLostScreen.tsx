import { useState } from 'react';
import { ArrowLeft, LocateFixed } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, IconButton, Input } from '../../../components/ui';
import { encodeGeohash } from '../../../lib/geo';
import { getCurrentPosition } from '../../../lib/native';
import { useAppStore } from '../../../store/useAppStore';
import { MapView } from '../components/MapView';

const RADII: (1 | 2 | 5 | 10 | 25)[] = [1, 2, 5, 10, 25];

export function ReportLostScreen() {
  const navigate = useNavigate();
  const pets = useAppStore((s) => s.pets);
  const owner = useAppStore((s) => s.owner);
  const addLostAlert = useAppStore((s) => s.addLostAlert);
  const showToast = useAppStore((s) => s.showToast);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [petId, setPetId] = useState(pets[0]?.id || '');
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

  const handleUseLocation = async () => {
    const pos = await getCurrentPosition();
    setPin(pos);
    showToast('Updated pin to your current location');
  };

  const needsWhatsapp = contactMode === 'chat' || contactMode === 'both';
  const needsCall = contactMode === 'call' || contactMode === 'both';

  const handlePublish = () => {
    if (!selectedPet) return;
    if (needsWhatsapp && !whatsappNumber.trim()) {
      showToast('Please enter your WhatsApp number for chat', 'alert');
      return;
    }
    if (needsCall && !callNumber.trim()) {
      showToast('Please enter your phone number for calls', 'alert');
      return;
    }
    const id = `alert_${Date.now()}`;
    addLostAlert({
      id,
      ownerId: owner.uid,
      ownerName: owner.name,
      petId: selectedPet.id,
      petName: selectedPet.name,
      species: selectedPet.species,
      breed: selectedPet.breed,
      sex: selectedPet.sex,
      ageText: selectedPet.ageText,
      collar,
      temperament,
      description:
        description ||
        `${selectedPet.colour} ${selectedPet.breed}, ${collar}.`,
      photos: [selectedPet.avatar],
      accentBg: selectedPet.accentBg,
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
              ? 'Which pet is lost?'
              : step === 2
              ? `Where was ${selectedPet?.name || 'your pet'} last seen?`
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
              onClick={() => setPetId(p.id)}
              className={`flex items-center gap-3 p-3 rounded-[16px] border text-left cursor-pointer ${
                petId === p.id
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
          <div className="mt-auto">
            <Button fullWidth onClick={() => setStep(2)}>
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
              placeholder={`Brown and white ${selectedPet?.breed || 'pet'}, answers to ${selectedPet?.name || 'name'}.`}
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

