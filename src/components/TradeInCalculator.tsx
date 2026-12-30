'use client';

import React, { useMemo, useState } from 'react';
import { ArrowRight, Calculator, Check, Info } from 'lucide-react';
import {
  calculateTradeIn,
  formatRupiah,
  type OldWheelType,
  type TireCondition,
  type WheelCondition,
} from '@/lib/format';
import type { TradeInSettings } from '@/types';

interface TradeInCalculatorProps {
  settings: TradeInSettings | null;
  appliedEstimate: string;
  onApplyEstimate: (estimateText: string) => void;
}

const WHEEL_TYPES: { value: OldWheelType; label: string }[] = [
  { value: 'oem_steel', label: 'Standard OEM Kaleng' },
  { value: 'oem_alloy', label: 'Standard OEM Alloy (Racing Bawaan)' },
  { value: 'aftermarket', label: 'Aftermarket / Variasi' },
];

const RING_OPTIONS = [14, 15, 16, 17, 18, 19, 20];

const WHEEL_CONDITIONS: { value: WheelCondition; label: string }[] = [
  { value: 'mulus', label: 'Mulus / Normal' },
  { value: 'lecet', label: 'Lecet / Baret Halus' },
  { value: 'peang', label: 'Peang / Retak / Repaint' },
];

const TIRE_CONDITIONS: { value: TireCondition; label: string }[] = [
  { value: 'tebal', label: 'Tebal (70–90%)' },
  { value: 'sedang', label: 'Sedang (40–65%)' },
  { value: 'tipis', label: 'Tipis / Gundul (<40%)' },
];

export function TradeInCalculator({
  settings,
  appliedEstimate,
  onApplyEstimate,
}: TradeInCalculatorProps) {
  const [wheelType, setWheelType] = useState<OldWheelType>('oem_alloy');
  const [ring, setRing] = useState<number>(16);
  const [wheelCondition, setWheelCondition] = useState<WheelCondition>('mulus');
  const [tireCondition, setTireCondition] = useState<TireCondition>('sedang');

  const result = useMemo(() => {
    if (!settings) return null;
    return calculateTradeIn(
      {
        wheelType,
        ring,
        wheelCondition,
        tireCondition,
      },
      settings
    );
  }, [wheelType, ring, wheelCondition, tireCondition, settings]);

  const isApplied = Boolean(result && appliedEstimate === result.summaryText);

  return (
    <section id="tukar-tambah" className="scroll-mt-20 py-10 sm:py-14 lg:py-16 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-6 sm:mb-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-hsr-red">
            <Calculator className="h-3.5 w-3.5" />
            Trade-In Estimator
          </span>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold uppercase tracking-tight text-hsr-dark mt-1">
            Kalkulator Estimasi Tukar Tambah
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            Hitung kisaran potongan harga dari velg & ban lama Anda secara real-time,
            lalu tempelkan langsung ke form booking.
          </p>
        </div>

        {!settings || !result ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-hsr-surface p-10 text-center">
            <p className="text-base font-bold text-gray-800">
              Pengaturan kalkulator tukar tambah belum diisi
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Silakan lengkapi patokan harga tukar tambah pada tab{' '}
              <strong>Tukar Tambah</strong> di dashboard admin.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Input Form */}
            <div className="rounded-2xl border border-gray-200 bg-hsr-surface p-5 sm:p-6 space-y-5">
              <div>
                <label
                  htmlFor="trade-wheel-type"
                  className="block text-sm font-bold text-hsr-dark mb-2"
                >
                  Jenis Velg Lama
                </label>
                <select
                  id="trade-wheel-type"
                  value={wheelType}
                  onChange={(e) => setWheelType(e.target.value as OldWheelType)}
                  className="hsr-select"
                >
                  {WHEEL_TYPES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-sm font-bold text-hsr-dark mb-2">
                  Ukuran Ring Lama
                </span>
                <div className="flex flex-wrap gap-2">
                  {RING_OPTIONS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRing(r)}
                      className={`min-h-[44px] px-4 rounded-xl text-sm font-bold border transition-all ${
                        ring === r
                          ? 'bg-hsr-dark border-hsr-dark text-white'
                          : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      R{r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="trade-wheel-cond"
                    className="block text-sm font-bold text-hsr-dark mb-2"
                  >
                    Kondisi Velg
                  </label>
                  <select
                    id="trade-wheel-cond"
                    value={wheelCondition}
                    onChange={(e) =>
                      setWheelCondition(e.target.value as WheelCondition)
                    }
                    className="hsr-select"
                  >
                    {WHEEL_CONDITIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="trade-tire-cond"
                    className="block text-sm font-bold text-hsr-dark mb-2"
                  >
                    Kondisi Ban
                  </label>
                  <select
                    id="trade-tire-cond"
                    value={tireCondition}
                    onChange={(e) => setTireCondition(e.target.value as TireCondition)}
                    className="hsr-select"
                  >
                    {TIRE_CONDITIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Output Card */}
            <div className="rounded-2xl bg-hsr-dark text-white p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-gray-200">
                  Estimasi Real-Time (4 pcs)
                </div>

                <div>
                  <p className="text-sm text-gray-400">Kisaran Potongan Harga</p>
                  <p className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-white mt-1 leading-tight">
                    {formatRupiah(result.min)}{' '}
                    <span className="text-hsr-red">–</span>{' '}
                    {formatRupiah(result.max)}
                  </p>
                </div>

                <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-gray-300 leading-relaxed">
                  <Info className="h-4 w-4 text-hsr-red shrink-0 mt-0.5" />
                  <span>
                    Angka ini adalah estimasi awal. Nilai tukar tambah final akan
                    dicek fisik langsung oleh tim kami saat fitting di toko.
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onApplyEstimate(result.summaryText);
                  const el = document.getElementById('booking');
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
                className={`w-full ${
                  isApplied
                    ? 'inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base transition'
                    : 'hsr-btn-primary py-3'
                }`}
              >
                {isApplied ? (
                  <>
                    <Check className="h-4 w-4" />
                    Sudah Ditempel ke Form Booking
                  </>
                ) : (
                  <>
                    Gunakan Estimasi di Form Booking
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
