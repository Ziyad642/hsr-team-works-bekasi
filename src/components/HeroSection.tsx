'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import type { StoreSettings } from '@/types';

interface HeroSectionProps {
  store: StoreSettings | null;
  readyCount: number;
  loading?: boolean;
  onOpenBooking: () => void;
}

const HIGHLIGHTS = [
  { icon: ShieldCheck, label: 'Stok Ready Lokal' },
  { icon: Wrench, label: 'Free Fitting' },
  { icon: CheckCircle2, label: 'Spooring & Balancing' },
];

export function HeroSection({
  store,
  readyCount,
  loading = false,
  onOpenBooking,
}: HeroSectionProps) {
  const [heroImgOk, setHeroImgOk] = useState(true);
  const storeName = store?.store_name || 'HSR Team Works Bekasi';
  const tagline =
    store?.tagline || 'Smart Fitment Catalog & Booking Free Fitting';

  return (
    <section className="relative bg-hsr-dark text-white overflow-hidden">
      {/* Subtle architectural grid & radial red glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 sm:h-[420px] sm:w-[420px] rounded-full bg-hsr-red/25 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-gray-100">
              <span
                className={`h-2 w-2 rounded-full ${
                  loading
                    ? 'bg-amber-400 animate-pulse'
                    : readyCount > 0
                    ? 'bg-emerald-400 animate-pulse'
                    : 'bg-gray-400'
                }`}
              />
              <span>
                {loading
                  ? 'Memuat jumlah stok ready...'
                  : `${readyCount} Model Ready Stock`}
              </span>
            </div>

            <div className="space-y-3">
              <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-hsr-red">
                {storeName}
              </p>
              <h1 className="font-display font-extrabold uppercase tracking-tight leading-[1.08] text-2xl sm:text-4xl lg:text-5xl text-white">
                {tagline}
              </h1>
              <p className="text-sm sm:text-base lg:text-lg text-gray-300 max-w-2xl leading-relaxed">
                Cek kecocokan PCD, ring, dan offset mobil Anda secara instan sebelum
                datang. Coba pasang langsung (fitting) gratis tanpa kewajiban beli.
              </p>
            </div>

            {/* USP Pills */}
            <div className="flex flex-wrap gap-2.5 sm:gap-3">
              {HIGHLIGHTS.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs sm:text-sm font-semibold text-gray-100"
                >
                  <Icon className="h-4 w-4 text-hsr-red shrink-0" />
                  <span>{label}</span>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <a
                href="#fitment-finder"
                className="hsr-btn-primary w-full sm:w-auto px-6 py-3"
              >
                Cek Kecocokan Mobil
                <ArrowRight className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={onOpenBooking}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] w-full sm:w-auto px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm sm:text-base transition-colors"
              >
                <CalendarCheck className="h-4 w-4" />
                Booking Free Fitting
              </button>
            </div>

            {store?.address && (
              <div className="flex items-start gap-2 text-xs sm:text-sm text-gray-400 pt-1">
                <MapPin className="h-4 w-4 text-hsr-red shrink-0 mt-0.5" />
                <span className="leading-snug">{store.address}</span>
              </div>
            )}
          </div>

          {/* Right Visual */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-gradient-to-br from-gray-800 to-gray-950 shadow-2xl aspect-[16/10] lg:aspect-[4/3]">
              {heroImgOk ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src="/images/hero-wheel.jpg"
                  alt={`Koleksi velg sporty ${storeName}`}
                  className="h-full w-full object-cover"
                  onError={() => setHeroImgOk(false)}
                />
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-gray-800 via-gray-900 to-black">
                  <div className="h-32 w-32 rounded-full border-4 border-hsr-red/80 flex items-center justify-center shadow-inner mb-3">
                    <span className="font-display text-4xl font-extrabold tracking-widest text-white">
                      HSR
                    </span>
                  </div>
                  <p className="text-xs uppercase tracking-widest text-gray-400">
                    Smart Fitment Studio
                  </p>
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-gray-950/90 via-gray-950/15 to-transparent" />

              {/* Floating info card inside hero image */}
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 rounded-xl bg-gray-950/80 backdrop-blur-md border border-white/15 p-3 sm:p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-hsr-red font-bold">
                    Jadwal Operasional
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-white truncate">
                    {store?.opening_hours_weekday || 'Cek jam buka di footer'}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[11px] text-gray-400">Layanan Cepat</p>
                  <p className="text-xs sm:text-sm font-bold text-emerald-400">
                    Gratis Pasang*
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
