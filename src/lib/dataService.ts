'use client';

import { requireSupabaseClient } from '@/lib/supabase';
import type {
  Booking,
  BookingStatus,
  CarFitment,
  GalleryItem,
  StoreSettings,
  TradeInSettings,
  Wheel,
} from '@/types';

export const STORE_SETTINGS_EVENT = 'hsr-twb-settings-updated';
export const TRADE_IN_SETTINGS_EVENT = 'hsr-twb-trade-in-settings-updated';
export const DATA_UPDATED_EVENT = 'hsr-twb-data-updated';

function emitEvent(eventName: string, detail?: unknown): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(eventName, { detail }));
}

function sanitizeFileName(name: string): string {
  const parts = name.split('.');
  const ext =
    parts.length > 1 ? parts.pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') : 'jpg';
  const base =
    parts
      .join('.')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'image';
  return `${base}.${ext || 'jpg'}`;
}

function makeFitmentId(brand: string, model: string): string {
  const slug = `${brand} ${model}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || `car-${Date.now()}`;
}

// ============================================================
// IMAGE UPLOAD (Supabase Storage bucket: images)
// ============================================================

export async function uploadImageFile(
  file: File,
  folder: 'wheels' | 'gallery'
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('File yang dipilih harus berupa gambar (JPG, PNG, WebP, dll).');
  }

  const supabase = requireSupabaseClient();
  const safeName = sanitizeFileName(file.name);
  const filePath = `${folder}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from('images')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || 'image/jpeg',
    });

  if (uploadError) {
    throw new Error(
      `Upload ke Supabase Storage gagal: ${uploadError.message}. Pastikan bucket public "images" sudah dibuat.`
    );
  }

  const { data } = supabase.storage.from('images').getPublicUrl(filePath);
  if (!data?.publicUrl) {
    throw new Error('Gagal mendapatkan URL publik gambar dari Supabase Storage.');
  }
  return data.publicUrl;
}

// ============================================================
// STORE SETTINGS (single row id = 1)
// ============================================================

export async function fetchStoreSettings(): Promise<StoreSettings | null> {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase
    .from('store_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal memuat pengaturan toko: ${error.message}`);
  }
  return data ? (data as StoreSettings) : null;
}

