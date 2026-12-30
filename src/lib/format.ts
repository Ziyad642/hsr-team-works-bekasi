import type {
  Booking,
  CarFitment,
  FitmentRecommendation,
  ModStyle,
  StoreSettings,
} from '@/types';

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function normalizeWaNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  return `62${digits}`;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleanPhone = normalizeWaNumber(phone);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function buildBookingWaMessage(
  booking: Booking,
  store: StoreSettings
): string {
  const lines = [
    `Halo *${store.store_name}*, saya mau konfirmasi jadwal *Free Fitting* velg:`,
    '',
    `Kode Booking: *${booking.booking_code}*`,
    `Nama: ${booking.customer_name}`,
    `No. HP/WA: ${booking.phone}`,
    `Mobil: ${booking.car_model}`,
    `Pilihan Velg: ${booking.wheel_name}`,
    `Jadwal Datang: ${booking.visit_date} pukul ${booking.visit_time} WIB`,
  ];

  if (booking.trade_in_estimate.trim()) {
    lines.push(`Catatan Tukar Tambah: ${booking.trade_in_estimate}`);
  }

  lines.push('', 'Mohon info ketersediaan stok & slot pasangnya ya. Terima kasih!');
  return lines.join('\n');
}

export function buildAdminFollowUpWaMessage(
  booking: Booking,
  store: StoreSettings
): string {
  return [
    `Halo Kak *${booking.customer_name}*, ini dari *${store.store_name}*.`,
    `Menindaklanjuti booking fitting kode *${booking.booking_code}* untuk mobil *${booking.car_model}* (${booking.wheel_name}) pada *${booking.visit_date}* jam *${booking.visit_time} WIB*.`,
    '',
    `Status saat ini: *${booking.status}*.`,
    `Lokasi kami: ${store.address}`,
    'Jika ada pertanyaan atau penyesuaian jam datang, silakan balas pesan ini ya Kak.',
  ].join('\n');
}

export function generateBookingCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `TWB-${num}`;
}

export function formatShortDate(dateStr: string): string {
  if (!dateStr) return '-';
  try {
    const [year, month, day] = dateStr.split('-').map(Number);
    if (!year || !month || !day) return dateStr;
    return new Date(year, month - 1, day).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export function buildFitmentRecommendation(
  car: CarFitment,
  style: ModStyle
): FitmentRecommendation {
  const minRing = Math.min(...car.recommended_rings);
  const maxRing = Math.max(...car.recommended_rings);
  const isOffroad = car.id === 'suzuki-jimny';

  if (style === 'Meaty') {
    return {
      car,
      style,
      pcd: car.pcd,
      recommendedRings: [minRing, ...(car.recommended_rings.includes(minRing + 1) ? [minRing + 1] : [])],
      widthRange: isOffroad ? '7.5 – 8.0 JJ' : '7.0 – 8.0 JJ',
      offsetRange: isOffroad ? 'ET -5 s/d ET 0' : 'ET 35 – ET 40',
      tireRecommendation: isOffroad
        ? '215/75 R15 AT atau 215/70 R16 AT'
        : car.recommended_tire.split('|')[0].trim(),
      advice:
        'Profil ban lebih tebal memberi tampilan padat berisi, bantingan tetap empuk dan tahan lubang harian Bekasi.',
    };
  }

  if (style === 'Stance/Ceper') {
    return {
      car,
      style,
      pcd: car.pcd,
      recommendedRings: [maxRing],
      widthRange: isOffroad ? '8.0 JJ' : '8.0 – 8.5 JJ',
      offsetRange: isOffroad ? 'ET -5' : 'ET 35 – ET 38',
      tireRecommendation:
        car.recommended_tire.split('|').slice(-1)[0].trim() || car.recommended_tire,
      advice:
        'Ring maksimal dengan ET lebih agresif menghasilkan bibir velg rata fender. Fitting langsung sangat disarankan untuk cek ruang belok.',
    };
  }

  return {
    car,
    style,
    pcd: car.pcd,
    recommendedRings: car.recommended_rings,
    widthRange: isOffroad ? '7.0 – 8.0 JJ' : '7.0 – 8.0 JJ',
    offsetRange: isOffroad ? 'ET 0' : 'ET 38 – ET 45',
    tireRecommendation: car.recommended_tire,
    advice: car.notes,
  };
}

export type OldWheelType = 'oem_steel' | 'oem_alloy' | 'aftermarket';
export type WheelCondition = 'mulus' | 'baret' | 'penyok';
export type TireCondition = 'tebal' | 'sedang' | 'tipis';

export interface TradeInInput {
  wheelType: OldWheelType;
  ring: number;
  wheelCondition: WheelCondition;
  tireCondition: TireCondition;
}

export interface TradeInResult {
  min: number;
  max: number;
  summaryText: string;
}

export function calculateTradeIn(input: TradeInInput): TradeInResult {
  const baseByType: Record<OldWheelType, number> = {
    oem_steel: 700000,
    oem_alloy: 1850000,
    aftermarket: 2300000,
  };

  const ringBonus = Math.max(0, input.ring - 14) * 380000;

  const wheelMultiplier: Record<WheelCondition, number> = {
    mulus: 1.0,
    baret: 0.82,
    penyok: 0.58,
  };

  const tireBonus: Record<TireCondition, number> = {
    tebal: 750000,
    sedang: 350000,
    tipis: 50000,
  };

  const raw =
    (baseByType[input.wheelType] + ringBonus) * wheelMultiplier[input.wheelCondition] +
    tireBonus[input.tireCondition];

  const min = Math.round((raw * 0.88) / 50000) * 50000;
  const max = Math.round((raw * 1.12) / 50000) * 50000;

  const typeLabel: Record<OldWheelType, string> = {
    oem_steel: 'OEM Kaleng',
    oem_alloy: 'OEM Alloy',
    aftermarket: 'Aftermarket',
  };

  const summaryText = `Estimasi Tukar Tambah (${typeLabel[input.wheelType]} R${input.ring}): ${formatRupiah(min)} – ${formatRupiah(max)}`;

  return { min, max, summaryText };
}

export function wheelMatchesPcd(wheelPcd: string, targetPcd: string): boolean {
  const cleanTarget = targetPcd.replace(/\s+/g, '').toLowerCase();
  return wheelPcd
    .split('/')
    .map((part) => part.replace(/\s+/g, '').toLowerCase())
    .some((part) => part === cleanTarget);
}

export function splitBrandTitle(storeName: string): { lead: string; accent: string } {
  const parts = storeName.trim().split(/\s+/);
  if (parts.length <= 1) return { lead: storeName, accent: '' };
  return {
    lead: parts[0],
    accent: parts.slice(1).join(' '),
  };
}
