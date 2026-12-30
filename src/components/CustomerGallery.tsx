'use client';

import React, { useMemo, useState } from 'react';
import { Camera, Car } from 'lucide-react';
import type { GalleryItem } from '@/types';

interface CustomerGalleryProps {
  items: GalleryItem[];
}

function GalleryCardImage({
  item,
}: {
  item: GalleryItem;
}) {
  const [failed, setFailed] = useState(false);

  if (!item.image_url || failed) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-800 via-gray-900 to-hsr-dark p-6 text-center">
        <div className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center mb-3">
          <Car className="h-7 w-7 text-hsr-red" />
        </div>
        <p className="font-display text-xl font-extrabold uppercase text-white tracking-wide">
          {item.car_model}
        </p>
        <p className="text-xs text-gray-300 mt-1">{item.wheel_name}</p>
      </div>
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={item.image_url}
      alt={`${item.car_model} pakai ${item.wheel_name}`}
      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export function CustomerGallery({ items }: CustomerGalleryProps) {
  const [selectedCar, setSelectedCar] = useState<string>('Semua');

  const carFilters = useMemo(() => {
    const unique = Array.from(new Set(items.map((item) => item.car_model)));
    return ['Semua', ...unique];
  }, [items]);

  const filtered = useMemo(() => {
    if (selectedCar === 'Semua') return items;
    return items.filter((item) => item.car_model === selectedCar);
  }, [items, selectedCar]);

  return (
    <section
      id="galeri"
      className="scroll-mt-20 py-10 sm:py-14 lg:py-16 bg-hsr-surface border-y border-gray-200"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-hsr-red">
              <Camera className="h-3.5 w-3.5" />
              Real Fitment Gallery
            </span>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold uppercase tracking-tight text-hsr-dark mt-1">
              Galeri Mobil Pelanggan
            </h2>
            <p className="text-sm sm:text-base text-gray-600 mt-1">
              Inspirasi pemasangan nyata langsung dari bengkel kami lengkap dengan
              detail spesifikasi ban dan fitment.
            </p>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 mb-6">
          {carFilters.map((car) => {
            const active = selectedCar === car;
            return (
              <button
                key={car}
                type="button"
                onClick={() => setSelectedCar(car)}
                className={`shrink-0 min-h-[42px] px-4 rounded-full text-xs sm:text-sm font-bold border transition-all ${
                  active
                    ? 'bg-hsr-red border-hsr-red text-white shadow-sm'
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {car}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="group rounded-2xl overflow-hidden bg-white border border-gray-200 shadow-card hover:shadow-card-hover transition-all flex flex-col"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-gray-900">
                <GalleryCardImage item={item} />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-950/75 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 inline-flex items-center rounded-lg bg-hsr-red px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                  {item.car_model}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col gap-1.5">
                <h3 className="text-base font-extrabold text-hsr-dark leading-snug">
                  {item.car_model} — {item.wheel_name}
                </h3>
                <p className="text-xs font-medium text-gray-600 leading-relaxed">
                  {item.specs_label}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
