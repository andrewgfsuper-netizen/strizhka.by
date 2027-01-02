'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Booking, Coordinates, Salon } from '@/types/salon';
import { SALONS } from '@/data/salons';
import FilterBar, { type SalonFilters } from '@/components/FilterBar';
import MapWrapper from '@/components/MapWrapper';
import SalonCard from '@/components/SalonCard';
import BookingModal from '@/components/BookingModal';
import MyBookingsDrawer from '@/components/MyBookingsDrawer';

const BOOKINGS_KEY = 'strizhka-by-bookings-v1';
const initialFilters: SalonFilters = { query: '', district: 'Все районы', type: 'Все типы', service: 'Любая услуга', minRating: 0, sort: 'recommended' };

function readBookings(): Booking[] {
  try { const raw = localStorage.getItem(BOOKINGS_KEY); const parsed: unknown = raw ? JSON.parse(raw) : []; return Array.isArray(parsed) ? parsed as Booking[] : []; } catch { return []; }
}

export default function HomePage() {
  const [filters, setFilters] = useState<SalonFilters>(initialFilters);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingSalon, setBookingSalon] = useState<Salon | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedSalonId, setSelectedSalonId] = useState<string | null>(null);
  const [userCoords, setUserCoords] = useState<Coordinates | null>(null);
  const [geoMessage, setGeoMessage] = useState('');
  const [view, setView] = useState<'list' | 'map'>('list');

  useEffect(() => {
    setBookings(readBookings());
    const sync = (event: StorageEvent) => { if (event.key === BOOKINGS_KEY) setBookings(readBookings()); };
    window.addEventListener('storage', sync); return () => window.removeEventListener('storage', sync);
  }, []);
  useEffect(() => { try { localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings)); } catch { setGeoMessage('Не удалось сохранить запись в локальном хранилище браузера.'); } }, [bookings]);

  const districts = useMemo(() => Array.from(new Set(SALONS.map((salon) => salon.district))).sort((a,b) => a.localeCompare(b, 'ru')), []);
  const filteredSalons = useMemo(() => {
    const query = filters.query.trim().toLocaleLowerCase('ru');
    const result = SALONS.filter((salon) => {
      const searchable = [salon.name, salon.address, salon.district, ...salon.masters.map((master) => `${master.name} ${master.specialization}`)].join(' ').toLocaleLowerCase('ru');
      return (!query || searchable.includes(query)) && (filters.district === 'Все районы' || salon.district === filters.district) && (filters.type === 'Все типы' || salon.type === filters.type) && salon.rating >= filters.minRating && (filters.service === 'Любая услуга' || salon.masters.some((master) => master.services.some((service) => service.name === filters.service)));
    });
    if (filters.sort === 'rating') result.sort((a,b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount);
    if (filters.sort === 'price') result.sort((a,b) => Math.min(...a.masters.flatMap((m) => m.services.map((s) => s.priceByn))) - Math.min(...b.masters.flatMap((m) => m.services.map((s) => s.priceByn))));
    return result;
  }, [filters]);

  const locateMe = () => {
    if (!navigator.geolocation) { setGeoMessage('Браузер не поддерживает определение местоположения.'); return; }
    setGeoMessage('Определяем ваше местоположение…');
    navigator.geolocation.getCurrentPosition((position) => { setUserCoords({ lat: position.coords.latitude, lng: position.coords.longitude }); setGeoMessage('Местоположение определено.'); }, () => setGeoMessage('Не удалось получить геопозицию. Проверьте разрешение браузера.'), { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  };

  const handleBooked = (booking: Booking) => { setBookings((current) => [booking, ...current]); setBookingSalon(null); setDrawerOpen(true); };
  const cancelBooking = (id: string) => setBookings((current) => current.filter((booking) => booking.id !== id));
  const selectSalon = (salon: Salon) => { setSelectedSalonId(salon.id); if (window.innerWidth < 900) setView('list'); };

  return <main className="min-h-screen">
    <header className="border-b border-gray-200 bg-white"><div className="container flex h-[72px] items-center justify-between gap-4"><a href="/" className="flex items-center gap-2 no-underline"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-800 text-xl text-white">✂</span><span><strong className="block text-xl font-black tracking-tight">strizhka<span className="text-emerald-700">.by</span></strong><span className="block text-[10px] font-bold uppercase tracking-[.19em] text-gray-400">Твой мастер в Минске</span></span></a><nav className="flex items-center gap-2"><a href="#catalog" className="hidden px-3 py-2 text-sm font-semibold text-gray-600 hover:text-emerald-800 sm:block">Каталог</a><a href="/admin" className="hidden px-3 py-2 text-sm font-semibold text-gray-600 hover:text-emerald-800 sm:block">Админка</a><button className="btn-secondary !px-3 !py-2.5 text-sm" onClick={() => setDrawerOpen(true)}>Мои записи <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-900">{bookings.length}</span></button></nav></div></header>

    <section className="relative overflow-hidden bg-[#eaf2ed]"><div className="container grid gap-8 py-12 md:grid-cols-[1.1fr_.9fr] md:items-center md:py-16"><div><span className="inline-flex rounded-full bg-white px-3 py-1.5 text-xs font-bold text-emerald-800">МИНСК · ОНЛАЙН-ЗАПИСЬ</span><h1 className="mb-4 mt-4 max-w-2xl text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl">Хорошая стрижка начинается <span className="text-emerald-800">с правильного мастера.</span></h1><p className="max-w-xl text-base leading-7 text-gray-600">Сравнивайте салоны и барбершопы Минска по рейтингу, ценам и свободным окнам. Выбирайте своего мастера без лишних звонков.</p><div className="mt-6 flex flex-wrap gap-3"><a href="#catalog" className="btn-primary no-underline">Найти мастера <span>→</span></a><button className="btn-secondary" onClick={locateMe}>◎ Найти рядом</button></div>{geoMessage && <p className="mt-3 text-xs text-gray-500">{geoMessage}</p>}</div><div className="relative hidden h-[250px] overflow-hidden rounded-[26px] bg-[#d8e5dc] md:block"><img src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1000&q=85" alt="Интерьер современного барбершопа" className="h-full w-full object-cover" /><div className="absolute bottom-4 left-4 rounded-2xl bg-white/95 p-4 shadow-lg"><div className="text-xs font-bold uppercase tracking-wider text-gray-400">Выбор клиентов</div><div className="mt-1 text-lg font-extrabold">8 салонов Минска</div><div className="text-sm text-emerald-800">Рейтинг до 4.9 ★</div></div></div></div></section>

    <section id="catalog" className="container py-9"><div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="mb-1 text-xs font-bold uppercase tracking-[.18em] text-emerald-700">Каталог заведений</p><h2 className="m-0 text-2xl font-black sm:text-3xl">Найдите своего мастера</h2></div><button className="btn-secondary" onClick={() => setDrawerOpen(true)}>Мои записи ({bookings.length})</button></div>
      <FilterBar value={filters} districts={districts} onChange={setFilters} resultCount={filteredSalons.length} />
      <div className="mb-4 mt-6 flex items-center justify-between"><p className="m-0 text-sm text-gray-500">Салоны и барбершопы Минска</p><div className="flex rounded-xl border border-gray-200 bg-white p-1"><button className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${view === 'list' ? 'bg-emerald-800 text-white' : 'text-gray-500'}`} onClick={() => setView('list')}>Список</button><button className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${view === 'map' ? 'bg-emerald-800 text-white' : 'text-gray-500'}`} onClick={() => setView('map')}>Карта</button></div></div>
      {view === 'map' ? <MapWrapper salons={filteredSalons} selectedSalonId={selectedSalonId} userCoords={userCoords} onSelectSalon={selectSalon} /> : <div className="grid gap-5 lg:grid-cols-2">{filteredSalons.map((salon) => <SalonCard key={salon.id} salon={salon} userCoords={userCoords} selected={selectedSalonId === salon.id} onSelect={selectSalon} onBook={setBookingSalon} />)}</div>}
      {view === 'list' && filteredSalons.length === 0 && <div className="card p-10 text-center"><div className="text-4xl">⌕</div><h3 className="mt-3 text-xl font-extrabold">Ничего не найдено</h3><p className="text-sm text-gray-500">Попробуйте изменить запрос или сбросить фильтры.</p><button className="btn-secondary mt-2" onClick={() => setFilters(initialFilters)}>Сбросить фильтры</button></div>}
      {view === 'map' && filteredSalons.length === 0 && <div className="mt-3 text-center text-sm text-gray-500">По заданным фильтрам салонов нет.</div>}
    </section>

    <footer className="mt-8 border-t border-gray-200 bg-white"><div className="container flex flex-col justify-between gap-3 py-6 text-sm text-gray-500 sm:flex-row"><span>© {new Date().getFullYear()} Strizhka.by · Минск</span><span>Демо-каталог. Данные салонов и расписание требуют актуализации перед запуском.</span><a href="/admin" className="font-semibold text-emerald-800">Панель администратора</a></div></footer>
    <BookingModal salon={bookingSalon} onClose={() => setBookingSalon(null)} onBooked={handleBooked} />
    <MyBookingsDrawer open={drawerOpen} bookings={bookings} onClose={() => setDrawerOpen(false)} onCancel={cancelBooking} />
  </main>;
}
