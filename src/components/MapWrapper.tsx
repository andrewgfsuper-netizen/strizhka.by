'use client';

import dynamic from 'next/dynamic';
import type { Salon, Coordinates } from '@/types/salon';

const SalonMap = dynamic(() => import('@/components/SalonMap'), {
  ssr: false,
  loading: () => <div className="map-shell flex items-center justify-center bg-white text-sm text-gray-500">Загружаем карту Минска…</div>,
});

interface MapWrapperProps {
  salons: Salon[];
  selectedSalonId?: string | null;
  userCoords?: Coordinates | null;
  onSelectSalon?: (salon: Salon) => void;
}

export default function MapWrapper(props: MapWrapperProps) {
  return <SalonMap {...props} />;
}
