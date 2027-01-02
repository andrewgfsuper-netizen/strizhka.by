'use client';

import type { Booking } from '@/types/salon';

interface MyBookingsDrawerProps { open: boolean; bookings: Booking[]; onClose: () => void; onCancel: (id: string) => void; }
const formatDate = (value: string) => { const date = new Date(`${value}T12:00:00`); return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(date); };

export default function MyBookingsDrawer({ open, bookings, onClose, onCancel }: MyBookingsDrawerProps) {
  if (!open) return null;
  return <div className="drawer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <aside className="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="my-bookings-title">
      <div className="mb-6 flex items-center justify-between"><div><p className="mb-1 text-xs font-bold uppercase tracking-widest text-emerald-700">Личный кабинет</p><h2 id="my-bookings-title" className="m-0 text-2xl font-extrabold">Мои записи</h2></div><button className="rounded-full bg-gray-100 px-3 py-2 text-lg" onClick={onClose} aria-label="Закрыть">×</button></div>
      {bookings.length === 0 ? <div className="rounded-2xl bg-gray-50 p-8 text-center"><div className="mb-3 text-4xl">✂</div><h3 className="font-bold">Пока нет записей</h3><p className="text-sm text-gray-500">Выберите салон и удобное время — запись появится здесь.</p><button className="btn-primary mt-2" onClick={onClose}>Найти мастера</button></div> : <div className="space-y-3">{bookings.slice().sort((a,b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)).map((booking) => <article key={booking.id} className="rounded-2xl border border-gray-200 p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="m-0 font-extrabold">{booking.salonName}</h3><p className="mb-2 mt-1 text-xs text-gray-500">{booking.salonAddress}</p></div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">Подтверждена</span></div><div className="grid grid-cols-2 gap-2 rounded-xl bg-gray-50 p-3 text-sm"><div><span className="block text-xs text-gray-500">Дата и время</span><strong>{formatDate(booking.date)}, {booking.time}</strong></div><div><span className="block text-xs text-gray-500">Стоимость</span><strong>{booking.priceByn} BYN</strong></div><div><span className="block text-xs text-gray-500">Мастер</span><strong>{booking.masterName}</strong></div><div><span className="block text-xs text-gray-500">Услуга</span><strong>{booking.serviceName}</strong></div></div><div className="mt-3 flex items-center justify-between gap-3 text-xs text-gray-500"><span>Клиент: {booking.clientName}</span><button className="font-bold text-red-600 hover:underline" onClick={() => { if (window.confirm('Отменить эту запись?')) onCancel(booking.id); }}>Отменить</button></div></article>)}</div>}
      <p className="mt-6 text-xs text-gray-400">Записи хранятся локально в текущем браузере и не синхронизируются между устройствами.</p>
    </aside>
  </div>;
}
