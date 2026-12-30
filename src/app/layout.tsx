import type { Metadata, Viewport } from 'next';
import { Barlow_Condensed, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-barlow-condensed',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'HSR Team Works Bekasi — Smart Fitment Catalog & Booking Fitting',
  description:
    'Katalog velg HSR ready stock lokal Bekasi Timur, cek kecocokan mobil (Smart Fitment Finder), kalkulator tukar tambah, dan booking Free Fitting langsung ke toko.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#111827',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakarta.variable} ${barlowCondensed.variable}`}>
      <body className="font-sans overflow-x-hidden bg-white text-hsr-dark">
        {children}
      </body>
    </html>
  );
}
