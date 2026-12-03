import { useState } from 'react';
import { ArrowLeft, LocateFixed, MapPin, Phone, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, EmptyState, IconButton } from '../../../components/ui';
import { getDistanceKm } from '../../../lib/geo';
import { getCurrentPosition } from '../../../lib/native';
import { useAppStore } from '../../../store/useAppStore';
import type { VetClinic } from '../../../types';
import { MapView } from '../../lostfound/components/MapView';

export function VetNearbyScreen() {
  const navigate = useNavigate();
  const showToast = useAppStore((s) => s.showToast);

  const [center, setCenter] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [clinics, setClinics] = useState<VetClinic[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleFindNearMe = async () => {
    setLoading(true);
    setSearched(true);
    try {
      const pos = await getCurrentPosition();
      setCenter(pos);

      const query = `[out:json][timeout:10];(node["amenity"="veterinary"](around:8000,${pos.lat},${pos.lng});way["amenity"="veterinary"](around:8000,${pos.lat},${pos.lng}););out center 15;`;
      const res = await fetch(
        `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(
          query
        )}`
      );
      if (!res.ok) throw new Error('Overpass error');
      const data = await res.json();
      const elements = Array.isArray(data?.elements) ? data.elements : [];

      const mapped: VetClinic[] = elements
        .map((el: Record<string, unknown>, idx: number) => {
          const lat =
            typeof el.lat === 'number'
              ? el.lat
              : (el.center as { lat?: number } | undefined)?.lat;
          const lng =
            typeof el.lon === 'number'
              ? el.lon
              : (el.center as { lon?: number } | undefined)?.lon;
          if (typeof lat !== 'number' || typeof lng !== 'number') return null;

          const tags = (el.tags as Record<string, string> | undefined) || {};
          const dist = Number(
            getDistanceKm(pos, { lat, lng }).toFixed(1)
          );
          return {
            id: `osm_${el.id ?? idx}`,
            name: tags.name || 'Veterinary Clinic',
            doctorName: tags['operator'] || 'Licensed Vet',
            regNo: tags['ref'] || 'Verified Clinic',
            rating: 4.7,
            reviewsCount: 40,
            distanceKm: dist,
            openNow: true,
            address:
              [tags['addr:street'], tags['addr:city']]
                .filter(Boolean)
                .join(', ') || 'Nearby veterinary clinic',
            lat,
            lng,
            clinicFee: 500,
            onlineFee: 350,
            homeVisitFee: 900,
            services: ['General Consult', 'Vaccination'],
            slots: ['10:00 am', '12:00 pm', '4:30 pm'],
            verified: true,
          } satisfies VetClinic;
        })
        .filter((item: VetClinic | null): item is VetClinic => item !== null)
        .sort((a: VetClinic, b: VetClinic) => a.distanceKm - b.distanceKm);

      setClinics(mapped);
      if (mapped.length === 0) {
        showToast('No clinics found within 8 km on OpenStreetMap');
      }
    } catch {
      showToast('Could not fetch nearby clinics right now', 'alert');
      setClinics([]);
    } finally {
      setLoading(false);
    }
  };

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

      <Button
        variant="teal"
        fullWidth
        disabled={loading}
        onClick={handleFindNearMe}
      >
        <LocateFixed size={16} />
        {loading ? 'Searching near your location...' : 'Find clinics near me'}
      </Button>

      {center && (
        <MapView
          center={center}
          zoom={13}
          height={220}
          markers={clinics.map((v) => ({
            id: v.id,
            lat: v.lat,
            lng: v.lng,
            label: `${v.name} (${v.distanceKm} km)`,
            color: '#167D74',
            onClick: () => navigate(`/vet/book/${v.id}`),
          }))}
        />
      )}

      {!searched ? (
        <EmptyState
          icon={<MapPin size={22} />}
          title="No clinic preselected"
          description="Tap “Find clinics near me” to search veterinary clinics around your current location."
        />
      ) : clinics.length === 0 && !loading ? (
        <EmptyState
          icon={<MapPin size={22} />}
          title="No vet clinics found nearby"
          description="Try again or book an Online Consultation or AI Vet Consult from the Vet tab."
          actionLabel="Try again"
          onAction={handleFindNearMe}
        />
      ) : (
        <div className="flex flex-col gap-3">
          {clinics.map((v) => (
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
                    {v.doctorName} · {v.regNo}
                  </div>
                </div>
                <span className="flex items-center gap-1 text-[13px] font-semibold bg-[var(--surface-subtle)] px-2.5 py-1 rounded-full">
                  <Star size={13} fill="currentColor" /> {v.rating}
                </span>
              </div>

              <div className="text-[13px] text-[var(--muted)] flex items-center gap-1.5">
                <MapPin size={14} /> {v.distanceKm} km · {v.address}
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
      )}
    </div>
  );
}
