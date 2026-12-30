export type WheelStatus = 'ready' | 'sold';

export type BookingStatus = 'Menunggu' | 'Dikonfirmasi' | 'Selesai' | 'Batal';

export type ModStyle = 'Daily/Harian' | 'Meaty' | 'Stance/Ceper';

export interface StoreSettings {
  id: number;
  store_name: string;
  tagline: string;
  whatsapp_number: string;
  display_phone: string;
  address: string;
  opening_hours_weekday: string;
  opening_hours_weekend: string;
  maps_url: string;
  instagram_handle: string;
  updated_at?: string;
}

export interface CarFitment {
  id: string;
  brand: string;
  model: string;
  pcd: string;
  recommended_rings: number[];
  recommended_tire: string;
  notes: string;
}

export interface Wheel {
  id: string;
  name: string;
  ring: number;
  width: string;
  pcd: string;
  offset_et: string;
  color: string;
  price_set: number;
  price_bundle: number;
  image_url: string;
  status: WheelStatus;
  created_at?: string;
}

export interface GalleryItem {
  id: string;
  car_model: string;
  wheel_name: string;
  specs_label: string;
  image_url: string;
  created_at?: string;
}

export interface Booking {
  id: string;
  booking_code: string;
  customer_name: string;
  phone: string;
  car_model: string;
  wheel_name: string;
  visit_date: string;
  visit_time: string;
  trade_in_estimate: string;
  status: BookingStatus;
  created_at?: string;
}

export interface FitmentRecommendation {
  car: CarFitment;
  style: ModStyle;
  pcd: string;
  recommendedRings: number[];
  widthRange: string;
  offsetRange: string;
  tireRecommendation: string;
  advice: string;
}

export type RingBonusKey = 'R14' | 'R15' | 'R16' | 'R17' | 'R18' | 'R19' | 'R20';

export interface TradeInSettings {
  id: number;
  base_prices: {
    oem_steel: number;
    oem_alloy: number;
    aftermarket: number;
  };
  ring_bonuses: Record<RingBonusKey, number>;
  wheel_condition_multipliers: {
    mulus: number;
    lecet: number;
    peang: number;
  };
  tire_condition_bonuses: {
    tipis: number;
    sedang: number;
    tebal: number;
  };
  range_spread: number;
  updated_at?: string;
}
