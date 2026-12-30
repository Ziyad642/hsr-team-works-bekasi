'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { BookingForm } from '@/components/BookingForm';
import type { Booking, CarFitment, StoreSettings, Wheel } from '@/types';

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  store: StoreSettings | null;
  wheels: Wheel[];
  carFitments: CarFitment[];
  selectedWheel: Wheel | null;
  defaultWheelName?: string;
  defaultCarModel?: string;
  tradeInNote?: string;
  onBookingCreated: (booking: Booking) => void;
}

export function BookingModal({
  open,
  onClose,
  store,
  wheels,
  carFitments,
  selectedWheel,
  defaultWheelName,
  defaultCarModel,
  tradeInNote,
  onBookingCreated,
}: BookingModalProps) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Booking Free Fitting"
    >
      <div
        className="absolute inset-0 bg-gray-950/60 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative w-full sm:max-w-xl max-h-[92vh] bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="shrink-0 flex items-start justify-between gap-3 px-5 py-4 border-b border-gray-200 bg-hsr-surface">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-hsr-red">
              {store?.store_name || 'HSR Team Works Bekasi'}
            </p>
            <h2 className="text-lg sm:text-xl font-extrabold text-hsr-dark truncate">
              Booking Free Fitting
            </h2>
            {(selectedWheel || defaultWheelName) && (
              <p className="text-xs font-medium text-gray-600 mt-0.5 truncate">
                Velg terpilih:{' '}
                <strong>
                  {selectedWheel
                    ? `${selectedWheel.name} R${selectedWheel.ring}`
                    : defaultWheelName}
                </strong>
                {selectedWheel ? ` (${selectedWheel.pcd})` : ''}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-100"
            aria-label="Tutup form booking"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-5 pt-6 pb-6">
          <BookingForm
            compact
            store={store}
            wheels={wheels}
            carFitments={carFitments}
            defaultWheelName={
              selectedWheel
                ? `${selectedWheel.name} R${selectedWheel.ring}`
                : defaultWheelName || ''
            }
            defaultCarModel={defaultCarModel}
            tradeInNote={tradeInNote}
            onSuccess={onBookingCreated}
          />
        </div>
      </div>
    </div>
  );
}
