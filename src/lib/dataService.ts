'use client';

import {
  DEFAULT_STORE_SETTINGS,
  DEFAULT_TRADE_IN_SETTINGS,
  INITIAL_CAR_FITMENTS,
  INITIAL_GALLERY,
  INITIAL_WHEELS,
  getInitialBookings,
} from '@/data/mockData';
import { getSupabaseClient } from '@/lib/supabase';
import type {
  Booking,
  BookingStatus,
  CarFitment,
  GalleryItem,
  StoreSettings,
  TradeInSettings,
  Wheel,
} from '@/types';

const STORAGE_KEYS = {
  settings: 'hsr_twb_store_settings_v1',
  tradeInSettings: 'hsr_twb_trade_in_settings_v1',
  fitments: 'hsr_twb_car_fitments_v1',
  wheels: 'hsr_twb_wheels_v1',
  gallery: 'hsr_twb_gallery_v1',
  bookings: 'hsr_twb_bookings_v1',
};

export const STORE_SETTINGS_EVENT = 'hsr-twb-settings-updated';
export const TRADE_IN_SETTINGS_EVENT = 'hsr-twb-trade-in-settings-updated';
export const DATA_UPDATED_EVENT = 'hsr-twb-data-updated';

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      window.localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T, eventName?: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    if (eventName) {
      window.dispatchEvent(new CustomEvent(eventName, { detail: value }));
    }
    window.dispatchEvent(new CustomEvent(DATA_UPDATED_EVENT, { detail: { key } }));
  } catch {
    // Ignore storage quota errors
  }
}

function makeLocalId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

// ============================================================
// IMAGE UPLOAD (Supabase Storage + Compressed Base64 Fallback)
// ============================================================

function sanitizeFileName(name: string): string {
  const parts = name.split('.');
  const ext = parts.length > 1 ? parts.pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') : 'jpg';
  const base = parts
    .join('.')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'image';
  return `${base}.${ext || 'jpg'}`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file gambar.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

async function compressImageToDataUrl(
  file: File,
  folder: 'wheels' | 'gallery'
): Promise<string> {
  const originalDataUrl = await readFileAsDataUrl(file);
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return originalDataUrl;
  }

  // Keep small SVG/GIF files as-is
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
    return originalDataUrl;
  }

  const maxSize = folder === 'wheels' ? 720 : 1080;

  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(originalDataUrl);
          return;
        }

        // White background only for JPEG output
        const keepPng = file.type === 'image/png' && file.size <= 350 * 1024;
        if (!keepPng) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetW, targetH);
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const mimeType = keepPng ? 'image/png' : 'image/jpeg';
        const compressed = canvas.toDataURL(mimeType, keepPng ? undefined : 0.78);
        resolve(compressed.length < originalDataUrl.length ? compressed : originalDataUrl);
      } catch {
        resolve(originalDataUrl);
      }
    };
    img.onerror = () => resolve(originalDataUrl);
    img.src = originalDataUrl;
  });
}

export async function uploadImageFile(
  file: File,
  folder: 'wheels' | 'gallery'
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('File yang dipilih harus berupa gambar (JPG, PNG, WebP, dll).');
  }

  const supabase = getSupabaseClient();
  if (supabase) {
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

  // Fallback mock lokal: konversi & kompres ringan ke base64 Data URL
  return compressImageToDataUrl(file, folder);
}

// ============================================================
// STORE SETTINGS
// ============================================================

export async function fetchStoreSettings(): Promise<StoreSettings> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('store_settings')
      .select('*')
      .eq('id', 1)
      .single();
    if (!error && data) {
      return data as StoreSettings;
    }
  }
  return readStorage<StoreSettings>(STORAGE_KEYS.settings, DEFAULT_STORE_SETTINGS);
}

export async function saveStoreSettings(
  settings: Omit<StoreSettings, 'id' | 'updated_at'>
): Promise<StoreSettings> {
  const payload: StoreSettings = {
    id: 1,
    ...settings,
    updated_at: new Date().toISOString(),
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('store_settings')
      .upsert(payload, { onConflict: 'id' })
      .select()
      .single();
    if (!error && data) {
      const saved = data as StoreSettings;
      writeStorage(STORAGE_KEYS.settings, saved, STORE_SETTINGS_EVENT);
      return saved;
    }
    if (error) {
      throw new Error(error.message);
    }
  }

  writeStorage(STORAGE_KEYS.settings, payload, STORE_SETTINGS_EVENT);
  return payload;
}

