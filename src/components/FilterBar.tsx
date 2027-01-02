'use client';

import type { SalonType, ServiceType } from '@/types/salon';

export interface SalonFilters {
  query: string;
  district: string;
  type: SalonType | 'Все типы';
  service: ServiceType | 'Любая услуга';
  minRating: number;
  sort: 'recommended' | 'rating' | 'price';
}

interface FilterBarProps {
  value: SalonFilters;
  districts: string[];
  onChange: (next: SalonFilters) => void;
  resultCount: number;
}

const types: Array<SalonType | 'Все типы'> = ['Все типы', 'Барбершоп', 'Салон красоты', 'Парикмахерская'];
const services: Array<ServiceType | 'Любая услуга'> = ['Любая услуга', 'Мужская стрижка', 'Женская стрижка', 'Стрижка бороды', 'Окрашивание', 'Детская стрижка'];

export default function FilterBar({ value, districts, onChange, resultCount }: FilterBarProps) {
  const update = <K extends keyof SalonFilters>(key: K, next: SalonFilters[K]) => onChange({ ...value, [key]: next });
  return (
    <section className="card p-4 md:p-5">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <label className="block text-xs font-bold uppercase tracking-wide text-gray-500 md:col-span-2 xl:col-span-1">Поиск
          <input className="field mt-1.5" value={value.query} onChange={(e) => update('query', e.target.value)} placeholder="Салон, мастер или адрес" />
        </label>
        <label className="block text-xs font-bold uppercase tracking-wide text-gray-500">Район
          <select className="field mt-1.5" value={value.district} onChange={(e) => update('district', e.target.value)}><option value="Все районы">Все районы</option>{districts.map((district) => <option key={district}>{district}</option>)}</select>
        </label>
        <label className="block text-xs font-bold uppercase tracking-wide text-gray-500">Тип заведения
          <select className="field mt-1.5" value={value.type} onChange={(e) => update('type', e.target.value as SalonFilters['type'])}>{types.map((type) => <option key={type}>{type}</option>)}</select>
        </label>
        <label className="block text-xs font-bold uppercase tracking-wide text-gray-500">Услуга
          <select className="field mt-1.5" value={value.service} onChange={(e) => update('service', e.target.value as SalonFilters['service'])}>{services.map((service) => <option key={service}>{service}</option>)}</select>
        </label>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-gray-500">Рейтинг:</span>
          {[0, 4.5, 4.8, 4.9].map((rating) => <button key={rating} className={`pill ${value.minRating === rating ? 'active' : ''}`} onClick={() => update('minRating', rating)}>{rating === 0 ? 'Любой' : `${rating}+ ★`}</button>)}
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500" htmlFor="salon-sort">Сортировка</label>
          <select id="salon-sort" className="field !w-auto !py-2 text-sm" value={value.sort} onChange={(e) => update('sort', e.target.value as SalonFilters['sort'])}>
            <option value="recommended">По рекомендации</option><option value="rating">По рейтингу</option><option value="price">Сначала дешевле</option>
          </select>
        </div>
      </div>
      <p className="mb-0 mt-3 text-xs text-gray-500">Найдено заведений: <strong className="text-gray-800">{resultCount}</strong></p>
    </section>
  );
}
