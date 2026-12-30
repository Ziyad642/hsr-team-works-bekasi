'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarCheck,
  Camera,
  Car,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from 'lucide-react';
import type { GalleryItem } from '@/types';

interface CustomerGalleryProps {
  items: GalleryItem[];
  onBookFromGallery?: (carModel: string, wheelName: string) => void;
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

function LightboxImage({ item }: { item: GalleryItem }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [item.id, item.image_url]);

  if (!item.image_url || failed) {
    return (
      <div className="h-64 sm:h-96 w-full max-w-lg rounded-2xl flex flex-col items-center justify-center bg-gray-900 border border-white/10 p-8 text-center">
        <Car className="h-12 w-12 text-hsr-red mb-3" />
        <p className="font-display text-2xl font-extrabold uppercase text-white">
          {item.car_model}
        </p>
        <p className="text-sm text-gray-300 mt-1">{item.wheel_name}</p>
      </div>
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={item.image_url}
      alt={`${item.car_model} — ${item.wheel_name}`}
      className="max-h-[60vh] sm:max-h-[68vh] w-auto max-w-full object-contain rounded-xl shadow-2xl"
      onError={() => setFailed(true)}
    />
  );
}

export function CustomerGallery({
  items,
  onBookFromGallery,
}: CustomerGalleryProps) {
  const [selectedCar, setSelectedCar] = useState<string>('Semua');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const carFilters = useMemo(() => {
    const unique = Array.from(new Set(items.map((item) => item.car_model)));
    return ['Semua', ...unique];
  }, [items]);

  const filtered = useMemo(() => {
    if (selectedCar === 'Semua') return items;
    return items.filter((item) => item.car_model === selectedCar);
  }, [items, selectedCar]);

  // Keep lightbox index safe if filter or items change
  useEffect(() => {
    if (lightboxIndex !== null && lightboxIndex >= filtered.length) {
      setLightboxIndex(null);
    }
  }, [filtered.length, lightboxIndex]);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    if (filtered.length <= 1) return;
    setLightboxIndex((prev) =>
      prev === null ? 0 : (prev - 1 + filtered.length) % filtered.length
    );
  }, [filtered.length]);

  const showNext = useCallback(() => {
    if (filtered.length <= 1) return;
    setLightboxIndex((prev) =>
      prev === null ? 0 : (prev + 1) % filtered.length
    );
  }, [filtered.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        showPrev();
      } else if (e.key === 'ArrowRight') {
        showNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  const activeItem =
    lightboxIndex !== null ? filtered[lightboxIndex] ?? null : null;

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
              Inspirasi pemasangan nyata langsung dari bengkel kami. Klik foto
              untuk melihat tampilan penuh dan detail spesifikasi.
            </p>
          </div>
        </div>

        {/* Filter Pills */}
        {items.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 mb-6">
            {carFilters.map((car) => {
              const active = selectedCar === car;
              return (
                <button
                  key={car}
                  type="button"
                  onClick={() => {
                    setSelectedCar(car);
                    setLightboxIndex(null);
                  }}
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
        )}

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
            <p className="text-base font-bold text-gray-800">
              Belum ada foto galeri mobil pelanggan
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Foto hasil pemasangan dapat ditambahkan melalui tab Galeri Mobil di
              dashboard admin.
            </p>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((item, idx) => (
            <article
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => setLightboxIndex(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setLightboxIndex(idx);
                }
              }}
              aria-label={`Lihat foto besar ${item.car_model} — ${item.wheel_name}`}
              className="group cursor-pointer rounded-2xl overflow-hidden bg-white border border-gray-200 shadow-card hover:shadow-card-hover focus:outline-none focus:ring-2 focus:ring-hsr-red/40 transition-all flex flex-col"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-gray-900">
                <GalleryCardImage item={item} />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-950/75 via-transparent to-transparent" />

                {/* Subtle expand icon on hover */}
                <span className="absolute top-3 right-3 h-9 w-9 rounded-full bg-gray-950/65 backdrop-blur-sm border border-white/20 text-white flex items-center justify-center opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200">
                  <Maximize2 className="h-4 w-4" />
                </span>

                <span className="absolute bottom-3 left-3 inline-flex items-center rounded-lg bg-hsr-red px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                  {item.car_model}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col gap-1.5">
                <h3 className="text-base font-extrabold text-hsr-dark group-hover:text-hsr-red transition-colors leading-snug">
                  {item.car_model} — {item.wheel_name}
                </h3>
                <p className="text-xs font-medium text-gray-600 leading-relaxed">
                  {item.specs_label}
                </p>
              </div>
            </article>
          ))}
        </div>
        )}
      </div>

      {/* Responsive Fullscreen Lightbox */}
      {activeItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${activeItem.car_model} — ${activeItem.wheel_name}`}
          onClick={closeLightbox}
        >
          {/* Close button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              closeLightbox();
            }}
            className="absolute top-3 right-3 sm:top-5 sm:right-5 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white transition"
            aria-label="Tutup preview foto"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Counter badge */}
          <span className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20 inline-flex items-center rounded-full bg-white/15 backdrop-blur-sm border border-white/20 px-3 py-1 text-xs font-bold text-white">
            {lightboxIndex + 1} / {filtered.length}
          </span>

          {/* Previous button */}
          {filtered.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showPrev();
              }}
              className="hidden sm:inline-flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 h-12 w-12 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white transition"
              aria-label="Foto sebelumnya"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}

          {/* Next button */}
          {filtered.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showNext();
              }}
              className="hidden sm:inline-flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 h-12 w-12 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white transition"
              aria-label="Foto selanjutnya"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}

          {/* Content Container */}
          <div
            className="relative w-full max-w-5xl max-h-[92vh] flex flex-col items-center justify-center gap-4 pt-10 sm:pt-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-center">
              <LightboxImage item={activeItem} />
            </div>

            {/* Mobile Prev/Next controls */}
            {filtered.length > 1 && (
              <div className="flex sm:hidden items-center gap-3">
                <button
                  type="button"
                  onClick={showPrev}
                  className="inline-flex h-11 px-4 items-center justify-center gap-1 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-bold text-white"
                  aria-label="Foto sebelumnya"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Sebelumnya
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  className="inline-flex h-11 px-4 items-center justify-center gap-1 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-bold text-white"
                  aria-label="Foto selanjutnya"
                >
                  Selanjutnya
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Info bar + CTA */}
            <div className="w-full max-w-3xl rounded-2xl bg-gray-900/90 border border-white/15 px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xl">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-md bg-hsr-red px-2 py-0.5 text-[11px] font-bold text-white">
                    {activeItem.car_model}
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                    {activeItem.wheel_name}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-gray-300">
                  {activeItem.specs_label}
                </p>
              </div>

              {onBookFromGallery && (
                <button
                  type="button"
                  onClick={() => {
                    const car = activeItem.car_model;
                    const wheel = activeItem.wheel_name;
                    closeLightbox();
                    onBookFromGallery(car, wheel);
                  }}
                  className="hsr-btn-primary w-full sm:w-auto shrink-0"
                >
                  <CalendarCheck className="h-4 w-4" />
                  Booking Velg Ini
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
