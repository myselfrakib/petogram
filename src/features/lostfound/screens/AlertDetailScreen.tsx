import { useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Copy, Download, Flag, MessageCircle, Phone, Share2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  BottomSheet,
  Button,
  EmptyState,
  Input,
} from '../../../components/ui';
import { shareContent } from '../../../lib/native';
import { useAppStore } from '../../../store/useAppStore';
import { MapView } from '../components/MapView';

export function AlertDetailScreen() {
  const { alertId } = useParams();
  const navigate = useNavigate();

  const lostAlerts = useAppStore((s) => s.lostAlerts);
  const owner = useAppStore((s) => s.owner);
  const addSighting = useAppStore((s) => s.addSighting);
  const updateAlertStatus = useAppStore((s) => s.updateAlertStatus);
  const widenAlertRadius = useAppStore((s) => s.widenAlertRadius);
  const startChatWith = useAppStore((s) => s.startChatWith);
  const addReport = useAppStore((s) => s.addReport);
  const showToast = useAppStore((s) => s.showToast);

  const alert = lostAlerts.find((a) => a.id === alertId);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [sightingOpen, setSightingOpen] = useState(false);
  const [foundOpen, setFoundOpen] = useState(false);
  const [sightingLoc, setSightingLoc] = useState('');
  const [sightingNote, setSightingNote] = useState('');

  const sanitizeDigits = (num: string) => num.replace(/[^\d]/g, '');
  const toWaUrl = (num: string, petName: string, ownerName: string) =>
    `https://wa.me/${sanitizeDigits(num)}?text=${encodeURIComponent(
      `Hi ${ownerName}, I found ${petName} from your Petogram lost alert!`
    )}`;
  const toTelUrl = (num: string) => `tel:${num.replace(/[^\d+]/g, '')}`;

  if (!alert) {
    return (
      <div className="p-4">
        <EmptyState
          title="Alert not found"
          description="This alert may have been closed."
          actionLabel="Back to Lost & Found"
          onAction={() => navigate('/lost')}
        />
      </div>
    );
  }

  const isOwner = alert.ownerId === owner.uid;

  const handleSendSighting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sightingLoc.trim()) return;
    addSighting(alert.id, {
      id: `sg_${Date.now()}`,
      byName: owner.name,
      timeText: 'Just now',
      locationText: sightingLoc.trim(),
      lat: alert.lat + 0.002,
      lng: alert.lng - 0.002,
      note: sightingNote.trim() || 'Spotted nearby.',
    });
    showToast('Sighting sent to owner!', 'success');
    setSightingLoc('');
    setSightingNote('');
    setSightingOpen(false);
  };

  return (
    <div className="flex flex-col pb-6">
      {/* Hero image carousel */}
      <div
        style={{ backgroundColor: alert.accentBg }}
        className="relative h-[280px] w-full overflow-hidden"
      >
        <img
          src={alert.photos[photoIdx] || alert.photos[0]}
          alt={`${alert.petName} photo ${photoIdx + 1}`}
          className="w-full h-full object-cover"
        />
        {alert.photos.length > 1 && (
          <>
            {photoIdx > 0 && (
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() => setPhotoIdx((i) => i - 1)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft size={18} />
              </button>
            )}
            {photoIdx < alert.photos.length - 1 && (
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => setPhotoIdx((i) => i + 1)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronRight size={18} />
              </button>
            )}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
              {alert.photos.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Photo ${idx + 1}`}
                  onClick={() => setPhotoIdx(idx)}
                  className={`h-1.5 rounded-full cursor-pointer transition-all ${
                    idx === photoIdx ? 'w-4 bg-[var(--primary)]' : 'w-1.5 bg-white/75'
                  }`}
                />
              ))}
            </div>
          </>
        )}
        <div className="absolute top-4 inset-x-4 flex justify-between">
          <button
            type="button"
            onClick={() => navigate('/lost')}
            className="h-[44px] px-4 rounded-full bg-[var(--surface)] text-[var(--text)] font-semibold flex items-center gap-1.5 shadow cursor-pointer"
          >
            <ArrowLeft size={16} /> Back
          </button>
          <button
            type="button"
            onClick={async () => {
              const ok = await shareContent({
                title: `LOST: ${alert.petName} (${alert.breed})`,
                text: `Last seen at ${alert.approxLocation}. Please help bring ${alert.petName} home!`,
              });
              if (ok) showToast('Alert link ready to share');
            }}
            className="h-[44px] px-4 rounded-full bg-[var(--surface)] text-[var(--text)] font-semibold flex items-center gap-1.5 shadow cursor-pointer"
          >
            <Share2 size={16} /> Share
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h1 className="font-heading font-extrabold text-[28px]">
            {alert.petName}
          </h1>
          <span
            className={`rounded-[12px] px-3.5 py-1 text-[13px] font-bold text-white ${
              alert.status === 'reunited'
                ? 'bg-[var(--success)]'
                : 'bg-[var(--alert)]'
            }`}
          >
            {alert.status.toUpperCase()}
          </span>
        </div>

        <p className="text-[var(--muted)]">
          {alert.breed}, {alert.sex.toLowerCase()}, {alert.ageText}.{' '}
          {alert.collar}. {alert.description}
        </p>

        {alert.rewardInr && (
          <div className="bg-[var(--surface)] rounded-[16px] p-3.5 border border-[var(--border)] flex items-center justify-between">
            <span>Reward, paid by owner</span>
            <b className="text-[20px]">
              ₹{alert.rewardInr.toLocaleString('en-IN')}
            </b>
          </div>
        )}

        {/* Map circle with pulsing indicator */}
        <div className="relative">
          <MapView
            center={{ lat: alert.lat, lng: alert.lng }}
            zoom={13}
            height={170}
            markers={[
              {
                id: alert.id,
                lat: alert.lat,
                lng: alert.lng,
                label: `Last seen: ${alert.approxLocation}`,
                color: alert.status === 'reunited' ? '#238A4E' : '#D92D3A',
                radiusKm: alert.radiusKm,
              },
            ]}
          />
          {alert.status === 'lost' && (
            <div className="absolute bottom-2.5 left-2.5 z-10 bg-[var(--surface)]/95 px-3 py-1.5 rounded-full text-[12px] font-medium flex items-center gap-2 shadow">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[var(--alert)] opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--alert)]" />
              </span>
              Last seen {alert.approxLocation}, {alert.lastSeenAt}. Radius{' '}
              {alert.radiusKm} km.
            </div>
          )}
        </div>

        <p className="text-[12px] text-[var(--muted)]">
          Never pay anyone before you see your pet. Exact home addresses are
          never shown.
        </p>

        {/* Sightings timeline */}
        <div className="bg-[var(--surface)] rounded-[16px] p-3.5 border border-[var(--border)]">
          <div className="font-semibold text-[14px] mb-2">
            Sightings ({alert.sightings.length})
          </div>
          {alert.sightings.length === 0 ? (
            <p className="text-[13px] text-[var(--muted)]">
              No sightings reported yet.
            </p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {alert.sightings.map((sg) => (
                <div
                  key={sg.id}
                  className="text-[13px] border-l-2 border-[var(--primary)] pl-2.5"
                >
                  <div className="font-semibold">
                    {sg.locationText} ·{' '}
                    <span className="text-[var(--muted)] font-normal">
                      {sg.timeText}
                    </span>
                  </div>
                  <div className="text-[var(--muted)]">{sg.note}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Owner vs Community actions */}
        {isOwner ? (
          <div className="flex flex-col gap-2 pt-2">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  widenAlertRadius(alert.id);
                  showToast('Alert radius widened');
                }}
              >
                Widen radius
              </Button>
              <Button
                variant="teal"
                onClick={() => {
                  updateAlertStatus(alert.id, 'reunited');
                  showToast(`${alert.petName} marked as Reunited!`, 'success');
                }}
              >
                Mark reunited
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5 pt-2">
            <Button fullWidth onClick={() => setSightingOpen(true)}>
              I saw this pet
            </Button>
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant="outline"
                className="border-2 border-[var(--success)]"
                onClick={() => setFoundOpen(true)}
              >
                I found it
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  if (alert.whatsappNumber && (alert.contactMode === 'chat' || alert.contactMode === 'both')) {
                    setFoundOpen(true);
                    return;
                  }
                  const chatId = startChatWith(
                    `${alert.ownerName} (${alert.petName}’s owner)`,
                    `owner_${alert.petName.toLowerCase()}`,
                    alert.photos[0],
                    `Lost Alert · ${alert.petName}`
                  );
                  navigate(`/inbox/${chatId}`);
                }}
              >
                Message
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  if (alert.callNumber) {
                    setFoundOpen(true);
                  } else {
                    showToast('Owner prefers WhatsApp / chat only');
                  }
                }}
              >
                <Phone size={15} /> Call
              </Button>
            </div>
          </div>
        )}

        <div className="flex justify-between items-center pt-1">
          <button
            type="button"
            onClick={() => showToast('Printable poster downloaded', 'success')}
            className="min-h-[44px] flex items-center gap-1.5 text-[13px] font-semibold cursor-pointer"
          >
            <Download size={15} /> Download poster
          </button>
          <button
            type="button"
            onClick={() => {
              addReport({
                targetType: 'alert',
                targetId: alert.id,
                targetLabel: `Lost alert for ${alert.petName}`,
                reason: 'Suspicious or duplicate alert',
                reportedBy: 'bruno_the_lab',
              });
              showToast('Alert reported to moderators');
            }}
            className="min-h-[44px] flex items-center gap-1.5 text-[13px] font-semibold text-[var(--alert)] cursor-pointer"
          >
            <Flag size={15} /> Report alert
          </button>
        </div>
      </div>

      {/* Sighting BottomSheet */}
      <BottomSheet
        open={sightingOpen}
        onClose={() => setSightingOpen(false)}
        title={`Report sighting of ${alert.petName}`}
      >
        <form onSubmit={handleSendSighting} className="flex flex-col gap-3">
          <Input
            label="Where did you see them?"
            value={sightingLoc}
            onChange={(e) => setSightingLoc(e.target.value)}
            placeholder="e.g. Near Webel More bus stop"
            required
          />
          <Input
            label="Note (direction, behaviour)"
            value={sightingNote}
            onChange={(e) => setSightingNote(e.target.value)}
            placeholder="e.g. Trotting towards Central Park"
          />
          <Button type="submit" fullWidth>
            Send sighting
          </Button>
        </form>
      </BottomSheet>

      {/* I Found It / Contact Owner BottomSheet */}
      <BottomSheet
        open={foundOpen}
        onClose={() => setFoundOpen(false)}
        title={`Contact ${alert.ownerName} about ${alert.petName}`}
      >
        <div className="flex flex-col gap-3">
          <p className="text-[13px] text-[var(--muted)]">
            Reach out to {alert.ownerName} directly using their preferred
            contact details below:
          </p>

          {(alert.contactMode === 'chat' || alert.contactMode === 'both') &&
            alert.whatsappNumber && (
              <div className="bg-[var(--bg)] rounded-[14px] p-3.5 border border-[var(--border)] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[12px] font-semibold text-[var(--success)]">
                      WhatsApp Chat
                    </div>
                    <div className="font-bold text-[16px]">
                      {alert.whatsappNumber}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Copy WhatsApp number"
                    onClick={() => {
                      navigator.clipboard?.writeText(alert.whatsappNumber!);
                      showToast('WhatsApp number copied');
                    }}
                    className="w-10 h-10 rounded-full bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center cursor-pointer"
                  >
                    <Copy size={16} />
                  </button>
                </div>
                <a
                  href={toWaUrl(
                    alert.whatsappNumber,
                    alert.petName,
                    alert.ownerName
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] rounded-full bg-[#25D366] text-[#111B21] font-semibold text-[14px] flex items-center justify-center gap-2 no-underline"
                >
                  <MessageCircle size={17} /> Chat on WhatsApp
                </a>
              </div>
            )}

          {(alert.contactMode === 'call' || alert.contactMode === 'both') &&
            alert.callNumber && (
              <div className="bg-[var(--bg)] rounded-[14px] p-3.5 border border-[var(--border)] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[12px] font-semibold text-[var(--primary-text)]">
                      Phone Call
                    </div>
                    <div className="font-bold text-[16px]">
                      {alert.callNumber}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Copy call number"
                    onClick={() => {
                      navigator.clipboard?.writeText(alert.callNumber!);
                      showToast('Phone number copied');
                    }}
                    className="w-10 h-10 rounded-full bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center cursor-pointer"
                  >
                    <Copy size={16} />
                  </button>
                </div>
                <a
                  href={toTelUrl(alert.callNumber)}
                  className="min-h-[44px] rounded-full bg-[var(--primary)] text-[#221C18] font-semibold text-[14px] flex items-center justify-center gap-2 no-underline"
                >
                  <Phone size={17} /> Call {alert.callNumber}
                </a>
              </div>
            )}

          <Button
            variant="outline"
            fullWidth
            onClick={() => {
              setFoundOpen(false);
              const chatId = startChatWith(
                `${alert.ownerName} (${alert.petName}’s owner)`,
                `owner_${alert.petName.toLowerCase()}`,
                alert.photos[0],
                `Lost Alert · ${alert.petName}`
              );
              navigate(`/inbox/${chatId}`);
            }}
          >
            Message in Petogram
          </Button>

          {alert.status !== 'reunited' && (
            <Button
              variant="teal"
              fullWidth
              onClick={() => {
                updateAlertStatus(alert.id, 'reunited');
                setFoundOpen(false);
                showToast(
                  `${alert.petName} marked as Reunited! Thank you!`,
                  'success'
                );
              }}
            >
              Confirm &amp; mark reunited
            </Button>
          )}
        </div>
      </BottomSheet>
    </div>
  );
}

