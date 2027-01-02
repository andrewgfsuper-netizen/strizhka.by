import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Strizhka.by — найди своего мастера в Минске',
  description: 'Умный поиск парикмахерских, барбершопов и топ-мастеров Минска. Сравнивайте рейтинг, цены и свободное время.',
  applicationName: 'Strizhka.by',
  manifest: '/manifest.json',
  icons: { icon: '/favicon.ico', apple: '/icons/icon-192.png' },
};

export const viewport: Viewport = { themeColor: '#176b4b', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}<script dangerouslySetInnerHTML={{ __html: `if ('serviceWorker' in navigator) { window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => undefined)); }` }} /></body></html>;
}
