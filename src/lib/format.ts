import type {
  Booking,
  CarFitment,
  FitmentRecommendation,
  ModStyle,
  RingBonusKey,
  StoreSettings,
  TradeInSettings,
} from '@/types';

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getLocalTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function normalizeWaNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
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
  store: StoreSettings | null
): string {
  const storeName = store?.store_name || 'Toko Velg';
  const lines = [
    `Halo *${storeName}*, saya mau konfirmasi jadwal *Free Fitting* velg:`,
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
  store: StoreSettings | null
): string {
  const storeName = store?.store_name || 'HSR Team Works';
  const lines = [
    `Halo Kak *${booking.customer_name}*, ini dari *${storeName}*.`,
    `Menindaklanjuti booking fitting kode *${booking.booking_code}* untuk mobil *${booking.car_model}* (${booking.wheel_name}) pada *${booking.visit_date}* jam *${booking.visit_time} WIB*.`,
    '',
    `Status saat ini: *${booking.status}*.`,
  ];

  if (store?.address) {
    lines.push(`Lokasi kami: ${store.address}`);
  }

  lines.push(
    'Jika ada pertanyaan atau penyesuaian jam datang, silakan balas pesan ini ya Kak.'
  );
  return lines.join('\n');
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
  const minRing =
    car.recommended_rings.length > 0 ? Math.min(...car.recommended_rings) : 15;
  const maxRing =
    car.recommended_rings.length > 0 ? Math.max(...car.recommended_rings) : 18;
  const isOffroad = car.id.toLowerCase().includes('jimny') || car.model.toLowerCase().includes('jimny');

  if (style === 'Meaty') {
    return {
      car,
      style,
      pcd: car.pcd,
      recommendedRings: [
        minRing,
        ...(car.recommended_rings.includes(minRing + 1) ? [minRing + 1] : []),
      ],
      widthRange: isOffroad ? '7.5 – 8.0 JJ' : '7.0 – 8.0 JJ',
      offsetRange: isOffroad ? 'ET -5 s/d ET 0' : 'ET 35 – ET 40',
      tireRecommendation: isOffroad
        ? '215/75 R15 AT atau 215/70 R16 AT'
        : car.recommended_tire.split('|')[0].trim(),
      advice:
        'Profil ban lebih tebal memberi tampilan padat berisi, bantingan tetap empuk dan tahan lubang harian.',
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
export type WheelCondition = 'mulus' | 'lecet' | 'peang';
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

export function calculateTradeIn(
  input: TradeInInput,
  settings: TradeInSettings
): TradeInResult {
  const basePrice = Number(settings.base_prices[input.wheelType]) || 0;

  const ringKey = `R${input.ring}` as RingBonusKey;
  const ringBonus = Number(settings.ring_bonuses[ringKey]) || 0;

  const wheelMultiplierPct =
    Number(settings.wheel_condition_multipliers[input.wheelCondition]) || 100;
  const wheelMultiplier = wheelMultiplierPct / 100;

  const tireBonus =
    Number(settings.tire_condition_bonuses[input.tireCondition]) || 0;

  const raw = Math.max(0, (basePrice + ringBonus) * wheelMultiplier + tireBonus);

  const spreadRatio =
    Math.max(0, Math.min(50, Number(settings.range_spread) || 0)) / 100;
  const min = Math.max(0, Math.round((raw * (1 - spreadRatio)) / 50000) * 50000);
  const max = Math.max(
    min,
    Math.round((raw * (1 + spreadRatio)) / 50000) * 50000
  );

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

export function splitBrandTitle(storeName: string): {
  lead: string;
  accent: string;
} {
  const parts = storeName.trim().split(/\s+/);
  if (parts.length <= 1) return { lead: storeName, accent: '' };
  return {
    lead: parts[0],
    accent: parts.slice(1).join(' '),
  };
}