export async function saveStoreSettings(
  settings: Omit<StoreSettings, 'id' | 'updated_at'>
): Promise<StoreSettings> {
  const supabase = requireSupabaseClient();
  const payload: StoreSettings = {
    id: 1,
    ...settings,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('store_settings')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();

  if (error || !data) {
    throw new Error(
      `Gagal menyimpan pengaturan toko: ${error?.message ?? 'Respons kosong.'}`
    );
  }

  const saved = data as StoreSettings;
  emitEvent(STORE_SETTINGS_EVENT, saved);
  emitEvent(DATA_UPDATED_EVENT, { table: 'store_settings' });
  return saved;
}

// ============================================================
// TRADE-IN SETTINGS (single row id = 1)
// ============================================================

function normalizeTradeInSettings(raw: Partial<TradeInSettings>): TradeInSettings {
  return {
    id: 1,
    base_prices: {
      oem_steel: Number(raw.base_prices?.oem_steel ?? 0),
      oem_alloy: Number(raw.base_prices?.oem_alloy ?? 0),
      aftermarket: Number(raw.base_prices?.aftermarket ?? 0),
    },
    ring_bonuses: {
      R14: Number(raw.ring_bonuses?.R14 ?? 0),
      R15: Number(raw.ring_bonuses?.R15 ?? 0),
      R16: Number(raw.ring_bonuses?.R16 ?? 0),
      R17: Number(raw.ring_bonuses?.R17 ?? 0),
      R18: Number(raw.ring_bonuses?.R18 ?? 0),
      R19: Number(raw.ring_bonuses?.R19 ?? 0),
      R20: Number(raw.ring_bonuses?.R20 ?? 0),
    },
    wheel_condition_multipliers: {
      mulus: Number(raw.wheel_condition_multipliers?.mulus ?? 100),
      lecet: Number(raw.wheel_condition_multipliers?.lecet ?? 100),
      peang: Number(raw.wheel_condition_multipliers?.peang ?? 100),
    },
    tire_condition_bonuses: {
      tipis: Number(raw.tire_condition_bonuses?.tipis ?? 0),
      sedang: Number(raw.tire_condition_bonuses?.sedang ?? 0),
      tebal: Number(raw.tire_condition_bonuses?.tebal ?? 0),
    },
    range_spread: Number(raw.range_spread ?? 0),
    updated_at: raw.updated_at,
  };
}

export async function fetchTradeInSettings(): Promise<TradeInSettings | null> {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase
    .from('trade_in_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal memuat pengaturan tukar tambah: ${error.message}`);
  }
  return data ? normalizeTradeInSettings(data as Partial<TradeInSettings>) : null;
}

export async function saveTradeInSettings(
  settings: Omit<TradeInSettings, 'id' | 'updated_at'>
): Promise<TradeInSettings> {
  const supabase = requireSupabaseClient();
  const payload = normalizeTradeInSettings({
    id: 1,
    ...settings,
    updated_at: new Date().toISOString(),
  });

  const { data, error } = await supabase
    .from('trade_in_settings')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();

  if (error || !data) {
    throw new Error(
      `Gagal menyimpan pengaturan tukar tambah: ${error?.message ?? 'Respons kosong.'}`
    );
  }

  const saved = normalizeTradeInSettings(data as Partial<TradeInSettings>);
  emitEvent(TRADE_IN_SETTINGS_EVENT, saved);
  emitEvent(DATA_UPDATED_EVENT, { table: 'trade_in_settings' });
  return saved;
}

// ============================================================
// CAR FITMENTS
// ============================================================

export async function fetchCarFitments(): Promise<CarFitment[]> {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase
    .from('car_fitments')
    .select('*')
    .order('brand', { ascending: true })
    .order('model', { ascending: true });

  if (error) {
    throw new Error(`Gagal memuat data mobil fitment: ${error.message}`);
  }
  return (data ?? []) as CarFitment[];
}

export async function createCarFitment(
  input: Omit<CarFitment, 'id'> & { id?: string }
): Promise<CarFitment> {
  const supabase = requireSupabaseClient();
  const baseId = input.id?.trim() || makeFitmentId(input.brand, input.model);
  const payload: CarFitment = {
    id: baseId,
    brand: input.brand.trim(),
    model: input.model.trim(),
    pcd: input.pcd.trim(),
    recommended_rings: input.recommended_rings,
    recommended_tire: input.recommended_tire.trim(),
    notes: input.notes.trim(),
  };

  const { data, error } = await supabase
    .from('car_fitments')
    .insert(payload)
    .select()
    .single();

  if (!error && data) {
    emitEvent(DATA_UPDATED_EVENT, { table: 'car_fitments' });
    return data as CarFitment;
  }

  // Handle duplicate slug cleanly
  if (error && error.code === '23505') {
    const uniqueId = `${baseId}-${Date.now().toString(36).slice(-4)}`;
    const retry = await supabase
      .from('car_fitments')
      .insert({ ...payload, id: uniqueId })
      .select()
      .single();
    if (!retry.error && retry.data) {
      emitEvent(DATA_UPDATED_EVENT, { table: 'car_fitments' });
      return retry.data as CarFitment;
    }
    throw new Error(
      `Gagal menambahkan data mobil: ${retry.error?.message ?? 'Duplikat ID.'}`
    );
  }

  throw new Error(
    `Gagal menambahkan data mobil: ${error?.message ?? 'Respons kosong.'}`
  );
}

export async function updateCarFitment(
  id: string,
  patch: Partial<Omit<CarFitment, 'id'>>
): Promise<CarFitment> {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase
    .from('car_fitments')
    .update(patch)
    .eq('id', id)
    .select()
    .single();

  if (error || !data) {
    throw new Error(
      `Gagal memperbarui data mobil: ${error?.message ?? 'Data tidak ditemukan.'}`
    );
  }
  emitEvent(DATA_UPDATED_EVENT, { table: 'car_fitments' });
  return data as CarFitment;
}

export async function deleteCarFitment(id: string): Promise<void> {
  const supabase = requireSupabaseClient();
  const { error } = await supabase.from('car_fitments').delete().eq('id', id);
  if (error) {
    throw new Error(`Gagal menghapus data mobil: ${error.message}`);
  }
  emitEvent(DATA_UPDATED_EVENT, { table: 'car_fitments' });
}

// ============================================================
// WHEELS
// ============================================================

export async function fetchWheels(): Promise<Wheel[]> {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase
    .from('wheels')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Gagal memuat katalog velg: ${error.message}`);
  }
  return (data ?? []) as Wheel[];
}

export async function createWheel(
  wheel: Omit<Wheel, 'id' | 'created_at'>
): Promise<Wheel> {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase
    .from('wheels')
    .insert(wheel)
    .select()
    .single();

  if (error || !data) {
    throw new Error(
      `Gagal menambahkan velg: ${error?.message ?? 'Respons kosong.'}`
    );
  }
  emitEvent(DATA_UPDATED_EVENT, { table: 'wheels' });
  return data as Wheel;
}

export async function updateWheel(
  id: string,
  patch: Partial<Omit<Wheel, 'id' | 'created_at'>>
): Promise<Wheel> {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase
    .from('wheels')
    .update(patch)
    .eq('id', id)
    .select()
    .single();

  if (error || !data) {
    throw new Error(
      `Gagal memperbarui velg: ${error?.message ?? 'Data tidak ditemukan.'}`
    );
  }
  emitEvent(DATA_UPDATED_EVENT, { table: 'wheels' });
  return data as Wheel;
}

export async function deleteWheel(id: string): Promise<void> {
  const supabase = requireSupabaseClient();
  const { error } = await supabase.from('wheels').delete().eq('id', id);
  if (error) {
    throw new Error(`Gagal menghapus velg: ${error.message}`);
  }
  emitEvent(DATA_UPDATED_EVENT, { table: 'wheels' });
}

// ============================================================
// GALLERY
// ============================================================

export async function fetchGallery(): Promise<GalleryItem[]> {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase
    .from('gallery_items')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Gagal memuat galeri mobil: ${error.message}`);
  }
  return (data ?? []) as GalleryItem[];
}