// ============================================================
// TRADE-IN SETTINGS
// ============================================================

function normalizeTradeInSettings(
  raw: Partial<TradeInSettings> | null | undefined
): TradeInSettings {
  return {
    id: 1,
    base_prices: {
      oem_steel:
        Number(raw?.base_prices?.oem_steel ?? DEFAULT_TRADE_IN_SETTINGS.base_prices.oem_steel),
      oem_alloy:
        Number(raw?.base_prices?.oem_alloy ?? DEFAULT_TRADE_IN_SETTINGS.base_prices.oem_alloy),
      aftermarket:
        Number(
          raw?.base_prices?.aftermarket ?? DEFAULT_TRADE_IN_SETTINGS.base_prices.aftermarket
        ),
    },
    ring_bonuses: {
      R14: Number(raw?.ring_bonuses?.R14 ?? DEFAULT_TRADE_IN_SETTINGS.ring_bonuses.R14),
      R15: Number(raw?.ring_bonuses?.R15 ?? DEFAULT_TRADE_IN_SETTINGS.ring_bonuses.R15),
      R16: Number(raw?.ring_bonuses?.R16 ?? DEFAULT_TRADE_IN_SETTINGS.ring_bonuses.R16),
      R17: Number(raw?.ring_bonuses?.R17 ?? DEFAULT_TRADE_IN_SETTINGS.ring_bonuses.R17),
      R18: Number(raw?.ring_bonuses?.R18 ?? DEFAULT_TRADE_IN_SETTINGS.ring_bonuses.R18),
      R19: Number(raw?.ring_bonuses?.R19 ?? DEFAULT_TRADE_IN_SETTINGS.ring_bonuses.R19),
      R20: Number(raw?.ring_bonuses?.R20 ?? DEFAULT_TRADE_IN_SETTINGS.ring_bonuses.R20),
    },
    wheel_condition_multipliers: {
      mulus: Number(
        raw?.wheel_condition_multipliers?.mulus ??
          DEFAULT_TRADE_IN_SETTINGS.wheel_condition_multipliers.mulus
      ),
      lecet: Number(
        raw?.wheel_condition_multipliers?.lecet ??
          DEFAULT_TRADE_IN_SETTINGS.wheel_condition_multipliers.lecet
      ),
      peang: Number(
        raw?.wheel_condition_multipliers?.peang ??
          DEFAULT_TRADE_IN_SETTINGS.wheel_condition_multipliers.peang
      ),
    },
    tire_condition_bonuses: {
      tipis: Number(
        raw?.tire_condition_bonuses?.tipis ??
          DEFAULT_TRADE_IN_SETTINGS.tire_condition_bonuses.tipis
      ),
      sedang: Number(
        raw?.tire_condition_bonuses?.sedang ??
          DEFAULT_TRADE_IN_SETTINGS.tire_condition_bonuses.sedang
      ),
      tebal: Number(
        raw?.tire_condition_bonuses?.tebal ??
          DEFAULT_TRADE_IN_SETTINGS.tire_condition_bonuses.tebal
      ),
    },
    range_spread: Number(raw?.range_spread ?? DEFAULT_TRADE_IN_SETTINGS.range_spread),
    updated_at: raw?.updated_at,
  };
}

export async function fetchTradeInSettings(): Promise<TradeInSettings> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('trade_in_settings')
      .select('*')
      .eq('id', 1)
      .single();
    if (!error && data) {
      return normalizeTradeInSettings(data as Partial<TradeInSettings>);
    }
  }
  const stored = readStorage<TradeInSettings>(
    STORAGE_KEYS.tradeInSettings,
    DEFAULT_TRADE_IN_SETTINGS
  );
  return normalizeTradeInSettings(stored);
}

export async function saveTradeInSettings(
  settings: Omit<TradeInSettings, 'id' | 'updated_at'>
): Promise<TradeInSettings> {
  const payload: TradeInSettings = normalizeTradeInSettings({
    id: 1,
    ...settings,
    updated_at: new Date().toISOString(),
  });

  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('trade_in_settings')
      .upsert(payload, { onConflict: 'id' })
      .select()
      .single();
    if (!error && data) {
      const saved = normalizeTradeInSettings(data as Partial<TradeInSettings>);
      writeStorage(STORAGE_KEYS.tradeInSettings, saved, TRADE_IN_SETTINGS_EVENT);
      return saved;
    }
    if (error) {
      throw new Error(error.message);
    }
  }

  writeStorage(STORAGE_KEYS.tradeInSettings, payload, TRADE_IN_SETTINGS_EVENT);
  return payload;
}

