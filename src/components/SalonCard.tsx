'use client';

import { useMemo } from 'react';
import type { Salon } from '@/types/salon';
import { calculateDistanceKm, getYandexMapsUrl } from '@/utils/geo';

interface SalonCardProps {
  salon: Salon;
  userCoords?: { lat: number; lng: number } | null;
  onBook: (salon: Salon) => void;
  onSelect?: (salon: Salon) => void;
  selected?: boolean;
}

export default function SalonCard({ salon, userCoords, onBook, onSelect, selected }: SalonCardProps) {
  const cheapest = useMemo(() => salon.masters.flatMap((master) => master.services).reduce<number | null>((min, service) => min === null ? service.priceByn : Math.min(min, service.priceByn), null), [salon]);
  const distance = userCoords ? calculateDistanceKm(userCoords.lat, userCoords.lng, salon.coordinates.lat, salon.coordinates.lng) : null;
  const masters = salon.masters.slice(0, 3);
  return (
    <article className={`card overflow-hidden transition ${selected ? 'ring-2 ring-emerald-700' : 'hover:-translate-y-0.5 hover:shadow-md'}`}>
      <button className="block w-full text-left" onClick={() => onSelect?.(salon)} aria-label={`Выбрать ${salon.name}`}>
        <div className="relative h-44 overflow-hidden bg-gray-100">
          {/* Remote salon photos are supplied by the project's SALONS dataset. */}
          <img src={salon.photoUrl} alt={salon.name} className="h-full w-full object-cover transition duration-500 hover:scale-105" loading="lazy" />
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold">{salon.type}</span>
          <span className="absolute bottom-3 right-3 rounded-full bg-white px-3 py-1 text-sm font-extrabold">★ {salon.rating.toFixed(1)}</span>
        </div>
      </button>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div><button className="text-left text-lg font-extrabold leading-tight hover:text-emerald-800" onClick={() => onSelect?.(salon)}>{salon.name}</button><p className="mb-0 mt-1 text-sm text-gray-500">{salon.address} · {salon.district}</p></div>
          <div className="shrink-0 text-right"><div className="text-sm font-extrabold">{cheapest !== null ? `от ${cheapest} BYN` : 'Цена по запросу'}</div><div className="mt-1 text-xs text-gray-500">{salon.reviewsCount} отзывов</div></div>
        </div>
        {distance !== null && <p className="mt-2 text-xs text-emerald-800">≈ {distance.toFixed(1)} км от вас</p>}
        <div className="mt-4 border-t border-gray-100 pt-3">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-400">Мастера</p>
          <div className="flex flex-wrap gap-2">{masters.map((master) => <span key={master.id} className="rounded-full bg-gray-50 px-2.5 py-1.5 text-xs text-gray-700">{master.name} <span className="font-bold text-emerald-800">★ {master.rating.toFixed(1)}</span></span>)}</div>
        </div>
        <div className="mt-4 flex gap-2">
          <button className="btn-primary flex-1" onClick={() => onBook(salon)}>Записаться</button>
          <a className="btn-secondary" href={getYandexMapsUrl(salon.coordinates.lat, salon.coordinates.lng)} target="_blank" rel="noreferrer" aria-label="Маршрут в Яндекс Картах">Маршрут ↗</a>
        </div>
      </div>
    </article>
  );
}
