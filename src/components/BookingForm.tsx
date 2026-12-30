'use client';

import React, { useEffect, useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Loader2,
  MessageCircle,
  RotateCcw,
} from 'lucide-react';
import { createBooking } from '@/lib/dataService';
import {
  buildBookingWaMessage,
  buildWhatsAppUrl,
  generateBookingCode,
  getLocalTodayDateString,
} from '@/lib/format';
import type { Booking, CarFitment, StoreSettings, Wheel } from '@/types';

interface BookingFormProps {
  store: StoreSettings | null;
  wheels: Wheel[];
  carFitments: CarFitment[];
  defaultWheelName?: string;
  defaultCarModel?: string;
  tradeInNote?: string;
  onSuccess?: (booking: Booking) => void;
  compact?: boolean;
}

const TIME_SLOTS = [
  '09:30',
  '10:30',
  '11:30',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
];

export function BookingForm({
  store,
  wheels,
  carFitments,
  defaultWheelName = '',
  defaultCarModel = '',
  tradeInNote = '',
  onSuccess,
  compact = false,
}: BookingFormProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [carModel, setCarModel] = useState(defaultCarModel || '');
  const [wheelName, setWheelName] = useState(defaultWheelName || '');
  const [visitDate, setVisitDate] = useState('');
  const [visitTime, setVisitTime] = useState('11:30');
  const [notes, setNotes] = useState(tradeInNote);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdBooking, setCreatedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    setVisitDate(getLocalTodayDateString());
  }, []);

  useEffect(() => {
    if (defaultWheelName) setWheelName(defaultWheelName);
  }, [defaultWheelName]);

  useEffect(() => {
    if (defaultCarModel) setCarModel(defaultCarModel);
  }, [defaultCarModel]);

  useEffect(() => {
    if (tradeInNote) setNotes(tradeInNote);
  }, [tradeInNote]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!customerName.trim() || !phone.trim() || !carModel.trim() || !wheelName.trim()) {
      setError('Mohon lengkapi nama, nomor WhatsApp, mobil, dan pilihan velg.');
      return;
    }

    setSubmitting(true);
    try {
      const newBooking = await createBooking({
        booking_code: generateBookingCode(),
        customer_name: customerName.trim(),
        phone: phone.trim(),
        car_model: carModel.trim(),
        wheel_name: wheelName.trim(),
        visit_date: visitDate || getLocalTodayDateString(),
        visit_time: visitTime,
        trade_in_estimate: notes.trim(),
        status: 'Menunggu',
      });
      setCreatedBooking(newBooking);
      if (onSuccess) onSuccess(newBooking);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan booking. Silakan coba lagi.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (createdBooking) {
    const waUrl = store?.whatsapp_number
      ? buildWhatsAppUrl(
          store.whatsapp_number,
          buildBookingWaMessage(createdBooking, store)
        )
      : '';

    return (
      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 sm:p-6 text-center space-y-4">
        <div className="mx-auto h-14 w-14 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Booking Berhasil Disimpan
          </p>
          <h3 className="text-2xl font-extrabold text-hsr-dark mt-1">
            Kode Booking: <span className="text-hsr-red">{createdBooking.booking_code}</span>
          </h3>
          <p className="text-sm text-gray-600 mt-1.5 max-w-md mx-auto">
            Halo <strong>{createdBooking.customer_name}</strong>, jadwal fitting{' '}
            <strong>{createdBooking.wheel_name}</strong> untuk{' '}
            <strong>{createdBooking.car_model}</strong> sudah masuk antrean{' '}
            <strong>{createdBooking.visit_date}</strong> pukul{' '}
            <strong>{createdBooking.visit_time} WIB</strong>.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
          {waUrl ? (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base transition shadow-sm"
            >
              <MessageCircle className="h-5 w-5" />
              Kirim Konfirmasi ke WhatsApp
            </a>
          ) : (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5">
              Nomor WhatsApp toko belum diatur di Pengaturan Toko admin.
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              setCreatedBooking(null);
              setCustomerName('');
              setPhone('');
            }}
            className="hsr-btn-outline"
          >
            <RotateCcw className="h-4 w-4" />
            Buat Booking Lain
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={compact ? 'space-y-4' : 'space-y-4 sm:space-y-5'}>
      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor={compact ? 'modal-name' : 'booking-name'}
            className="block text-sm font-bold text-hsr-dark mb-1.5"
          >
            Nama Lengkap *
          </label>
          <input
            id={compact ? 'modal-name' : 'booking-name'}
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Contoh: Budi Santoso"
            className="hsr-input"
          />
        </div>
        <div>
          <label
            htmlFor={compact ? 'modal-phone' : 'booking-phone'}
            className="block text-sm font-bold text-hsr-dark mb-1.5"
          >
            Nomor WhatsApp *
          </label>
          <input
            id={compact ? 'modal-phone' : 'booking-phone'}
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0812xxxxxxxx"
            className="hsr-input"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor={compact ? 'modal-car' : 'booking-car'}
            className="block text-sm font-bold text-hsr-dark mb-1.5"
          >
            Merek & Tipe Mobil *
          </label>
          <input
            id={compact ? 'modal-car' : 'booking-car'}
            type="text"
            required
            list={compact ? 'modal-cars-list' : 'booking-cars-list'}
            value={carModel}
            onChange={(e) => setCarModel(e.target.value)}
            placeholder="Contoh: Mitsubishi Xpander"
            className="hsr-input"
          />
          <datalist id={compact ? 'modal-cars-list' : 'booking-cars-list'}>
            {carFitments.map((c) => (
              <option key={c.id} value={`${c.brand} ${c.model}`} />
            ))}
          </datalist>
        </div>

        <div>
          <label
            htmlFor={compact ? 'modal-wheel' : 'booking-wheel'}
            className="block text-sm font-bold text-hsr-dark mb-1.5"
          >
            Velg yang Dipilih *
          </label>
          <input
            id={compact ? 'modal-wheel' : 'booking-wheel'}
            type="text"
            required
            list={compact ? 'modal-wheels-list' : 'booking-wheels-list'}
            value={wheelName}
            onChange={(e) => setWheelName(e.target.value)}
            placeholder="Pilih atau ketik nama velg"
            className="hsr-input"
          />
          <datalist id={compact ? 'modal-wheels-list' : 'booking-wheels-list'}>
            {wheels.map((w) => (
              <option
                key={w.id}
                value={`${w.name} R${w.ring}`}
              />
            ))}
          </datalist>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor={compact ? 'modal-date' : 'booking-date'}
            className="block text-sm font-bold text-hsr-dark mb-1.5"
          >
            Tanggal Kedatangan *
          </label>
          <input
            id={compact ? 'modal-date' : 'booking-date'}
            type="date"
            required
            value={visitDate}
            onChange={(e) => setVisitDate(e.target.value)}
            className="hsr-input"
          />
        </div>
        <div>
          <label
            htmlFor={compact ? 'modal-time' : 'booking-time'}
            className="block text-sm font-bold text-hsr-dark mb-1.5"
          >
            Jam Kedatangan *
          </label>
          <select
            id={compact ? 'modal-time' : 'booking-time'}
            value={visitTime}
            onChange={(e) => setVisitTime(e.target.value)}
            className="hsr-select"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot} WIB
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor={compact ? 'modal-notes' : 'booking-notes'}
          className="block text-sm font-bold text-hsr-dark mb-1.5"
        >
          Catatan / Estimasi Tukar Tambah (Opsional)
        </label>
        <textarea
          id={compact ? 'modal-notes' : 'booking-notes'}
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Contoh: Mau sekalian tukar tambah velg lama R16 OEM..."
          className="hsr-textarea"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="hsr-btn-primary w-full py-3 disabled:opacity-70"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Menyimpan Booking...
          </>
        ) : (
          <>
            <CalendarCheck className="h-4 w-4" />
            Konfirmasi Booking Free Fitting
          </>
        )}
      </button>
    </form>
  );
}
