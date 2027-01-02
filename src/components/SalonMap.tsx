'use client';

import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Salon, Coordinates } from '@/types/salon';
import { DEFAULT_MINSK_COORDS, fetchOsrmRoute } from '@/utils/geo';

interface SalonMapProps {
  salons: Salon[];
  selectedSalonId?: string | null;
  userCoords?: Coordinates | null;
  onSelectSalon?: (salon: Salon) => void;
}

const makeSalonIcon = (active: boolean, price: number | null) => L.divIcon({
  className: '',
  html: `<div class="map-price ${active ? 'active' : ''}">${price === null ? 'Салон' : `${price} BYN`}</div>`,
  iconSize: [58, 34],
  iconAnchor: [29, 17],
});

const userIcon = L.divIcon({ className: '', html: '<div class="map-user"></div>', iconSize: [15, 15], iconAnchor: [7, 7] });

function FitBounds({ salons, userCoords }: { salons: Salon[]; userCoords?: Coordinates | null }) {
  const map = useMap();
  useEffect(() => {
    if (salons.length > 0) {
      const points: L.LatLngExpression[] = salons.map((salon) => [salon.coordinates.lat, salon.coordinates.lng]);
      if (userCoords) points.push([userCoords.lat, userCoords.lng]);
      map.fitBounds(L.latLngBounds(points), { padding: [36, 36], maxZoom: 14 });
    } else {
      map.setView([DEFAULT_MINSK_COORDS.lat, DEFAULT_MINSK_COORDS.lng], 12);
    }
  }, [map, salons, userCoords]);
  return null;
}

export default function SalonMap({ salons, selectedSalonId, userCoords, onSelectSalon }: SalonMapProps) {
  const [route, setRoute] = useState<[number, number][] | null>(null);
  const selectedSalon = salons.find((salon) => salon.id === selectedSalonId);
  useEffect(() => {
    let cancelled = false;
    setRoute(null);
    if (userCoords && selectedSalon) {
      fetchOsrmRoute(userCoords.lat, userCoords.lng, selectedSalon.coordinates.lat, selectedSalon.coordinates.lng)
        .then((result) => { if (!cancelled) setRoute(result.coordinates); })
        .catch(() => { if (!cancelled) setRoute(null); });
    }
    return () => { cancelled = true; };
  }, [userCoords, selectedSalon]);
  const center = useMemo(() => [DEFAULT_MINSK_COORDS.lat, DEFAULT_MINSK_COORDS.lng] as [number, number], []);
  return (
    <div className="map-shell">
      <MapContainer center={center} zoom={12} scrollWheelZoom className="h-full">
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <FitBounds salons={salons} userCoords={userCoords} />
        {salons.map((salon) => (
          <Marker key={salon.id} position={[salon.coordinates.lat, salon.coordinates.lng]} icon={makeSalonIcon(selectedSalonId === salon.id, salon.masters.flatMap((master) => master.services).reduce<number | null>((min, service) => min === null ? service.priceByn : Math.min(min, service.priceByn), null))} eventHandlers={{ click: () => onSelectSalon?.(salon) }}>
            <Popup>
              <div style={{ minWidth: 190 }}>
                <strong>{salon.name}</strong>
                <div style={{ margin: '5px 0', color: '#64716a' }}>{salon.address}</div>
                <div>★ {salon.rating.toFixed(1)} · {salon.reviewsCount} отзывов</div>
                <button onClick={() => onSelectSalon?.(salon)} style={{ marginTop: 9, border: 0, borderRadius: 8, padding: '8px 11px', background: '#176b4b', color: 'white', fontWeight: 700 }}>Открыть салон</button>
              </div>
            </Popup>
          </Marker>
        ))}
        {route && route.length > 1 && <Polyline positions={route} pathOptions={{ color: '#176b4b', weight: 5, opacity: 0.8, dashArray: '9 7' }} />}
        {userCoords && <Marker position={[userCoords.lat, userCoords.lng]} icon={userIcon}><Popup>Вы здесь</Popup></Marker>}
      </MapContainer>
    </div>
  );
}