export async function createGalleryItem(
  item: Omit<GalleryItem, 'id' | 'created_at'>
): Promise<GalleryItem> {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase
    .from('gallery_items')
    .insert(item)
    .select()
    .single();

  if (error || !data) {
    throw new Error(
      `Gagal menambahkan foto galeri: ${error?.message ?? 'Respons kosong.'}`
    );
  }
  emitEvent(DATA_UPDATED_EVENT, { table: 'gallery_items' });
  return data as GalleryItem;
}

export async function deleteGalleryItem(id: string): Promise<void> {
  const supabase = requireSupabaseClient();
  const { error } = await supabase.from('gallery_items').delete().eq('id', id);
  if (error) {
    throw new Error(`Gagal menghapus foto galeri: ${error.message}`);
  }
  emitEvent(DATA_UPDATED_EVENT, { table: 'gallery_items' });
}

// ============================================================
// BOOKINGS
// ============================================================

export async function fetchBookings(): Promise<Booking[]> {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Gagal memuat daftar booking: ${error.message}`);
  }
  return (data ?? []) as Booking[];
}

export async function createBooking(
  booking: Omit<Booking, 'id' | 'created_at'>
): Promise<Booking> {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase
    .from('bookings')
    .insert(booking)
    .select()
    .single();

  if (error || !data) {
    throw new Error(
      `Gagal menyimpan booking: ${error?.message ?? 'Respons kosong.'}`
    );
  }
  emitEvent(DATA_UPDATED_EVENT, { table: 'bookings' });
  return data as Booking;
}

export async function updateBookingStatus(
  id: string,
  status: BookingStatus
): Promise<Booking> {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase
    .from('bookings')
    .update({ status })
    .eq('id', id)
    .select()
    .single();

  if (error || !data) {
    throw new Error(
      `Gagal mengubah status booking: ${error?.message ?? 'Data tidak ditemukan.'}`
    );
  }
  emitEvent(DATA_UPDATED_EVENT, { table: 'bookings' });
  return data as Booking;
}

export async function deleteBooking(id: string): Promise<void> {
  const supabase = requireSupabaseClient();
  const { error } = await supabase.from('bookings').delete().eq('id', id);
  if (error) {
    throw new Error(`Gagal menghapus booking: ${error.message}`);
  }
  emitEvent(DATA_UPDATED_EVENT, { table: 'bookings' });
}
