'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import { BookingForm } from '@/components/BookingForm';
import { BookingModal } from '@/components/BookingModal';
import { CustomerGallery } from '@/components/CustomerGallery';
import { FitmentFinder } from '@/components/FitmentFinder';
import { Footer } from '@/components/Footer';
import { HeroSection } from '@/components/HeroSection';
import { MobileStickyBar } from '@/components/MobileStickyBar';
import { Navbar } from '@/components/Navbar';
import { Toast, type ToastMessage } from '@/components/Toast';
import { TradeInCalculator } from '@/components/TradeInCalculator';
import { WheelCatalog } from '@/components/WheelCatalog';
import {
  DATA_UPDATED_EVENT,
  STORE_SETTINGS_EVENT,
  TRADE_IN_SETTINGS_EVENT,
  fetchCarFitments,
  fetchGallery,
  fetchStoreSettings,
  fetchTradeInSettings,
  fetchWheels,
} from '@/lib/dataService';
import type {
  Booking,
  CarFitment,
  FitmentRecommendation,
  GalleryItem,
  StoreSettings,
  TradeInSettings,
  Wheel,
} from '@/types';

export function StorefrontApp() {
  const [store, setStore] = useState<StoreSettings | null>(null);
  const [tradeInSettings, setTradeInSettings] = useState<TradeInSettings | null>(
    null
  );
  const [carFitments, setCarFitments] = useState<CarFitment[]>([]);
  const [wheels, setWheels] = useState<Wheel[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeRecommendation, setActiveRecommendation] =
    useState<FitmentRecommendation | null>(null);
  const [tradeInEstimate, setTradeInEstimate] = useState<string>('');
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedWheel, setSelectedWheel] = useState<Wheel | null>(null);
  const [overrideBookingCar, setOverrideBookingCar] = useState<string>('');
  const [overrideBookingWheel, setOverrideBookingWheel] = useState<string>('');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback(
    (type: ToastMessage['type'], text: string) => {
      setToast({ id: Date.now(), type, text });
    },
    []
  );

  const loadAllData = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    setLoadError(null);
    try {
      const [settingsData, tradeInData, fitmentData, wheelsData, galleryData] =
        await Promise.all([
          fetchStoreSettings(),
          fetchTradeInSettings(),
          fetchCarFitments(),
          fetchWheels(),
          fetchGallery(),
        ]);
      setStore(settingsData);
      setTradeInSettings(tradeInData);
      setCarFitments(fitmentData);
      setWheels(wheelsData);
      setGallery(galleryData);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Gagal terhubung ke database Supabase.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData(true);

    const handleSettingsUpdated = (e: Event) => {
      const custom = e as CustomEvent<StoreSettings>;
      if (custom.detail) {
        setStore(custom.detail);
      } else {
        fetchStoreSettings().then(setStore).catch(() => {});
      }
    };

    const handleTradeInUpdated = (e: Event) => {
      const custom = e as CustomEvent<TradeInSettings>;
      if (custom.detail) {
        setTradeInSettings(custom.detail);
      } else {
        fetchTradeInSettings().then(setTradeInSettings).catch(() => {});
      }
    };

    const handleDataUpdated = () => {
      loadAllData(false);
    };

    const handleFocus = () => {
      loadAllData(false);
    };

    window.addEventListener(STORE_SETTINGS_EVENT, handleSettingsUpdated);
    window.addEventListener(TRADE_IN_SETTINGS_EVENT, handleTradeInUpdated);
    window.addEventListener(DATA_UPDATED_EVENT, handleDataUpdated);
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener(STORE_SETTINGS_EVENT, handleSettingsUpdated);
      window.removeEventListener(TRADE_IN_SETTINGS_EVENT, handleTradeInUpdated);
      window.removeEventListener(DATA_UPDATED_EVENT, handleDataUpdated);
      window.removeEventListener('focus', handleFocus);
    };
  }, [loadAllData]);

  useEffect(() => {
    if (store?.store_name) {
      document.title = `${store.store_name} — Smart Fitment Catalog & Booking Fitting`;
    }
  }, [store?.store_name]);

  const readyCount = useMemo(
    () => wheels.filter((w) => w.status === 'ready').length,
    [wheels]
  );

  const handleOpenBookingModal = useCallback((wheel?: Wheel) => {
    setSelectedWheel(wheel ?? null);
    setOverrideBookingCar('');
    setOverrideBookingWheel('');
    setBookingModalOpen(true);
  }, []);

  const handleBookFromGallery = useCallback(
    (carModel: string, wheelName: string) => {
      setSelectedWheel(null);
      setOverrideBookingCar(carModel);
      setOverrideBookingWheel(wheelName);
      setBookingModalOpen(true);
    },
    []
  );

  const handleBookingSuccess = useCallback(
    (booking: Booking) => {
      showToast(
        'success',
        `Booking ${booking.booking_code} berhasil dibuat! Silakan konfirmasi via WhatsApp.`
      );
    },
    [showToast]
  );

  const selectedCarLabel = activeRecommendation
    ? `${activeRecommendation.car.brand} ${activeRecommendation.car.model}`
    : '';

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-white flex flex-col">
        <Navbar store={null} onOpenBooking={() => {}} />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-3">
          <Loader2 className="h-9 w-9 text-hsr-red animate-spin" />
          <p className="text-sm font-bold text-hsr-dark">
            Memuat data live dari database...
          </p>
          <p className="text-xs text-gray-500 max-w-xs">
            Menyinkronkan katalog velg, fitment mobil, galeri, dan pengaturan toko.
          </p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen w-full bg-hsr-surface flex flex-col">
        <Navbar store={null} onOpenBooking={() => {}} />
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-red-200 shadow-card p-6 sm:p-8 text-center space-y-4">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-red-50 text-hsr-red flex items-center justify-center">
              <AlertTriangle className="h-7 w-7" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-extrabold text-hsr-dark">
                Gagal Terhubung ke Database Supabase
              </h1>
              <p className="text-sm text-gray-600 leading-relaxed">{loadError}</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
              <button
                type="button"
                onClick={() => loadAllData(true)}
                className="hsr-btn-primary"
              >
                <RefreshCw className="h-4 w-4" />
                Coba Muat Ulang
              </button>
              <Link href="/admin" className="hsr-btn-outline">
                Buka Dashboard Admin
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-white flex flex-col">
      <Toast toast={toast} onClose={() => setToast(null)} />

      <Navbar store={store} onOpenBooking={() => handleOpenBookingModal()} />

      <main className="flex-1 w-full">
        <HeroSection
          store={store}
          readyCount={readyCount}
          loading={loading}
          onOpenBooking={() => handleOpenBookingModal()}
        />

        <FitmentFinder
          carFitments={carFitments}
          activeRecommendation={activeRecommendation}
          onApplyRecommendation={(rec) => {
            setActiveRecommendation(rec);
            showToast(
              'info',
              `Filter diaktifkan untuk ${rec.car.brand} ${rec.car.model} (PCD ${rec.pcd}).`
            );
          }}
          onResetRecommendation={() => setActiveRecommendation(null)}
        />

        <WheelCatalog
          wheels={wheels}
          activeRecommendation={activeRecommendation}
          onResetRecommendation={() => setActiveRecommendation(null)}
          onBookWheel={(wheel) => handleOpenBookingModal(wheel)}
        />

        <CustomerGallery
          items={gallery}
          onBookFromGallery={handleBookFromGallery}
        />

        <TradeInCalculator
          settings={tradeInSettings}
          appliedEstimate={tradeInEstimate}
          onApplyEstimate={(estimateText) => {
            setTradeInEstimate(estimateText);
            showToast('success', 'Estimasi tukar tambah ditempel ke form booking.');
          }}
        />

        {/* Inline Booking Section */}
        <section
          id="booking"
          className="scroll-mt-20 py-10 sm:py-14 lg:py-16 bg-hsr-surface border-t border-gray-200"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left info */}
              <div className="lg:col-span-5 space-y-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-hsr-red">
                    <CalendarCheck className="h-3.5 w-3.5" />
                    Booking Free Fitting
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold uppercase tracking-tight text-hsr-dark mt-1">
                    Jadwalkan Pasang di Toko
                  </h2>
                  <p className="text-sm sm:text-base text-gray-600 mt-2 leading-relaxed">
                    Amankan stok velg pilihan Anda sebelum datang ke{' '}
                    <strong>{store?.store_name || 'toko kami'}</strong>. Tim mekanik
                    kami siap bantu fitting langsung, spooring, dan balancing.
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-gray-200 p-5 space-y-3 shadow-card">
                  <h3 className="text-sm font-extrabold uppercase tracking-wide text-hsr-dark">
                    Keuntungan Booking Online
                  </h3>
                  <ul className="space-y-2.5 text-sm text-gray-700">
                    {[
                      'Stok velg disiapkan lebih dulu sebelum Anda tiba',
                      'Coba fitting langsung tanpa kewajiban membeli',
                      'Prioritas slot pemasangan tanpa antre lama',
                      'Bebas konsultasi ukuran ban & tukar tambah',
                    ].map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {(store?.address ||
                  store?.opening_hours_weekday ||
                  store?.opening_hours_weekend) && (
                  <div className="rounded-2xl bg-hsr-dark text-white p-5 space-y-2.5 text-sm">
                    {store.address && (
                      <p className="flex items-start gap-2.5">
                        <MapPin className="h-4 w-4 text-hsr-red shrink-0 mt-0.5" />
                        <span className="leading-relaxed text-gray-200">
                          {store.address}
                        </span>
                      </p>
                    )}
                    {(store.opening_hours_weekday ||
                      store.opening_hours_weekend) && (
                      <p className="flex items-start gap-2.5">
                        <Clock className="h-4 w-4 text-hsr-red shrink-0 mt-0.5" />
                        <span className="text-gray-200">
                          {[
                            store.opening_hours_weekday,
                            store.opening_hours_weekend,
                          ]
                            .filter(Boolean)
                            .join(' • ')}
                        </span>
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Right Form */}
              <div className="lg:col-span-7">
                <div className="rounded-2xl bg-white border border-gray-200 p-5 sm:p-7 shadow-card">
                  <BookingForm
                    store={store}
                    wheels={wheels}
                    carFitments={carFitments}
                    defaultWheelName={
                      selectedWheel
                        ? `${selectedWheel.name} R${selectedWheel.ring}`
                        : ''
                    }
                    defaultCarModel={selectedCarLabel}
                    tradeInNote={tradeInEstimate}
                    onSuccess={handleBookingSuccess}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer store={store} />

      <MobileStickyBar store={store} />

      <BookingModal
        open={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        store={store}
        wheels={wheels}
        carFitments={carFitments}
        selectedWheel={selectedWheel}
        defaultWheelName={overrideBookingWheel}
        defaultCarModel={overrideBookingCar || selectedCarLabel}
        tradeInNote={tradeInEstimate}
        onBookingCreated={handleBookingSuccess}
      />
    </div>
  );
}
