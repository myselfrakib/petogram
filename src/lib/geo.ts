import {
  distanceBetween,
  geohashForLocation,
  geohashQueryBounds,
} from 'geofire-common';

export interface LatLng {
  lat: number;
  lng: number;
}

export function encodeGeohash(lat: number, lng: number): string {
  return geohashForLocation([lat, lng]);
}

export function getDistanceKm(a: LatLng, b: LatLng): number {
  return distanceBetween([a.lat, a.lng], [b.lat, b.lng]);
}

export function getRadiusBounds(center: LatLng, radiusKm: number) {
  return geohashQueryBounds([center.lat, center.lng], radiusKm * 1000);
}

export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.max(100, Math.round(km * 1000))} m`;
  }
  return `${km.toFixed(1)} km`;
}

