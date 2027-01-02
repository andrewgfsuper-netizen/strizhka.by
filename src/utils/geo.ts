import { Coordinates } from '@/types/salon';

export const DEFAULT_MINSK_COORDS: Coordinates = {
  lat: 53.893,
  lng: 27.5674,
};

export interface RouteResult {
  coordinates: [number, number][];
  distanceKm: number;
  durationMinutes: number;
  isFallback: boolean;
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const EARTH_RADIUS_KM = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = EARTH_RADIUS_KM * c;

  return Math.round(distance * 10) / 10;
}

export function estimateWalkMinutes(distanceKm: number): number {
  if (distanceKm <= 0) return 1;
  return Math.max(1, Math.round((distanceKm / 5) * 60));
}

export function getYandexMapsUrl(salonLat: number, salonLng: number): string {
  return `https://yandex.by/maps/?rtext=~${salonLat},${salonLng}`;
}

export async function fetchOsrmRoute(
  userLat: number,
  userLng: number,
  salonLat: number,
  salonLng: number
): Promise<RouteResult> {
  const directDistanceKm = calculateDistanceKm(userLat, userLng, salonLat, salonLng);
  const fallbackResult: RouteResult = {
    coordinates: [
      [userLat, userLng],
      [salonLat, salonLng],
    ],
    distanceKm: directDistanceKm,
    durationMinutes: estimateWalkMinutes(directDistanceKm),
    isFallback: true,
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const url = `https://router.project-osrm.org/route/v1/foot/${userLng},${userLat};${salonLng},${salonLat}?overview=full&geometries=geojson`;

    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
    });

    if (!response.ok) {
      return fallbackResult;
    }

    const data = await response.json();

    if (!data?.routes || !Array.isArray(data.routes) || data.routes.length === 0) {
      return fallbackResult;
    }

    const route = data.routes[0];
    const geoJsonCoords: [number, number][] | undefined = route?.geometry?.coordinates;

    if (!geoJsonCoords || geoJsonCoords.length < 2) {
      return fallbackResult;
    }

    const leafletCoords: [number, number][] = geoJsonCoords.map(([lng, lat]) => [lat, lng]);
    const distanceKm = Math.round((route.distance / 1000) * 10) / 10;
    const durationMinutes = Math.max(1, Math.round(route.duration / 60));

    return {
      coordinates: leafletCoords,
      distanceKm,
      durationMinutes,
      isFallback: false,
    };
  } catch {
    return fallbackResult;
  } finally {
    clearTimeout(timeoutId);
  }
}
