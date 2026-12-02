import { ArrowLeft, MapPin, Phone, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, IconButton } from '../../../components/ui';
import { useAppStore } from '../../../store/useAppStore';
import { MapView } from '../../lostfound/components/MapView';

export function VetNearbyScreen() {
  const navigate = useNavigate();
  const vets = useAppStore((s) => s.vets);
  const showToast = useAppStore((s) => s.showToast);

  return (
    <div className="flex flex-col gap-3 p-4 pb-8">
      <div className="flex items-center gap-3">
        <IconButton aria-label="Back" onClick={() => navigate('/vet')}>
          <ArrowLeft size={20} />
        </IconButton>
        <h1 className="font-heading font-extrabold text-[22px]">
          Vet clinics near you
        </h1>
      </div>

      <MapView
        center={{ lat: 22.5726, lng: 88.395 }}
        zoom={12}
        height={220}
        markers={vets.map((v) => ({
          id: v.id,
          lat: v.lat,
          lng: v.lng,
          label: `${v.name} (${v.distanceKm} km)`,
          color: '#167D74',
          onClick: () => navigate(`/vet/book/${v.id}`),
        }))}
      />

      <div className="flex flex-col gap-3">
        {vets.map((v) => (
          <div
            key={v.id}
            className="bg-[var(--surface)] rounded-[16px] p-4 border border-[var(--border)] flex flex-col gap-2"
          >
            <div className="flex justify-between items-start gap-2">
              <div>
                <div className="font-heading font-extrabold text-[17px]">
                  {v.name}
                </div>
                <div className="text-[13px] text-[var(--muted)]">
                  {v.doctorName} · Reg {v.regNo}
                </div>
              </div>
              <span className="flex items-center gap-1 text-[13px] font-semibold bg-[var(--surface-subtle)] px-2.5 py-1 rounded-full">
                <Star size={13} fill="currentColor" /> {v.rating}
              </span>
            </div>

            <div className="text-[13px] text-[var(--muted)] flex items-center gap-1.5">
              <MapPin size={14} /> {v.distanceKm} km · {v.address}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {v.services.map((s) => (
                <span
                  key={s}
                  className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[var(--bg)] border border-[var(--border)]"
                >
                  {s}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <Button
                variant="outline"
                onClick={() => showToast(`Calling ${v.name}...`)}
              >
                <Phone size={14} /> Call
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  window.open(
                    `https://www.openstreetmap.org/?mlat=${v.lat}&mlon=${v.lng}#map=16/${v.lat}/${v.lng}`,
                    '_blank'
                  )
                }
              >
                Directions
              </Button>
              <Button
                variant="teal"
                onClick={() => navigate(`/vet/book/${v.id}`)}
              >
                Book
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

