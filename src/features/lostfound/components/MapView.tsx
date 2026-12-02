import { useEffect, useRef } from 'react';
import L from 'leaflet';

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  label: string;
  color?: string;
  radiusKm?: number;
  onClick?: () => void;
}

export function MapView({
  center,
  zoom = 13,
  markers = [],
  height = 260,
  draggablePin = false,
  onPinMove,
}: {
  center: { lat: number; lng: number };
  zoom?: number;
  markers?: MapMarker[];
  height?: number;
  draggablePin?: boolean;
  onPinMove?: (pos: { lat: number; lng: number }) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [center.lat, center.lng],
      zoom,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerRef.current;
    if (!map || !group) return;

    map.setView([center.lat, center.lng], zoom);
    group.clearLayers();

    if (draggablePin) {
      const pin = L.marker([center.lat, center.lng], { draggable: true }).addTo(
        group
      );
      pin.on('dragend', () => {
        const pos = pin.getLatLng();
        onPinMove?.({ lat: pos.lat, lng: pos.lng });
      });
    }

    markers.forEach((m) => {
      const col = m.color || '#D92D3A';
      if (m.radiusKm) {
        L.circle([m.lat, m.lng], {
          radius: m.radiusKm * 1000,
          color: col,
          fillColor: col,
          fillOpacity: 0.14,
          weight: 2,
        }).addTo(group);
      }

      const circleMarker = L.circleMarker([m.lat, m.lng], {
        radius: 9,
        color: '#FFFFFF',
        weight: 2.5,
        fillColor: col,
        fillOpacity: 1,
      }).addTo(group);

      circleMarker.bindTooltip(m.label, { direction: 'top' });
      if (m.onClick) {
        circleMarker.on('click', m.onClick);
      }
    });
  }, [center.lat, center.lng, zoom, markers, draggablePin, onPinMove]);

  return (
    <div
      ref={containerRef}
      style={{ height }}
      className="w-full rounded-[16px] overflow-hidden border border-[var(--border)] bg-[#DCE8DD]"
    />
  );
}

