'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { Booking } from '@/types/salon';

const BOOKINGS_KEY = 'strizhka-by-bookings-v1';
function readBookings(): Booking[] { try { const value = localStorage.getItem(BOOKINGS_KEY); const parsed: unknown = value ? JSON.parse(value) : []; return Array.isArray(parsed) ? parsed as Booking[] : []; } catch { return []; } }
const dateLabel = (date: string) => new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(`${date}T12:00:00`));

export default function AdminPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  useEffect(() => { setBookings(readBookings()); }, []);
  const filtered = useMemo(() => bookings.filter((booking) => `${booking.clientName} ${booking.clientPhone} ${booking.salonName} ${booking.masterName} ${booking.serviceName}`.toLocaleLowerCase('ru').includes(query.toLocaleLowerCase('ru'))).sort((a,b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)), [bookings, query]);
  const remove = (id: string) => { const next = bookings.filter((booking) => booking.id !== id); setBookings(next); localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next)); setNotice('Запись удалена из локального списка.'); };
  const clearAll = () => { if (!window.confirm('Удалить все записи из этого браузера?')) return; setBookings([]); localStorage.removeItem(BOOKINGS_KEY); setNotice('Все локальные записи удалены.'); };
  const exportCsv = () => {
    const headers = ['Дата','Время','Салон','Адрес','Мастер','Услуга','Цена BYN','Клиент','Телефон'];
    const rows = filtered.map((b) => [b.date,b.time,b.salonName,b.salonAddress,b.masterName,b.serviceName,String(b.priceByn),b.clientName,b.clientPhone]);
    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"','""')}"`).join(';')).join('\r\n');
    const blob = new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'strizhka-bookings.csv'; link.click(); URL.revokeObjectURL(url);
  };

  return <main className="min-h-screen bg-[#f7f8f6]"><header className="border-b border-gray-200 bg-white"><div className="container flex h-[70px] items-center justify-between"><Link href="/" className="text-xl font-black no-underline">strizhka<span className="text-emerald-700">.by</span></Link><Link href="/" className="btn-secondary !py-2 text-sm no-underline">← На главную</Link></div></header><div className="container py-9"><div className="mb-7"><p className="mb-1 text-xs font-bold uppercase tracking-widest text-emerald-700">Управление</p><h1 className="m-0 text-3xl font-black">Панель администратора</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">Список демонстрационных онлайн-записей, созданных в этом браузере. Это клиентская MVP-панель, а не защищённая серверная админка.</p></div>
      <div className="mb-5 grid gap-3 sm:grid-cols-3"><div className="card p-5"><p className="m-0 text-xs font-bold uppercase text-gray-400">Всего записей</p><p className="mb-0 mt-2 text-3xl font-black">{bookings.length}</p></div><div className="card p-5"><p className="m-0 text-xs font-bold uppercase text-gray-400">Клиентов</p><p className="mb-0 mt-2 text-3xl font-black">{new Set(bookings.map((b) => b.clientPhone)).size}</p></div><div className="card p-5"><p className="m-0 text-xs font-bold uppercase text-gray-400">Сумма записей</p><p className="mb-0 mt-2 text-3xl font-black">{bookings.reduce((sum,b) => sum + b.priceByn, 0)} <span className="text-base">BYN</span></p></div></div>
      <section className="card p-4 md:p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="m-0 text-xl font-extrabold">Записи клиентов</h2><div className="flex flex-wrap gap-2"><button className="btn-secondary text-sm" onClick={exportCsv} disabled={filtered.length === 0}>Экспорт CSV</button><button className="btn-secondary !border-red-200 !text-red-600 text-sm" onClick={clearAll} disabled={bookings.length === 0}>Очистить все</button></div></div><input className="field mb-4" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Поиск по клиенту, телефону, салону или мастеру" />{notice && <p className="mb-3 text-sm text-emerald-800">{notice}</p>}
        {filtered.length === 0 ? <div className="rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-500">{bookings.length ? 'По запросу ничего не найдено.' : 'Записей пока нет. Создайте тестовую запись на главной странице.'}</div> : <div className="overflow-x-auto"><table className="w-full min-w-[850px] border-collapse text-left text-sm"><thead><tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-400"><th className="px-3 py-3">Дата / время</th><th className="px-3 py-3">Клиент</th><th className="px-3 py-3">Салон / мастер</th><th className="px-3 py-3">Услуга</th><th className="px-3 py-3">Цена</th><th className="px-3 py-3">Действие</th></tr></thead><tbody>{filtered.map((booking) => <tr key={booking.id} className="border-b border-gray-100 last:border-0"><td className="px-3 py-4 font-semibold">{dateLabel(booking.date)}<span className="block text-xs text-gray-500">{booking.time}</span></td><td className="px-3 py-4"><strong>{booking.clientName}</strong><span className="block text-xs text-gray-500">{booking.clientPhone}</span></td><td className="px-3 py-4"><strong>{booking.salonName}</strong><span className="block text-xs text-gray-500">{booking.masterName}</span></td><td className="px-3 py-4">{booking.serviceName}</td><td className="px-3 py-4 font-bold">{booking.priceByn} BYN</td><td className="px-3 py-4"><button className="font-bold text-red-600 hover:underline" onClick={() => remove(booking.id)}>Удалить</button></td></tr>)}</tbody></table></div>}
      </section><p className="mt-5 text-xs leading-5 text-gray-400">Важно: localStorage доступен только текущему браузеру и не обеспечивает авторизацию, разграничение доступа, резервное копирование или общую базу. Перед публичным запуском замените его серверным API и БД, а админку защитите авторизацией.</p>
    </div></main>;
}
