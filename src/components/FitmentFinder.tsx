'use client';

import React, { useEffect, useState } from 'react';
import {
  Car,
  CheckCircle2,
  Compass,
  Gauge,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { buildFitmentRecommendation } from '@/lib/format';
import type { CarFitment, FitmentRecommendation, ModStyle } from '@/types';

interface FitmentFinderProps {
  carFitments: CarFitment[];
  activeRecommendation: FitmentRecommendation | null;
  onApplyRecommendation: (rec: FitmentRecommendation) => void;
  onResetRecommendation: () => void;
}

const MOD_STYLES: { value: ModStyle; desc: string }[] = [
  { value: 'Daily/Harian', desc: 'Aman, nyaman & irit' },
  { value: 'Meaty', desc: 'Ban tebal padat berisi' },
  { value: 'Stance/Ceper', desc: 'Rata fender agresif' },
];

export function FitmentFinder({
  carFitments,
  activeRecommendation,
  onApplyRecommendation,
  onResetRecommendation,
}: FitmentFinderProps) {
  const [selectedCarId, setSelectedCarId] = useState<string>(
    carFitments[0]?.id ?? ''
  );
  const [selectedStyle, setSelectedStyle] = useState<ModStyle>('Daily/Harian');

  useEffect(() => {
    if (carFitments.length === 0) {
      setSelectedCarId('');
      return;
    }
    const exists = carFitments.some((item) => item.id === selectedCarId);
    if (!exists) {
      setSelectedCarId(carFitments[0].id);
    }
  }, [carFitments, selectedCarId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const car = carFitments.find((item) => item.id === selectedCarId);
    if (!car) return;

    const recommendation = buildFitmentRecommendation(car, selectedStyle);
    onApplyRecommendation(recommendation);

    const catalogEl = document.getElementById('katalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="fitment-finder"
      className="scroll-mt-20 py-10 sm:py-14 lg:py-16 bg-hsr-surface border-b border-gray-200"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-6 sm:mb-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-hsr-red mb-2">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Smart Fitment Finder
          </span>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold uppercase tracking-tight text-hsr-dark">
            Cari Velg yang Pas untuk Mobil Anda
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mt-1.5">
            Pilih tipe mobil dan gaya modifikasi favorit. Sistem otomatis menghitung
            spesifikasi aman dan memfilter stok yang cocok.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Form Card */}
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl bg-white border border-gray-200 p-5 sm:p-6 shadow-card flex flex-col justify-between gap-5"
          >
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="car-select"
                  className="flex items-center gap-2 text-sm font-bold text-hsr-dark mb-2"
                >
                  <Car className="h-4 w-4 text-hsr-red" />
                  Merek & Tipe Mobil
                </label>
                <select
                  id="car-select"
                  value={selectedCarId}
                  onChange={(e) => setSelectedCarId(e.target.value)}
                  disabled={carFitments.length === 0}
                  className="hsr-select disabled:bg-gray-100 disabled:text-gray-500"
                >
                  {carFitments.length === 0 ? (
                    <option value="">Belum ada data mobil di database</option>
                  ) : (
                    carFitments.map((car) => (
                      <option key={car.id} value={car.id}>
                        {car.brand} {car.model} (PCD {car.pcd})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <span className="flex items-center gap-2 text-sm font-bold text-hsr-dark mb-2">
                  <Compass className="h-4 w-4 text-hsr-red" />
                  Gaya Modifikasi
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {MOD_STYLES.map((item) => {
                    const active = selectedStyle === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setSelectedStyle(item.value)}
                        className={`min-h-[56px] rounded-xl border px-3 py-2.5 text-left transition-all ${
                          active
                            ? 'border-hsr-red bg-red-50 text-hsr-dark ring-1 ring-hsr-red'
                            : 'border-gray-200 bg-white hover:border-gray-300 text-gray-700'
                        }`}
                      >
                        <p className="text-sm font-bold leading-tight">{item.value}</p>
                        <p className="text-xs text-gray-500 mt-0.5 leading-tight">
                          {item.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="submit"
                disabled={carFitments.length === 0}
                className="hsr-btn-primary flex-1 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Search className="h-4 w-4" />
                Cari Velg Cocok
              </button>
              {activeRecommendation && (
                <button
                  type="button"
                  onClick={onResetRecommendation}
                  className="hsr-btn-outline sm:w-auto"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </button>
              )}
            </div>
          </form>

          {/* Technical Recommendation Result */}
          <div className="rounded-2xl bg-hsr-dark text-white p-5 sm:p-6 shadow-card flex flex-col justify-between">
            {activeRecommendation ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Rekomendasi Teknis Otomatis
                    </span>
                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase mt-1">
                      {activeRecommendation.car.brand} {activeRecommendation.car.model}
                    </h3>
                  </div>
                  <span className="shrink-0 rounded-lg bg-hsr-red px-2.5 py-1 text-xs font-bold">
                    {activeRecommendation.style}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <div className="rounded-xl bg-white/10 border border-white/10 p-3">
                    <p className="text-[11px] uppercase tracking-wider text-gray-400">
                      PCD
                    </p>
                    <p className="text-base font-extrabold text-white mt-0.5">
                      {activeRecommendation.pcd}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/10 border border-white/10 p-3">
                    <p className="text-[11px] uppercase tracking-wider text-gray-400">
                      Rekomendasi Ring
                    </p>
                    <p className="text-base font-extrabold text-white mt-0.5">
                      {activeRecommendation.recommendedRings.map((r) => `R${r}`).join(', ')}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/10 border border-white/10 p-3">
                    <p className="text-[11px] uppercase tracking-wider text-gray-400">
                      Lebar
                    </p>
                    <p className="text-base font-extrabold text-white mt-0.5">
                      {activeRecommendation.widthRange}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/10 border border-white/10 p-3">
                    <p className="text-[11px] uppercase tracking-wider text-gray-400">
                      Offset (ET)
                    </p>
                    <p className="text-base font-extrabold text-white mt-0.5">
                      {activeRecommendation.offsetRange}
                    </p>
                  </div>
                  <div className="col-span-2 rounded-xl bg-white/10 border border-white/10 p-3">
                    <p className="text-[11px] uppercase tracking-wider text-gray-400">
                      Ukuran Ban Aman
                    </p>
                    <p className="text-sm sm:text-base font-bold text-emerald-300 mt-0.5">
                      {activeRecommendation.tireRecommendation}
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed bg-white/5 border border-white/10 rounded-xl p-3">
                  <strong className="text-white">Catatan Teknisi:</strong>{' '}
                  {activeRecommendation.advice}
                </p>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-6 sm:py-8">
                <div className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center mb-4">
                  <Gauge className="h-7 w-7 text-hsr-red" />
                </div>
                <h3 className="text-lg font-bold text-white">
                  Siap Cek Spesifikasi Mobil Anda
                </h3>
                <p className="text-sm text-gray-400 max-w-sm mt-2 leading-relaxed">
                  Pilih mobil di samping lalu tekan{' '}
                  <strong className="text-white">&ldquo;Cari Velg Cocok&rdquo;</strong>{' '}
                  untuk melihat PCD, ukuran ring, lebar, ET, dan rekomendasi ban aman.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