// ============================================================
// CAR FITMENTS
// ============================================================

export async function fetchCarFitments(): Promise<CarFitment[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('car_fitments')
      .select('*')
      .order('brand', { ascending: true });
    if (!error && data && data.length > 0) {
      return data as CarFitment[];
    }
  }
  return readStorage<CarFitment[]>(STORAGE_KEYS.fitments, INITIAL_CAR_FITMENTS);
}

function makeFitmentId(brand: string, model: string): string {
  const slug = `${brand} ${model}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || `car-${Date.now()}`;
}

function notifyDataChanged(key: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(DATA_UPDATED_EVENT, { detail: { key } }));
}

export async function createCarFitment(
  input: Omit<CarFitment, 'id'> & { id?: string }
): Promise<CarFitment> {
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

  const supabase = getSupabaseClient();
  if (supabase) {
    const uniqueId = `${baseId}-${Date.now().toString(36).slice(-4)}`;
    const insertPayload: CarFitment = { ...payload };
    const { data, error } = await supabase
      .from('car_fitments')
      .insert(insertPayload)
      .select()
      .single();

    if (!error && data) {
      notifyDataChanged(STORAGE_KEYS.fitments);
      return data as CarFitment;
    }

    // Handle duplicate slug cleanly
    if (error && error.code === '23505') {
      const retry = await supabase
        .from('car_fitments')
        .insert({ ...insertPayload, id: uniqueId })
        .select()
        .single();
      if (!retry.error && retry.data) {
        notifyDataChanged(STORAGE_KEYS.fitments);
        return retry.data as CarFitment;
      }
      if (retry.error) throw new Error(retry.error.message);
    }

    if (error) throw new Error(error.message);
  }

  const list = readStorage<CarFitment[]>(STORAGE_KEYS.fitments, INITIAL_CAR_FITMENTS);
  const exists = list.some((item) => item.id === payload.id);
  const finalItem: CarFitment = exists
    ? { ...payload, id: `${payload.id}-${Date.now().toString(36).slice(-4)}` }
    : payload;
  writeStorage(STORAGE_KEYS.fitments, [...list, finalItem]);
  return finalItem;
}

export async function updateCarFitment(
  id: string,
  patch: Partial<Omit<CarFitment, 'id'>>
): Promise<CarFitment> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('car_fitments')
      .update(patch)
      .eq('id', id)
      .select()
      .single();
    if (!error && data) {
      notifyDataChanged(STORAGE_KEYS.fitments);
      return data as CarFitment;
    }
    if (error) throw new Error(error.message);
  }

  const list = readStorage<CarFitment[]>(STORAGE_KEYS.fitments, INITIAL_CAR_FITMENTS);
  let updated: CarFitment | null = null;
  const next = list.map((item) => {
    if (item.id === id) {
      updated = { ...item, ...patch };
      return updated;
    }
    return item;
  });
  if (!updated) throw new Error('Data mobil tidak ditemukan.');
  writeStorage(STORAGE_KEYS.fitments, next);
  return updated;
}

export async function deleteCarFitment(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from('car_fitments').delete().eq('id', id);
    if (error) throw new Error(error.message);
    notifyDataChanged(STORAGE_KEYS.fitments);
    return;
  }

  const list = readStorage<CarFitment[]>(STORAGE_KEYS.fitments, INITIAL_CAR_FITMENTS);
  writeStorage(
    STORAGE_KEYS.fitments,
    list.filter((item) => item.id !== id)
  );
}

// ============================================================
// WHEELS
// ============================================================

export async function fetchWheels(): Promise<Wheel[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('wheels')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) {
      return data as Wheel[];
    }
  }
  return readStorage<Wheel[]>(STORAGE_KEYS.wheels, INITIAL_WHEELS);
}

export async function createWheel(
  wheel: Omit<Wheel, 'id' | 'created_at'>
): Promise<Wheel> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('wheels')
      .insert(wheel)
      .select()
      .single();
    if (!error && data) {
      return data as Wheel;
    }
    if (error) throw new Error(error.message);
  }

  const list = readStorage<Wheel[]>(STORAGE_KEYS.wheels, INITIAL_WHEELS);
  const newItem: Wheel = {
    ...wheel,
    id: makeLocalId('w'),
    created_at: new Date().toISOString(),
  };
  writeStorage(STORAGE_KEYS.wheels, [newItem, ...list]);
  return newItem;
}

export async function updateWheel(
  id: string,
  patch: Partial<Omit<Wheel, 'id' | 'created_at'>>
): Promise<Wheel> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('wheels')
      .update(patch)
      .eq('id', id)
      .select()
      .single();
    if (!error && data) {
      return data as Wheel;
    }
    if (error) throw new Error(error.message);
  }

  const list = readStorage<Wheel[]>(STORAGE_KEYS.wheels, INITIAL_WHEELS);
  let updated: Wheel | null = null;
  const next = list.map((item) => {
    if (item.id === id) {
      updated = { ...item, ...patch };
      return updated;
    }
    return item;
  });
  if (!updated) throw new Error('Data velg tidak ditemukan.');
  writeStorage(STORAGE_KEYS.wheels, next);
  return updated;
}

export async function deleteWheel(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from('wheels').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }

  const list = readStorage<Wheel[]>(STORAGE_KEYS.wheels, INITIAL_WHEELS);
  writeStorage(
    STORAGE_KEYS.wheels,
    list.filter((item) => item.id !== id)
  );
}

// ============================================================
// GALLERY
// ============================================================

export async function fetchGallery(): Promise<GalleryItem[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('gallery_items')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) {
      return data as GalleryItem[];
    }
  }
  return readStorage<GalleryItem[]>(STORAGE_KEYS.gallery, INITIAL_GALLERY);
}

export async function createGalleryItem(
  item: Omit<GalleryItem, 'id' | 'created_at'>
): Promise<GalleryItem> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('gallery_items')
      .insert(item)
      .select()
      .single();
    if (!error && data) {
      return data as GalleryItem;
    }
    if (error) throw new Error(error.message);
  }

  const list = readStorage<GalleryItem[]>(STORAGE_KEYS.gallery, INITIAL_GALLERY);
  const newItem: GalleryItem = {
    ...item,
    id: makeLocalId('g'),
    created_at: new Date().toISOString(),
  };
  writeStorage(STORAGE_KEYS.gallery, [newItem, ...list]);
  return newItem;
}

export async function deleteGalleryItem(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from('gallery_items').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }

  const list = readStorage<GalleryItem[]>(STORAGE_KEYS.gallery, INITIAL_GALLERY);
  writeStorage(
    STORAGE_KEYS.gallery,
    list.filter((item) => item.id !== id)
  );
}

// ============================================================
// BOOKINGS
// ============================================================

export async function fetchBookings(): Promise<Booking[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) {
      return data as Booking[];
    }
  }
  return readStorage<Booking[]>(STORAGE_KEYS.bookings, getInitialBookings());
}

export async function createBooking(
  booking: Omit<Booking, 'id' | 'created_at'>
): Promise<Booking> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('bookings')
      .insert(booking)
      .select()
      .single();
    if (!error && data) {
      return data as Booking;
    }
    if (error) throw new Error(error.message);
  }

  const list = readStorage<Booking[]>(STORAGE_KEYS.bookings, getInitialBookings());
  const newBooking: Booking = {
    ...booking,
    id: makeLocalId('b'),
    created_at: new Date().toISOString(),
  };
  writeStorage(STORAGE_KEYS.bookings, [newBooking, ...list]);
  return newBooking;
}

export async function updateBookingStatus(
  id: string,
  status: BookingStatus
): Promise<Booking> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', id)
      .select()
      .single();
    if (!error && data) {
      return data as Booking;
    }
    if (error) throw new Error(error.message);
  }

  const list = readStorage<Booking[]>(STORAGE_KEYS.bookings, getInitialBookings());
  let updated: Booking | null = null;
  const next = list.map((item) => {
    if (item.id === id) {
      updated = { ...item, status };
      return updated;
    }
    return item;
  });
  if (!updated) throw new Error('Data booking tidak ditemukan.');
  writeStorage(STORAGE_KEYS.bookings, next);
  return updated;
}

export async function deleteBooking(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from('bookings').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }

  const list = readStorage<Booking[]>(STORAGE_KEYS.bookings, getInitialBookings());
  writeStorage(
    STORAGE_KEYS.bookings,
    list.filter((item) => item.id !== id)
  );
}
