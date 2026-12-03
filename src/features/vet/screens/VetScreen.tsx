import { useState } from 'react';
import { FileHeart, PhoneCall, Sparkles, Stethoscope, Video, Home as HomeIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BottomSheet, Button, Input } from '../../../components/ui';
import { useAppStore } from '../../../store/useAppStore';

export function VetScreen() {
  const navigate = useNavigate();
  const bookings = useAppStore((s) => s.bookings);
  const healthRecords = useAppStore((s) => s.healthRecords);
  const pets = useAppStore((s) => s.pets);
  const activePetId = useAppStore((s) => s.activePetId);
  const addHealthRecord = useAppStore((s) => s.addHealthRecord);
  const showToast = useAppStore((s) => s.showToast);

  const activePet = pets.find((p) => p.id === activePetId) || pets[0];
  const [recordsOpen, setRecordsOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newNotes, setNewNotes] = useState('');

  return (
    <div className="flex flex-col gap-3 p-4 pb-6">
      <h1 className="font-heading font-extrabold text-[24px]">Vet care</h1>

      <button
        type="button"
        onClick={() => navigate('/vet/nearby')}
        className="text-left p-5 rounded-[16px] bg-[var(--surface)] border border-[var(--border)] flex items-start justify-between gap-3 cursor-pointer hover:border-[var(--teal)] active:scale-[0.99] transition-transform"
      >
        <div>
          <div className="font-heading font-extrabold text-[18px]">
            Vet shops near me
          </div>
          <div className="text-[13px] text-[var(--muted)]">
            Map, directions and clinic booking
          </div>
        </div>
        <Stethoscope size={24} className="text-[var(--teal)] shrink-0 mt-0.5" />
      </button>

      <button
        type="button"
        onClick={() => navigate('/vet/ai')}
        className="text-left p-5 rounded-[16px] bg-[var(--surface)] border-2 border-[var(--teal)]/40 flex items-start justify-between gap-3 cursor-pointer hover:border-[var(--teal)]"
      >
        <div>
          <div className="font-heading font-extrabold text-[18px]">
            Consult with AI
          </div>
          <div className="text-[13px] text-[var(--muted)]">
            24/7 symptom triage &amp; instant care guidance
          </div>
        </div>
        <Sparkles size={22} className="text-[var(--teal)] shrink-0 mt-0.5" />
      </button>

      <button
        type="button"
        onClick={() => navigate('/vet/book/vet_1?mode=online')}
        className="text-left p-5 rounded-[16px] bg-[var(--surface)] border border-[var(--border)] flex items-start justify-between gap-3 cursor-pointer hover:border-[var(--teal)]"
      >
        <div>
          <div className="font-heading font-extrabold text-[18px]">
            Online consultation
          </div>
          <div className="text-[13px] text-[var(--muted)]">
            Video or chat with a verified vet
          </div>
        </div>
        <Video size={22} className="text-[var(--teal)] shrink-0 mt-0.5" />
      </button>

      <button
        type="button"
        onClick={() => navigate('/vet/book/vet_1?mode=home')}
        className="text-left p-5 rounded-[16px] bg-[var(--surface)] border border-[var(--border)] flex items-start justify-between gap-3 cursor-pointer hover:border-[var(--teal)]"
      >
        <div>
          <div className="font-heading font-extrabold text-[18px]">
            Home vet visit
          </div>
          <div className="text-[13px] text-[var(--muted)]">
            Choose a slot, the vet comes to you
          </div>
        </div>
        <HomeIcon size={22} className="text-[var(--teal)] shrink-0 mt-0.5" />
      </button>

      <button
        type="button"
        onClick={() =>
          showToast(
            'Calling nearest 24/7 clinic: Salt Lake Pet Wellness...',
            'alert'
          )
        }
        className="min-h-[50px] rounded-full border-2 border-[var(--alert)] bg-[var(--surface)] text-[var(--alert)] font-semibold flex items-center justify-center gap-2 cursor-pointer"
      >
        <PhoneCall size={18} /> Emergency: call nearest clinic
      </button>

      <div className="font-semibold text-[15px] pt-1">Upcoming</div>
      {bookings.length === 0 ? (
        <div className="bg-[var(--surface)] rounded-[16px] p-4 border border-[var(--border)] text-[13px] text-[var(--muted)]">
          No upcoming bookings.
        </div>
      ) : (
        bookings.map((b) => (
          <div
            key={b.id}
            className="bg-[var(--surface)] rounded-[16px] p-3.5 border border-[var(--border)] flex items-center justify-between gap-2"
          >
            <div>
              <div className="font-bold">
                {b.mode === 'home'
                  ? 'Home visit'
                  : b.mode === 'online'
                  ? 'Online consult'
                  : 'Clinic visit'}{' '}
                for {b.petName}
              </div>
              <div className="text-[13px] text-[var(--muted)]">
                {b.date}, {b.slot} · {b.vetName}
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() =>
                showToast(`${b.vetName} · ${b.symptoms}`, 'default')
              }
            >
              Details
            </Button>
          </div>
        ))
      )}

      <Button variant="outline" fullWidth onClick={() => setRecordsOpen(true)}>
        <FileHeart size={17} /> Pet health records
      </Button>

      {/* Health Records Sheet */}
      <BottomSheet
        open={recordsOpen}
        onClose={() => setRecordsOpen(false)}
        title={`${activePet?.name || 'Pet'}’s health records`}
      >
        <div className="flex flex-col gap-3">
          {healthRecords.map((r) => (
            <div
              key={r.id}
              className="bg-[var(--bg)] rounded-[14px] p-3 border border-[var(--border)]"
            >
              <div className="flex justify-between items-center">
                <span className="font-bold text-[14px]">{r.title}</span>
                <span className="text-[11px] uppercase font-semibold text-[var(--teal)]">
                  {r.type}
                </span>
              </div>
              <div className="text-[12px] text-[var(--muted)]">{r.date}</div>
              <div className="text-[13px] mt-1">{r.notes}</div>
              {r.nextDue && (
                <div className="text-[12px] font-medium text-[var(--primary-text)] mt-1">
                  Next due: {r.nextDue}
                </div>
              )}
            </div>
          ))}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTitle.trim() || !activePet) return;
              addHealthRecord({
                id: `hr_${Date.now()}`,
                petId: activePet.id,
                title: newTitle.trim(),
                type: 'vaccine',
                date: 'Today',
                notes: newNotes.trim() || 'Added by owner',
              });
              setNewTitle('');
              setNewNotes('');
              showToast('Health record added', 'success');
            }}
            className="flex flex-col gap-2 pt-2 border-t border-[var(--border)]"
          >
            <Input
              placeholder="Add vaccine or visit title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
            <Input
              placeholder="Notes"
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
            />
            <Button type="submit" disabled={!newTitle.trim()}>
              Add record
            </Button>
          </form>
        </div>
      </BottomSheet>
    </div>
  );
}

