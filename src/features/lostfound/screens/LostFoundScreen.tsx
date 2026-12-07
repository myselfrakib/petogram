import { useEffect, useMemo, useRef, useState } from 'react';
import { HeartHandshake, List, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, Chip, ListStateGate } from '../../../components/ui';
import { useAppStore } from '../../../store/useAppStore';
import { CatShower } from '../components/CatShower';
import { MapView } from '../components/MapView';

export function LostFoundScreen() {
  const navigate = useNavigate();
  const lostAlerts = useAppStore((s) => s.lostAlerts);
  const foundReports = useAppStore((s) => s.foundReports);

  const [tab, setTab] = useState<'lost' | 'found' | 'reunited'>('lost');
  const [showerType, setShowerType] = useState<'happy' | 'sad' | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const showerTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (showerTimerRef.current) window.clearTimeout(showerTimerRef.current);
    };
  }, []);

  const handleTabClick = (nextTab: 'lost' | 'found' | 'reunited') => {
    setTab(nextTab);
    setShowerType(nextTab === 'lost' ? 'sad' : 'happy');
    setBurstKey((k) => k + 1);
    if (showerTimerRef.current) window.clearTimeout(showerTimerRef.current);
    showerTimerRef.current = window.setTimeout(() => {
      setShowerType(null);
    }, 2700);
  };
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [maxRadius, setMaxRadius] = useState<number>(10);
  const [speciesFilter, setSpeciesFilter] = useState<string>('All');
  const [rewardOnly, setRewardOnly] = useState(false);

  const filteredAlerts = useMemo(() => {
    return lostAlerts.filter((a) => {
      if (tab === 'lost' && a.status !== 'lost') return false;
      if (tab === 'reunited' && a.status !== 'reunited') return false;
      if (speciesFilter !== 'All' && a.species !== speciesFilter) return false;
      if (rewardOnly && !a.rewardInr) return false;
      if (a.radiusKm > maxRadius && maxRadius < 25) return false;
      return true;
    });
  }, [lostAlerts, tab, speciesFilter, rewardOnly, maxRadius]);

  const mapMarkers = useMemo(() => {
    if (tab === 'found') {
      return foundReports.map((f) => ({
        id: f.id,
        lat: f.lat,
        lng: f.lng,
        label: `Found ${f.breedGuess} · ${f.place}`,
        color: '#238A4E',
      }));
    }
    return filteredAlerts.map((a) => ({
      id: a.id,
      lat: a.lat,
      lng: a.lng,
      label: `${a.petName} (${a.breed})`,
      color: a.status === 'reunited' ? '#238A4E' : '#D92D3A',
      radiusKm: a.status === 'lost' ? a.radiusKm : undefined,
      onClick: () => navigate(`/lost/${a.id}`),
    }));
  }, [tab, foundReports, filteredAlerts, navigate]);

  return (
    <div className="flex flex-col flex-1 pb-4">
      <CatShower type={showerType} burstKey={burstKey} />
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <h1 className="font-heading font-extrabold text-[24px]">
          Lost and Found
        </h1>
        <Button
          variant="outline"
          onClick={() =>
            setViewMode((m) => (m === 'list' ? 'map' : 'list'))
          }
          className="px-4"
        >
          {viewMode === 'list' ? (
            <>
              <MapPin size={16} /> Map view
            </>
          ) : (
            <>
              <List size={16} /> List view
            </>
          )}
        </Button>
      </div>

      {/* Segmented tabs */}
      <div className="grid grid-cols-3 mx-4 bg-[var(--surface-subtle)] rounded-[22px] p-1">
        {(
          [
            { key: 'lost', label: 'Lost' },
            { key: 'found', label: 'Found' },
            { key: 'reunited', label: 'Reunited' },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => handleTabClick(t.key)}
            className={`h-[44px] rounded-[20px] text-[14px] cursor-pointer transition-colors ${
              tab === t.key
                ? 'bg-[var(--surface)] font-semibold shadow-xs'
                : 'text-[var(--text)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Filter chips */}
      <div className="flex gap-2 px-4 py-3 overflow-x-auto no-scrollbar">
        <Chip
          active={maxRadius === 5}
          onClick={() => setMaxRadius(maxRadius === 5 ? 25 : 5)}
        >
          Within {maxRadius} km
        </Chip>
        <Chip
          active={speciesFilter !== 'All'}
          onClick={() =>
            setSpeciesFilter((s) =>
              s === 'All' ? 'Dog' : s === 'Dog' ? 'Cat' : 'All'
            )
          }
        >
          Species: {speciesFilter}
        </Chip>
        <Chip active={rewardOnly} onClick={() => setRewardOnly((r) => !r)}>
          Reward
        </Chip>
      </div>

      {/* Content */}
      <div className="px-4 flex-1 flex flex-col gap-3">
        {viewMode === 'map' ? (
          <MapView
            center={{ lat: 22.5735, lng: 88.4131 }}
            zoom={12}
            height={380}
            markers={mapMarkers}
          />
        ) : tab === 'found' ? (
          <ListStateGate
            empty={foundReports.length === 0}
            emptyProps={{
              icon: <HeartHandshake size={24} />,
              title: 'No found pet reports',
              description: 'Report a stray or found pet to help reunite them.',
              actionLabel: 'I found a pet',
              onAction: () => navigate('/found/new'),
            }}
          >
            {foundReports.map((f) => (
              <div
                key={f.id}
                className="flex gap-3 p-3 bg-[var(--surface)] rounded-[16px] border border-[var(--border)]"
              >
                {f.photo ? (
                  <img
                    src={f.photo}
                    alt={f.breedGuess}
                    className="w-[100px] h-[116px] rounded-[12px] object-cover shrink-0"
                  />
                ) : (
                  <div className="w-[100px] h-[116px] rounded-[12px] bg-[var(--surface-subtle)] flex items-center justify-center text-[12px] text-[var(--muted)] shrink-0">
                    No photo
                  </div>
                )}
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="self-start bg-[var(--success)] text-white rounded-[10px] px-2.5 py-0.5 text-[11px] font-semibold">
                    FOUND
                  </span>
                  <div className="font-bold text-[16px] truncate">
                    {f.breedGuess}
                  </div>
                  <div className="text-[13px] text-[var(--muted)]">
                    {f.place} · {f.createdAt}
                  </div>
                  <div className="text-[13px] text-[var(--muted)] line-clamp-2">
                    {f.wherePetIsNow}
                  </div>
                </div>
              </div>
            ))}
          </ListStateGate>
        ) : (
          <ListStateGate
            empty={filteredAlerts.length === 0}
            emptyProps={{
              icon: <HeartHandshake size={24} />,
              title: `No ${tab} alerts nearby`,
              description: 'Try widening your radius or clearing filters.',
              actionLabel: 'Reset filters',
              onAction: () => {
                setMaxRadius(25);
                setSpeciesFilter('All');
                setRewardOnly(false);
              },
            }}
          >
            {filteredAlerts.map((alert) => (
              <button
                key={alert.id}
                type="button"
                onClick={() => navigate(`/lost/${alert.id}`)}
                className="flex gap-3 p-3 bg-[var(--surface)] rounded-[16px] border border-[var(--border)] text-left cursor-pointer hover:border-[var(--primary)] transition-colors"
              >
                <div
                  style={{ backgroundColor: alert.accentBg }}
                  className="w-[104px] h-[120px] rounded-[12px] overflow-hidden shrink-0"
                >
                  <img
                    src={alert.photos[0]}
                    alt={alert.petName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-col gap-1 min-w-0 flex-1">
                  <span
                    className={`self-start text-white rounded-[10px] px-2.5 py-0.5 text-[11px] font-semibold ${
                      alert.status === 'reunited'
                        ? 'bg-[var(--success)]'
                        : 'bg-[var(--alert)]'
                    }`}
                  >
                    {alert.status.toUpperCase()}
                  </span>
                  <div className="font-bold text-[16px]">
                    {alert.petName}, {alert.breed.toLowerCase()}
                  </div>
                  <div className="text-[13px] text-[var(--muted)]">
                    {alert.approxLocation} · {alert.createdAt}
                  </div>
                  <div className="text-[13px] text-[var(--muted)] truncate">
                    {alert.collar}, {alert.temperament.toLowerCase()}
                  </div>
                  {alert.rewardInr && alert.status === 'lost' && (
                    <div className="font-bold text-[14px] mt-auto">
                      Reward ₹{alert.rewardInr.toLocaleString('en-IN')}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </ListStateGate>
        )}
      </div>

      {/* Bottom CTAs */}
      <div className="grid grid-cols-2 gap-2.5 px-4 pt-4">
        <Button variant="alert" onClick={() => navigate('/lost/new')}>
          My pet is lost
        </Button>
        <Button
          variant="outline"
          className="border-2 border-[var(--success)]"
          onClick={() => navigate('/found/new')}
        >
          I found a pet
        </Button>
      </div>
    </div>
  );
}

