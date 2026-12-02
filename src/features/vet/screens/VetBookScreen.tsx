import { useState } from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Button, Chip, IconButton, Input } from '../../../components/ui';
import { useAppStore } from '../../../store/useAppStore';

export function VetBookScreen() {
  const { vetId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const vets = useAppStore((s) => s.vets);
  const pets = useAppStore((s) => s.pets);
  const activePetId = useAppStore((s) => s.activePetId);
  const addBooking = useAppStore((s) => s.addBooking);
  const showToast = useAppStore((s) => s.showToast);

  const vet = vets.find((v) => v.id === vetId) || vets[0];
  const initialMode =
    (params.get('mode') as 'clinic' | 'online' | 'home') || 'clinic';

  const [mode, setMode] = useState<'clinic' | 'online' | 'home'>(initialMode);
  const [petId, setPetId] = useState(activePetId);
  const [date, setDate] = useState('Tomorrow');
  const [slot, setSlot] = useState(vet?.slots[0] || '10:00 am');
  const [symptoms, setSymptoms] = useState('');

  if (!vet) return null;

  const fee =
    mode === 'clinic'
      ? vet.clinicFee
      : mode === 'online'
      ? vet.onlineFee
      : vet.homeVisitFee;

  const selectedPet = pets.find((p) => p.id === petId) || pets[0];

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPet) return;
    addBooking({
      id: `bk_${Date.now()}`,
      vetId: vet.id,
      vetName: vet.name,
      petId: selectedPet.id,
      petName: selectedPet.name,
      mode,
      date,
      slot,
      symptoms: symptoms.trim() || 'General checkup',
      feeInr: fee,
      status: 'upcoming',
    });
    showToast(`Booked ${mode} consult with ${vet.doctorName}!`, 'success');
    navigate('/vet');
  };

  return (
    <form onSubmit={handleBook} className="flex flex-col gap-4 p-4 pb-8">
      <div className="flex items-center gap-3">
        <IconButton aria-label="Back" onClick={() => navigate(-1)}>
          <ArrowLeft size={20} />
        </IconButton>
        <div>
          <h1 className="font-heading font-extrabold text-[20px]">
            {vet.name}
          </h1>
          <div className="text-[12px] text-[var(--teal)] flex items-center gap-1 font-medium">
            <ShieldCheck size={14} /> {vet.doctorName} · Verified ({vet.regNo})
          </div>
        </div>
      </div>

      {/* Mode */}
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            { key: 'clinic', label: `Clinic ₹${vet.clinicFee}` },
            { key: 'online', label: `Online ₹${vet.onlineFee}` },
            { key: 'home', label: `Home ₹${vet.homeVisitFee}` },
          ] as const
        ).map((m) => (
          <button
            key={m.key}
            type="button"
            onClick={() => setMode(m.key)}
            className={`min-h-[44px] rounded-full border text-[12px] font-semibold cursor-pointer ${
              mode === m.key
                ? 'bg-[var(--teal)] text-white border-[var(--teal)]'
                : 'bg-[var(--surface)] border-[var(--border-strong)]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Pet */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[14px] font-semibold">Pet</label>
        <select
          value={petId}
          onChange={(e) => setPetId(e.target.value)}
          className="min-h-[48px] rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-[14px]"
        >
          {pets.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.breed})
            </option>
          ))}
        </select>
      </div>

      {/* Date */}
      <div className="flex gap-2">
        {['Today', 'Tomorrow', 'Sat, Dec 6'].map((d) => (
          <Chip key={d} active={date === d} onClick={() => setDate(d)}>
            {d}
          </Chip>
        ))}
      </div>

      {/* SlotPicker */}
      <div>
        <div className="font-semibold text-[14px] mb-2">Select slot</div>
        <div className="grid grid-cols-2 gap-2">
          {vet.slots.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSlot(s)}
              className={`min-h-[44px] rounded-[12px] border font-semibold text-[13px] cursor-pointer ${
                slot === s
                  ? 'bg-[var(--primary)] text-[#221C18] border-[var(--primary)]'
                  : 'bg-[var(--surface)] border-[var(--border-strong)]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <Input
        label="Symptoms or reason"
        value={symptoms}
        onChange={(e) => setSymptoms(e.target.value)}
        placeholder="e.g. Vaccination, skin itch, routine check"
      />

      <div className="bg-[var(--surface)] rounded-[16px] p-4 border border-[var(--border)] flex justify-between items-center">
        <span>Consultation fee</span>
        <b className="font-heading font-extrabold text-[20px]">₹{fee}</b>
      </div>

      <Button type="submit" variant="teal" fullWidth>
        Confirm &amp; pay ₹{fee}
      </Button>
    </form>
  );
}

