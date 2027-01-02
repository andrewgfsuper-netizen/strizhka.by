'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Booking, BookingDay, Master, Salon, ServiceType } from '@/types/salon';

interface BookingModalProps {
  salon: Salon | null;
  onClose: () => void;
  onBooked: (booking: Booking) => void;
}

const todayLabel = () => new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(new Date());
const tomorrowLabel = () => { const date = new Date(); date.setDate(date.getDate() + 1); return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(date); };

export default function BookingModal({ salon, onClose, onBooked }: BookingModalProps) {
  const [masterId, setMasterId] = useState('');
  const [serviceName, setServiceName] = useState<ServiceType | ''>('');
  const [day, setDay] = useState<BookingDay>('today');
  const [time, setTime] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!salon) return;
    const first = salon.masters[0];
    setMasterId(first?.id ?? '');
    setServiceName(first?.services[0]?.name ?? '');
    setDay('today'); setTime(''); setClientName(''); setClientPhone(''); setError('');
  }, [salon]);

  const master: Master | undefined = salon?.masters.find((item) => item.id === masterId);
  const service = master?.services.find((item) => item.name === serviceName);
  const slots = useMemo(() => master?.schedule[day].filter((slot) => slot.isAvailable) ?? [], [master, day]);

  useEffect(() => { if (!slots.some((slot) => slot.time === time)) setTime(''); }, [slots, time]);
  if (!salon) return null;

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!master || !service || !time) { setError('Выберите мастера, услугу и свободное время.'); return; }
    const cleanPhone = clientPhone.trim();
    if (!/^\+?[0-9 ()-]{7,20}$/.test(cleanPhone)) { setError('Укажите корректный номер телефона.'); return; }
    const date = new Date(); if (day === 'tomorrow') date.setDate(date.getDate() + 1);
    const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    onBooked({ id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `booking-${Date.now()}`, salonId: salon.id, salonName: salon.name, salonAddress: salon.address, masterName: master.name, serviceName: service.name, priceByn: service.priceByn, date: dateString, time, clientName: clientName.trim(), clientPhone: cleanPhone, createdAt: new Date().toISOString() });
  };

  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="booking-title">
      <div className="mb-5 flex items-start justify-between gap-4"><div><p className="mb-1 text-xs font-bold uppercase tracking-widest text-emerald-700">Онлайн-запись</p><h2 id="booking-title" className="mb-1 text-2xl font-extrabold">{salon.name}</h2><p className="m-0 text-sm text-gray-500">{salon.address}</p></div><button onClick={onClose} className="rounded-full bg-gray-100 px-3 py-2 text-lg" aria-label="Закрыть">×</button></div>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-bold">Мастер<select className="field mt-1.5" value={masterId} onChange={(e) => { const next = salon.masters.find((item) => item.id === e.target.value); setMasterId(e.target.value); setServiceName(next?.services[0]?.name ?? ''); setTime(''); }}>{salon.masters.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.grade} · ★ {item.rating.toFixed(1)}</option>)}</select></label>
        <label className="block text-sm font-bold">Услуга<select className="field mt-1.5" value={serviceName} onChange={(e) => { setServiceName(e.target.value as ServiceType); setTime(''); }}>{master?.services.map((item) => <option key={item.name} value={item.name}>{item.name} — {item.priceByn} BYN · {item.durationMinutes} мин.</option>)}</select></label>
        {service && <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">Стоимость: <strong>{service.priceByn} BYN</strong> · длительность {service.durationMinutes} минут</div>}
        <div><p className="mb-2 text-sm font-bold">Дата</p><div className="grid grid-cols-2 gap-2"><button type="button" className={`pill !rounded-xl !py-3 ${day === 'today' ? 'active' : ''}`} onClick={() => { setDay('today'); setTime(''); }}>Сегодня <span className="block text-xs font-normal">{todayLabel()}</span></button><button type="button" className={`pill !rounded-xl !py-3 ${day === 'tomorrow' ? 'active' : ''}`} onClick={() => { setDay('tomorrow'); setTime(''); }}>Завтра <span className="block text-xs font-normal">{tomorrowLabel()}</span></button></div></div>
        <div><p className="mb-2 text-sm font-bold">Свободное время</p>{slots.length ? <div className="grid grid-cols-4 gap-2">{slots.map((slot) => <button type="button" key={slot.time} className={`pill !rounded-lg ${time === slot.time ? 'active' : ''}`} onClick={() => setTime(slot.time)}>{slot.time}</button>)}</div> : <p className="rounded-xl bg-gray-50 p-3 text-sm text-gray-500">На выбранную дату свободных окон нет. Попробуйте другого мастера или дату.</p>}</div>
        <div className="grid gap-3 sm:grid-cols-2"><label className="block text-sm font-bold">Ваше имя<input className="field mt-1.5" required minLength={2} maxLength={70} value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Как к вам обращаться" /></label><label className="block text-sm font-bold">Телефон<input className="field mt-1.5" required type="tel" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} placeholder="+375 29 000-00-00" /></label></div>
        {error && <p role="alert" className="m-0 text-sm font-semibold text-red-600">{error}</p>}
        <button className="btn-primary w-full !py-3.5" type="submit" disabled={!master || !service || !time}>Подтвердить запись</button>
        <p className="m-0 text-center text-xs text-gray-400">Демо-запись сохраняется в этом браузере. Для реального бронирования потребуется серверная база данных.</p>
      </form>
    </section>
  </div>;
}
