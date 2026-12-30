'use client';

import React, { useMemo, useState } from 'react';
import { CalendarCheck, CheckCircle2, RotateCcw, Search, X } from 'lucide-react';
import { WheelIllustration } from '@/components/WheelIllustration';
import { formatRupiah, wheelMatchesPcd } from '@/lib/format';
import type { FitmentRecommendation, Wheel } from '@/types';

interface WheelCatalogProps {
  wheels: Wheel[];
  activeRecommendation: FitmentRecommendation | null;
  onResetRecommendation: () => void;
  onBookWheel: (wheel: Wheel) => void;
}

const RING_FILTERS = ['Semua', 14, 15, 16, 17, 18, 19, 20] as const;

export function WheelCatalog({
  wheels,
  activeRecommendation,
  onResetRecommendation,
  onBookWheel,
}: WheelCatalogProps) {
  const [selectedRing, setSelectedRing] = useState<string | number>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredWheels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return wheels.filter((w) => {
      if (selectedRing !== 'Semua' && w.ring !== selectedRing) {
        return false;
      }
      if (activeRecommendation) {
        const pcdOk = wheelMatchesPcd(w.pcd, activeRecommendation.pcd);
        const ringOk = activeRecommendation.recommendedRings.includes(w.ring);
        if (!pcdOk || !ringOk) return false;
      }
      if (q) {
        const hay = `${w.name} ${w.color} ${w.pcd} R${w.ring} ${w.offset_et}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [wheels, selectedRing, activeRecommendation, searchQuery]);

  const resetAllFilters = () => {
    setSelectedRing('Semua');
    setSearchQuery('');
    onResetRecommendation();
  };

  return (
    <section id="katalog" className="scroll-mt-20 py-10 sm:py-14 lg:py-16 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-hsr-red">
              Ready Stock Lokal
            </span>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold uppercase tracking-tight text-hsr-dark mt-1">
              Katalog Velg HSR
            </h2>
            <p className="text-sm sm:text-base text-gray-600 mt-1">
              Harga transparan untuk 1 set (4 pcs) velg atau paket lengkap ban
              Accelera / Forceum / Zeetex.
            </p>
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-72 shrink-0">
            <Search className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama velg, PCD, warna..."
              className="hsr-input pl-10 pr-9"
              aria-label="Cari velg"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-gray-400 hover:text-gray-700"
                aria-label="Hapus pencarian"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Ring Filter Pills (Horizontal Scrollable on Mobile) */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 mb-5">
          {RING_FILTERS.map((ring) => {
            const active = selectedRing === ring;
            return (
              <button
                key={String(ring)}
                type="button"
                onClick={() => setSelectedRing(ring)}
                className={`shrink-0 min-h-[44px] px-5 rounded-full text-sm font-bold border transition-all ${
                  active
                    ? 'bg-hsr-dark border-hsr-dark text-white shadow-sm'
                    : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                {ring === 'Semua' ? 'Semua Ring' : `R${ring}`}
              </button>
            );
          })}
        </div>

        {/* Active Smart Fitment Filter Banner */}
        {activeRecommendation && (
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-red-50 border border-red-200 px-4 py-3">
            <div className="flex items-start sm:items-center gap-2.5 text-sm text-gray-800">
              <CheckCircle2 className="h-5 w-5 text-hsr-red shrink-0 mt-0.5 sm:mt-0" />
              <span>
                Menampilkan velg cocok untuk{' '}
                <strong>
                  {activeRecommendation.car.brand} {activeRecommendation.car.model}
                </strong>{' '}
                (PCD {activeRecommendation.pcd} •{' '}
                {activeRecommendation.recommendedRings.map((r) => `R${r}`).join('/')})
              </span>
            </div>
            <button
              type="button"
              onClick={onResetRecommendation}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-white border border-red-200 text-xs font-bold text-hsr-red hover:bg-red-100/60 transition shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Tampilkan Semua
            </button>
          </div>
        )}

        {/* Result Count */}
        <p className="text-xs font-semibold text-gray-500 mb-4">
          Menampilkan <strong className="text-gray-900">{filteredWheels.length}</strong>{' '}
          dari {wheels.length} model velg
        </p>

        {/* Wheel Cards Grid */}
        {wheels.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-hsr-surface p-10 text-center">
            <p className="text-base font-bold text-gray-800">
              Belum ada stok velg di katalog
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Tambahkan produk velg melalui dashboard admin untuk menampilkannya di
              halaman ini.
            </p>
          </div>
        ) : filteredWheels.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-hsr-surface p-10 text-center">
            <p className="text-base font-bold text-gray-800">
              Belum ada velg yang cocok dengan filter ini
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Coba ubah pilihan Ring atau reset filter pencarian untuk melihat semua
              stok lokal.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="hsr-btn-dark mt-4"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Semua Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredWheels.map((wheel) => {
              const isReady = wheel.status === 'ready';
              return (
                <article
                  key={wheel.id}
                  className="group rounded-2xl border border-gray-200 bg-white overflow-hidden shadow-card hover:shadow-card-hover transition-all flex flex-col"
                >
                  {/* Visual Header */}
                  <div className="relative bg-hsr-surface aspect-square sm:aspect-[5/4] border-b border-gray-100 overflow-hidden">
                    <span
                      className={`absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm ${
                        isReady
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-700 text-gray-100'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isReady ? 'bg-emerald-200' : 'bg-red-300'
                        }`}
                      />
                      {isReady ? 'Ready Stock' : 'Terjual / Inden'}
                    </span>

                    <span className="absolute top-3 right-3 z-10 rounded-lg bg-hsr-dark text-white px-2.5 py-1 text-xs font-extrabold">
                      R{wheel.ring}
                    </span>

                    <WheelIllustration
                      name={wheel.name}
                      color={wheel.color}
                      ring={wheel.ring}
                      imageUrl={wheel.image_url}
                    />
                  </div>

                  {/* Body */}
                  <div className="p-4 flex flex-col flex-1 gap-3">
                    <div>
                      <h3 className="text-lg font-extrabold text-hsr-dark leading-tight group-hover:text-hsr-red transition-colors">
                        {wheel.name}
                      </h3>
                      <p className="text-xs font-medium text-gray-500 mt-0.5">
                        {wheel.color}
                      </p>
                    </div>

                    {/* Specs grid */}
                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                      <div className="rounded-lg bg-gray-50 border border-gray-100 px-2.5 py-1.5">
                        <span className="text-gray-500">Ring / Lebar</span>
                        <p className="font-bold text-gray-900">
                          R{wheel.ring} × {wheel.width}JJ
                        </p>
                      </div>
                      <div className="rounded-lg bg-gray-50 border border-gray-100 px-2.5 py-1.5">
                        <span className="text-gray-500">Offset</span>
                        <p className="font-bold text-gray-900">{wheel.offset_et}</p>
                      </div>
                      <div className="col-span-2 rounded-lg bg-gray-50 border border-gray-100 px-2.5 py-1.5 flex items-center justify-between gap-2">
                        <span className="text-gray-500">PCD</span>
                        <span className="font-bold text-gray-900 text-right">
                          {wheel.pcd}
                        </span>
                      </div>
                    </div>

                    {/* Pricing */}
                    <div className="pt-2 border-t border-gray-100 space-y-1.5 mt-auto">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs text-gray-500">Velg Only (4 pcs)</span>
                        <span className="text-sm font-extrabold text-hsr-dark">
                          {formatRupiah(wheel.price_set)}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs text-gray-500">Paket + Ban</span>
                        <span className="text-sm font-extrabold text-hsr-red">
                          {formatRupiah(wheel.price_bundle)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onBookWheel(wheel)}
                      className={`w-full mt-1 ${
                        isReady ? 'hsr-btn-primary' : 'hsr-btn-outline'
                      }`}
                    >
                      <CalendarCheck className="h-4 w-4" />
                      {isReady ? 'Booking Fitting' : 'Tanya / Inden Velg'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
