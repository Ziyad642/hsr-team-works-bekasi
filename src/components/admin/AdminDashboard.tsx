'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  Calculator,
  CalendarDays,
  Car,
  CheckCircle2,
  ClipboardList,
  Eye,
  EyeOff,
  ImagePlus,
  KeyRound,
  Loader2,
  LogOut,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { Toast, type ToastMessage } from '@/components/Toast';
import { WheelIllustration } from '@/components/WheelIllustration';
import { ImageUploadField } from '@/components/admin/ImageUploadField';
import {
  createCarFitment,
  createGalleryItem,
  createWheel,
  deleteBooking,
  deleteCarFitment,
  deleteGalleryItem,
  deleteWheel,
  fetchBookings,
  fetchCarFitments,
  fetchGallery,
  fetchStoreSettings,
  fetchTradeInSettings,
  fetchWheels,
  saveStoreSettings,
  saveTradeInSettings,
  updateBookingStatus,
  updateCarFitment,
  updateWheel,
  uploadImageFile,
} from '@/lib/dataService';
import {
  buildAdminFollowUpWaMessage,
  buildWhatsAppUrl,
  calculateTradeIn,
  formatRupiah,
  formatShortDate,
  getLocalTodayDateString,
} from '@/lib/format';
import type {
  Booking,
  BookingStatus,
  CarFitment,
  GalleryItem,
  RingBonusKey,
  StoreSettings,
  TradeInSettings,
  Wheel,
  WheelStatus,
} from '@/types';

type AdminTab =
  | 'bookings'
  | 'wheels'
  | 'fitments'
  | 'gallery'
  | 'tradein'
  | 'settings';

type DeleteTarget =
  | { type: 'booking'; item: Booking }
  | { type: 'wheel'; item: Wheel }
  | { type: 'fitment'; item: CarFitment }
  | { type: 'gallery'; item: GalleryItem };

const ADMIN_PASSWORD =
  process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'HSR123@gmail.com';
const SESSION_AUTH_KEY = 'hsr_twb_admin_authenticated';

const RING_KEYS: RingBonusKey[] = [
  'R14',
  'R15',
  'R16',
  'R17',
  'R18',
  'R19',
  'R20',
];

const BOOKING_STATUS_OPTIONS: BookingStatus[] = [
  'Menunggu',
  'Dikonfirmasi',
  'Selesai',
  'Batal',
];

const STATUS_BADGE_MAP: Record<BookingStatus, string> = {
  Menunggu: 'bg-amber-100 text-amber-800 border-amber-200',
  Dikonfirmasi: 'bg-blue-100 text-blue-800 border-blue-200',
  Selesai: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Batal: 'bg-gray-100 text-gray-600 border-gray-200',
};

const EMPTY_STORE_DRAFT: Omit<StoreSettings, 'id' | 'updated_at'> = {
  store_name: '',
  tagline: '',
  whatsapp_number: '',
  display_phone: '',
  address: '',
  opening_hours_weekday: '',
  opening_hours_weekend: '',
  maps_url: '',
  instagram_handle: '',
};

const EMPTY_TRADE_IN_DRAFT: Omit<TradeInSettings, 'id' | 'updated_at'> = {
  base_prices: { oem_steel: 0, oem_alloy: 0, aftermarket: 0 },
  ring_bonuses: { R14: 0, R15: 0, R16: 0, R17: 0, R18: 0, R19: 0, R20: 0 },
  wheel_condition_multipliers: { mulus: 100, lecet: 80, peang: 60 },
  tire_condition_bonuses: { tipis: 0, sedang: 0, tebal: 0 },
  range_spread: 10,
};

const EMPTY_WHEEL_FORM: Omit<Wheel, 'id' | 'created_at'> = {
  name: '',
  ring: 17,
  width: '7.5',
  pcd: '5x114.3',
  offset_et: 'ET40',
  color: '',
  price_set: 0,
  price_bundle: 0,
  image_url: '',
  status: 'ready',
};

const EMPTY_GALLERY_FORM: Omit<GalleryItem, 'id' | 'created_at'> = {
  car_model: '',
  wheel_name: '',
  specs_label: '',
  image_url: '',
};

interface FitmentFormState {
  brand: string;
  model: string;
  pcd: string;
  recommended_rings_text: string;
  recommended_tire: string;
  notes: string;
}

const EMPTY_FITMENT_FORM: FitmentFormState = {
  brand: '',
  model: '',
  pcd: '',
  recommended_rings_text: '',
  recommended_tire: '',
  notes: '',
};

function parseRingsInput(raw: string): number[] {
  const matches = raw.match(/\d{2}/g);
  if (!matches) return [];
  const unique = Array.from(
    new Set(
      matches
        .map((n) => Number(n))
        .filter((n) => Number.isFinite(n) && n >= 12 && n <= 24)
    )
  );
  return unique.sort((a, b) => a - b);
}

function getDeleteModalText(target: DeleteTarget): {
  title: string;
  description: string;
} {
  switch (target.type) {
    case 'booking':
      return {
        title: `Hapus Booking ${target.item.booking_code}?`,
        description: `Data booking atas nama ${target.item.customer_name} (${target.item.car_model} — ${target.item.wheel_name}) akan dihapus permanen dari Supabase.`,
      };
    case 'wheel':
      return {
        title: `Hapus Velg ${target.item.name}?`,
        description: `Produk velg ${target.item.name} R${target.item.ring} akan dihapus permanen dari katalog.`,
      };
    case 'fitment':
      return {
        title: `Hapus Data ${target.item.brand} ${target.item.model}?`,
        description: `Mobil ini akan dihapus dari daftar Smart Fitment Finder di halaman pelanggan.`,
      };
    case 'gallery':
      return {
        title: `Hapus Foto Galeri?`,
        description: `Foto ${target.item.car_model} — ${target.item.wheel_name} akan dihapus dari Galeri Mobil Pelanggan.`,
      };
  }
}

export function AdminDashboard() {
  const [hydrated, setHydrated] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('bookings');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [loadingData, setLoadingData] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [store, setStore] = useState<StoreSettings | null>(null);
  const [settingsDraft, setSettingsDraft] =
    useState<Omit<StoreSettings, 'id' | 'updated_at'>>(EMPTY_STORE_DRAFT);
  const [hasStoreRow, setHasStoreRow] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const [tradeInDraft, setTradeInDraft] =
    useState<Omit<TradeInSettings, 'id' | 'updated_at'>>(EMPTY_TRADE_IN_DRAFT);
  const [hasTradeInRow, setHasTradeInRow] = useState(false);
  const [savingTradeIn, setSavingTradeIn] = useState(false);

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [wheels, setWheels] = useState<Wheel[]>([]);
  const [fitments, setFitments] = useState<CarFitment[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);

  const [updatingBookingId, setUpdatingBookingId] = useState<string | null>(null);
  const [togglingWheelId, setTogglingWheelId] = useState<string | null>(null);

  // Confirm delete modal
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Wheel Modal State
  const [wheelModalOpen, setWheelModalOpen] = useState(false);
  const [editingWheelId, setEditingWheelId] = useState<string | null>(null);
  const [wheelForm, setWheelForm] = useState(EMPTY_WHEEL_FORM);
  const [wheelImageFile, setWheelImageFile] = useState<File | null>(null);
  const [savingWheel, setSavingWheel] = useState(false);

  // Fitment Modal State
  const [fitmentModalOpen, setFitmentModalOpen] = useState(false);
  const [editingFitmentId, setEditingFitmentId] = useState<string | null>(null);
  const [fitmentForm, setFitmentForm] =
    useState<FitmentFormState>(EMPTY_FITMENT_FORM);
  const [savingFitment, setSavingFitment] = useState(false);

  // Gallery Modal State
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [galleryForm, setGalleryForm] = useState(EMPTY_GALLERY_FORM);
  const [galleryImageFile, setGalleryImageFile] = useState<File | null>(null);
  const [savingGallery, setSavingGallery] = useState(false);

  const showToast = useCallback((type: ToastMessage['type'], text: string) => {
    setToast({ id: Date.now(), type, text });
  }, []);

  const loadAll = useCallback(async (mode: 'initial' | 'refresh' = 'initial') => {
    if (mode === 'initial') {
      setLoadingData(true);
    } else {
      setRefreshing(true);
    }
    setLoadError(null);

    try {
      const [s, t, b, w, f, g] = await Promise.all([
        fetchStoreSettings(),
        fetchTradeInSettings(),
        fetchBookings(),
        fetchWheels(),
        fetchCarFitments(),
        fetchGallery(),
      ]);

      setStore(s);
      setHasStoreRow(Boolean(s));
      setSettingsDraft(
        s
          ? {
              store_name: s.store_name,
              tagline: s.tagline,
              whatsapp_number: s.whatsapp_number,
              display_phone: s.display_phone,
              address: s.address,
              opening_hours_weekday: s.opening_hours_weekday,
              opening_hours_weekend: s.opening_hours_weekend,
              maps_url: s.maps_url,
              instagram_handle: s.instagram_handle,
            }
          : EMPTY_STORE_DRAFT
      );

      setHasTradeInRow(Boolean(t));
      setTradeInDraft(
        t
          ? {
              base_prices: t.base_prices,
              ring_bonuses: t.ring_bonuses,
              wheel_condition_multipliers: t.wheel_condition_multipliers,
              tire_condition_bonuses: t.tire_condition_bonuses,
              range_spread: t.range_spread,
            }
          : EMPTY_TRADE_IN_DRAFT
      );

      setBookings(b);
      setWheels(w);
      setFitments(f);
      setGallery(g);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Gagal terhubung ke database Supabase.'
      );
    } finally {
      setLoadingData(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    setHydrated(true);
    try {
      if (window.sessionStorage.getItem(SESSION_AUTH_KEY) === 'true') {
        setAuthenticated(true);
      }
    } catch {
      // Ignore storage access issue
    }
    loadAll('initial');

    const handleFocus = () => {
      loadAll('refresh');
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [loadAll]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput.trim() === ADMIN_PASSWORD) {
      setAuthenticated(true);
      setAuthError('');
      try {
        window.sessionStorage.setItem(SESSION_AUTH_KEY, 'true');
      } catch {
        // ignore
      }
    } else {
      setAuthError('Password admin salah. Silakan coba lagi.');
    }
  };

  const handleLogout = () => {
    setAuthenticated(false);
    setPasswordInput('');
    setShowPassword(false);
    try {
      window.sessionStorage.removeItem(SESSION_AUTH_KEY);
    } catch {
      // ignore
    }
  };

  // Real-time Stats derived directly from live Supabase records
  const todayStr = useMemo(() => getLocalTodayDateString(), []);
  const stats = useMemo(() => {
    const readyWheels = wheels.filter((w) => w.status === 'ready').length;
    const soldWheelsCount = wheels.filter((w) => w.status === 'sold').length;
    const todayBookings = bookings.filter((b) => b.visit_date === todayStr).length;
    const completedBookings = bookings.filter((b) => b.status === 'Selesai').length;
    return {
      readyWheels,
      soldWheelsCount,
      todayBookings,
      totalBookings: bookings.length,
      completedBookings,
    };
  }, [wheels, bookings, todayStr]);

  // Booking Actions
  const handleStatusChange = async (id: string, status: BookingStatus) => {
    setUpdatingBookingId(id);
    try {
      const updated = await updateBookingStatus(id, status);
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
      showToast('success', `Status ${updated.booking_code} diubah ke ${status}.`);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Gagal mengubah status.'
      );
    } finally {
      setUpdatingBookingId(null);
    }
  };

  // Unified Delete Confirm Action
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === 'booking') {
        await deleteBooking(deleteTarget.item.id);
        setBookings((prev) =>
          prev.filter((b) => b.id !== deleteTarget.item.id)
        );
        showToast(
          'success',
          `Booking ${deleteTarget.item.booking_code} berhasil dihapus.`
        );
      } else if (deleteTarget.type === 'wheel') {
        await deleteWheel(deleteTarget.item.id);
        setWheels((prev) => prev.filter((w) => w.id !== deleteTarget.item.id));
        showToast('success', `Velg ${deleteTarget.item.name} berhasil dihapus.`);
      } else if (deleteTarget.type === 'fitment') {
        await deleteCarFitment(deleteTarget.item.id);
        setFitments((prev) =>
          prev.filter((f) => f.id !== deleteTarget.item.id)
        );
        showToast(
          'success',
          `Data ${deleteTarget.item.brand} ${deleteTarget.item.model} berhasil dihapus.`
        );
      } else if (deleteTarget.type === 'gallery') {
        await deleteGalleryItem(deleteTarget.item.id);
        setGallery((prev) =>
          prev.filter((g) => g.id !== deleteTarget.item.id)
        );
        showToast('success', 'Foto galeri berhasil dihapus.');
      }
      setDeleteTarget(null);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Gagal menghapus data.'
      );
    } finally {
      setDeleting(false);
    }
  };

  // Wheel Actions
  const openAddWheelModal = () => {
    setEditingWheelId(null);
    setWheelForm(EMPTY_WHEEL_FORM);
    setWheelImageFile(null);
    setWheelModalOpen(true);
  };

  const openEditWheelModal = (wheel: Wheel) => {
    setEditingWheelId(wheel.id);
    setWheelForm({
      name: wheel.name,
      ring: wheel.ring,
      width: wheel.width,
      pcd: wheel.pcd,
      offset_et: wheel.offset_et,
      color: wheel.color,
      price_set: wheel.price_set,
      price_bundle: wheel.price_bundle,
      image_url: wheel.image_url,
      status: wheel.status,
    });
    setWheelImageFile(null);
    setWheelModalOpen(true);
  };

  const closeWheelModal = () => {
    if (savingWheel) return;
    setWheelModalOpen(false);
    setWheelImageFile(null);
  };

  const handleSaveWheel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wheelForm.name.trim()) {
      showToast('error', 'Nama velg wajib diisi.');
      return;
    }

    setSavingWheel(true);
    try {
      let imageUrl = wheelForm.image_url;
      if (wheelImageFile) {
        imageUrl = await uploadImageFile(wheelImageFile, 'wheels');
      }

      if (editingWheelId) {
        const updated = await updateWheel(editingWheelId, {
          ...wheelForm,
          image_url: imageUrl,
          ring: Number(wheelForm.ring),
          price_set: Number(wheelForm.price_set),
          price_bundle: Number(wheelForm.price_bundle),
        });
        setWheels((prev) =>
          prev.map((w) => (w.id === editingWheelId ? updated : w))
        );
        showToast('success', `Velg ${updated.name} berhasil diperbarui.`);
      } else {
        const created = await createWheel({
          ...wheelForm,
          image_url: imageUrl,
          ring: Number(wheelForm.ring),
          price_set: Number(wheelForm.price_set),
          price_bundle: Number(wheelForm.price_bundle),
        });
        setWheels((prev) => [created, ...prev]);
        showToast('success', `Velg ${created.name} ditambahkan ke katalog.`);
      }
      setWheelImageFile(null);
      setWheelModalOpen(false);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Gagal menyimpan velg.'
      );
    } finally {
      setSavingWheel(false);
    }
  };

  const handleToggleWheelStatus = async (wheel: Wheel) => {
    const nextStatus: WheelStatus = wheel.status === 'ready' ? 'sold' : 'ready';
    setTogglingWheelId(wheel.id);
    try {
      const updated = await updateWheel(wheel.id, { status: nextStatus });
      setWheels((prev) => prev.map((w) => (w.id === wheel.id ? updated : w)));
      showToast(
        'success',
        `${wheel.name} ditandai ${nextStatus === 'ready' ? 'Ready Stock' : 'Terjual'}.`
      );
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Gagal ubah status velg.'
      );
    } finally {
      setTogglingWheelId(null);
    }
  };

  // Car Fitment Actions
  const openAddFitmentModal = () => {
    setEditingFitmentId(null);
    setFitmentForm(EMPTY_FITMENT_FORM);
    setFitmentModalOpen(true);
  };

  const openEditFitmentModal = (item: CarFitment) => {
    setEditingFitmentId(item.id);
    setFitmentForm({
      brand: item.brand,
      model: item.model,
      pcd: item.pcd,
      recommended_rings_text: item.recommended_rings.map((r) => `R${r}`).join(', '),
      recommended_tire: item.recommended_tire,
      notes: item.notes,
    });
    setFitmentModalOpen(true);
  };

  const closeFitmentModal = () => {
    if (savingFitment) return;
    setFitmentModalOpen(false);
  };

  const handleSaveFitment = async (e: React.FormEvent) => {
    e.preventDefault();
    const rings = parseRingsInput(fitmentForm.recommended_rings_text);
    if (
      !fitmentForm.brand.trim() ||
      !fitmentForm.model.trim() ||
      !fitmentForm.pcd.trim()
    ) {
      showToast('error', 'Merek, tipe mobil, dan PCD wajib diisi.');
      return;
    }
    if (rings.length === 0) {
      showToast(
        'error',
        'Masukkan minimal satu ukuran ring valid (contoh: R14, R15, R16).'
      );
      return;
    }

    setSavingFitment(true);
    try {
      const payload = {
        brand: fitmentForm.brand.trim(),
        model: fitmentForm.model.trim(),
        pcd: fitmentForm.pcd.trim(),
        recommended_rings: rings,
        recommended_tire: fitmentForm.recommended_tire.trim(),
        notes: fitmentForm.notes.trim(),
      };

      if (editingFitmentId) {
        const updated = await updateCarFitment(editingFitmentId, payload);
        setFitments((prev) =>
          prev.map((item) => (item.id === editingFitmentId ? updated : item))
        );
        showToast(
          'success',
          `Data ${updated.brand} ${updated.model} berhasil diperbarui.`
        );
      } else {
        const created = await createCarFitment(payload);
        setFitments((prev) => [...prev, created]);
        showToast(
          'success',
          `Mobil ${created.brand} ${created.model} ditambahkan ke Fitment Finder.`
        );
      }
      setFitmentModalOpen(false);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Gagal menyimpan data mobil.'
      );
    } finally {
      setSavingFitment(false);
    }
  };

  // Gallery Actions
  const openAddGalleryModal = () => {
    setGalleryForm(EMPTY_GALLERY_FORM);
    setGalleryImageFile(null);
    setGalleryModalOpen(true);
  };

  const closeGalleryModal = () => {
    if (savingGallery) return;
    setGalleryModalOpen(false);
    setGalleryImageFile(null);
  };

  const handleAddGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryForm.car_model.trim() || !galleryForm.wheel_name.trim()) {
      showToast('error', 'Model mobil dan nama velg wajib diisi.');
      return;
    }
    setSavingGallery(true);
    try {
      let imageUrl = galleryForm.image_url;
      if (galleryImageFile) {
        imageUrl = await uploadImageFile(galleryImageFile, 'gallery');
      }

      const created = await createGalleryItem({
        ...galleryForm,
        image_url: imageUrl,
      });
      setGallery((prev) => [created, ...prev]);
      setGalleryForm(EMPTY_GALLERY_FORM);
      setGalleryImageFile(null);
      setGalleryModalOpen(false);
      showToast('success', 'Foto galeri berhasil ditambahkan.');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Gagal menambah galeri.'
      );
    } finally {
      setSavingGallery(false);
    }
  };

  // Trade-In Save
  const handleSaveTradeIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingTradeIn(true);
    try {
      const saved = await saveTradeInSettings(tradeInDraft);
      setHasTradeInRow(true);
      setTradeInDraft({
        base_prices: saved.base_prices,
        ring_bonuses: saved.ring_bonuses,
        wheel_condition_multipliers: saved.wheel_condition_multipliers,
        tire_condition_bonuses: saved.tire_condition_bonuses,
        range_spread: saved.range_spread,
      });
      showToast(
        'success',
        'Pengaturan kalkulator Tukar Tambah berhasil disimpan ke Supabase!'
      );
    } catch (err) {
      showToast(
        'error',
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan pengaturan tukar tambah.'
      );
    } finally {
      setSavingTradeIn(false);
    }
  };

  const tradeInPreview = useMemo(
    () =>
      calculateTradeIn(
        {
          wheelType: 'oem_alloy',
          ring: 16,
          wheelCondition: 'mulus',
          tireCondition: 'sedang',
        },
        { id: 1, ...tradeInDraft }
      ),
    [tradeInDraft]
  );

  // Store Settings Save
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const saved = await saveStoreSettings({
        store_name: settingsDraft.store_name.trim(),
        tagline: settingsDraft.tagline.trim(),
        whatsapp_number: settingsDraft.whatsapp_number.trim(),
        display_phone: settingsDraft.display_phone.trim(),
        address: settingsDraft.address.trim(),
        opening_hours_weekday: settingsDraft.opening_hours_weekday.trim(),
        opening_hours_weekend: settingsDraft.opening_hours_weekend.trim(),
        maps_url: settingsDraft.maps_url.trim(),
        instagram_handle: settingsDraft.instagram_handle.trim(),
      });
      setStore(saved);
      setHasStoreRow(true);
      setSettingsDraft({
        store_name: saved.store_name,
        tagline: saved.tagline,
        whatsapp_number: saved.whatsapp_number,
        display_phone: saved.display_phone,
        address: saved.address,
        opening_hours_weekday: saved.opening_hours_weekday,
        opening_hours_weekend: saved.opening_hours_weekend,
        maps_url: saved.maps_url,
        instagram_handle: saved.instagram_handle,
      });
      showToast(
        'success',
        'Pengaturan toko berhasil disimpan ke Supabase dan langsung aktif!'
      );
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.'
      );
    } finally {
      setSavingSettings(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-hsr-surface flex items-center justify-center p-4">
        <Loader2 className="h-7 w-7 text-hsr-red animate-spin" />
      </div>
    );
  }

  // Password Gate
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-hsr-dark flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-2xl bg-white p-6 sm:p-7 shadow-2xl space-y-5">
          <div className="flex flex-col items-center text-center gap-3">
            <BrandLogo storeName={store?.store_name || 'HSR Team Works Bekasi'} />
            <div>
              <h1 className="text-xl font-extrabold text-hsr-dark">
                Admin Dashboard
              </h1>
              <p className="text-xs text-gray-500 mt-1">
                Masukkan password admin untuk mengelola booking, stok velg, data
                mobil, galeri, dan pengaturan toko.
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="flex items-center gap-1.5 text-sm font-bold text-hsr-dark mb-1.5"
              >
                <KeyRound className="h-4 w-4 text-hsr-red" />
                Password Admin
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Masukkan password admin"
                  className="hsr-input pr-11"
                  autoComplete="current-password"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:text-hsr-dark hover:bg-gray-100 transition-colors"
                  aria-label={
                    showPassword ? 'Sembunyikan password' : 'Lihat password'
                  }
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {authError && (
                <p className="text-xs font-semibold text-red-600 mt-1.5">
                  {authError}
                </p>
              )}
            </div>

            <button type="submit" className="hsr-btn-primary w-full">
              Masuk Dashboard
            </button>
          </form>

          <div className="pt-3 border-t border-gray-200 flex items-center justify-center text-xs">
            <Link
              href="/"
              className="inline-flex items-center gap-1 font-semibold text-hsr-red hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Toko
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const deleteCopy = deleteTarget ? getDeleteModalText(deleteTarget) : null;

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-hsr-surface flex flex-col">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="min-w-0 flex items-center">
              <BrandLogo
                storeName={store?.store_name || 'HSR Team Works Bekasi'}
                compact
              />
            </Link>
            <span className="hidden sm:inline-flex items-center rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-bold text-gray-600 uppercase">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => loadAll('refresh')}
              disabled={refreshing || loadingData}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-xl border border-gray-200 text-xs sm:text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
              aria-label="Muat ulang data Supabase"
              title="Muat ulang data"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? 'animate-spin text-hsr-red' : ''}`}
              />
              <span className="hidden md:inline">Refresh</span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border border-gray-200 text-xs sm:text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Lihat Website</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs sm:text-sm font-semibold text-gray-800"
              aria-label="Keluar admin"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Global Supabase Error Banner */}
        {loadError && (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-hsr-red shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="text-sm font-extrabold text-red-900">
                  Gagal Memuat Data Live Supabase
                </p>
                <p className="text-xs sm:text-sm text-red-700 leading-relaxed">
                  {loadError}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => loadAll('initial')}
              className="hsr-btn-primary shrink-0 w-full sm:w-auto"
            >
              <RefreshCw className="h-4 w-4" />
              Coba Lagi
            </button>
          </div>
        )}

        {/* Stats Cards (2 cols mobile, 4 cols desktop) */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-2xl bg-white border border-gray-200 p-4 shadow-card">
            <p className="text-xs font-semibold text-gray-500">Total Velg Ready</p>
            {loadingData ? (
              <div className="h-9 w-16 rounded-lg bg-gray-200 animate-pulse mt-2" />
            ) : (
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-emerald-600 mt-1">
                {stats.readyWheels}
              </p>
            )}
          </div>
          <div className="rounded-2xl bg-white border border-gray-200 p-4 shadow-card">
            <p className="text-xs font-semibold text-gray-500">Booking Hari Ini</p>
            {loadingData ? (
              <div className="h-9 w-16 rounded-lg bg-gray-200 animate-pulse mt-2" />
            ) : (
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-hsr-red mt-1">
                {stats.todayBookings}
              </p>
            )}
          </div>
          <div className="rounded-2xl bg-white border border-gray-200 p-4 shadow-card">
            <p className="text-xs font-semibold text-gray-500">Total Booking</p>
            {loadingData ? (
              <div className="h-9 w-16 rounded-lg bg-gray-200 animate-pulse mt-2" />
            ) : (
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-hsr-dark mt-1">
                {stats.totalBookings}
              </p>
            )}
          </div>
          <div className="rounded-2xl bg-white border border-gray-200 p-4 shadow-card">
            <p className="text-xs font-semibold text-gray-500">Velg Terjual</p>
            {loadingData ? (
              <div className="h-9 w-16 rounded-lg bg-gray-200 animate-pulse mt-2" />
            ) : (
              <>
                <p className="font-display text-3xl sm:text-4xl font-extrabold text-gray-700 mt-1">
                  {stats.completedBookings}
                </p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Booking selesai: {stats.completedBookings} • Stok sold:{' '}
                  {stats.soldWheelsCount}
                </p>
              </>
            )}
          </div>
        </section>

        {/* Tabs Navigation (Scrollable pills on mobile) */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          {[
            { id: 'bookings' as AdminTab, label: 'Antrean Booking', icon: ClipboardList },
            { id: 'wheels' as AdminTab, label: 'Kelola Stok Velg', icon: Package },
            { id: 'fitments' as AdminTab, label: 'Data Mobil (Fitment)', icon: Car },
            { id: 'gallery' as AdminTab, label: 'Galeri Mobil', icon: ImagePlus },
            { id: 'tradein' as AdminTab, label: 'Tukar Tambah', icon: Calculator },
            { id: 'settings' as AdminTab, label: 'Pengaturan Toko', icon: Settings },
          ].map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`shrink-0 inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl text-sm font-bold border transition-all ${
                  active
                    ? 'bg-hsr-dark border-hsr-dark text-white shadow-sm'
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            );
          })}
        </div>

        {/* Loading Skeleton while initial Supabase fetch runs */}
        {loadingData ? (
          <div className="rounded-2xl bg-white border border-gray-200 p-8 shadow-card space-y-4">
            <div className="flex items-center gap-2.5 text-sm font-bold text-gray-700">
              <Loader2 className="h-5 w-5 text-hsr-red animate-spin" />
              Memuat data dari Supabase...
            </div>
            <div className="space-y-3">
              {[1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="h-16 w-full rounded-xl bg-gray-100 animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* ======================================================
                TAB 1: BOOKINGS
            ====================================================== */}
            {activeTab === 'bookings' && (
              <section className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg sm:text-xl font-extrabold text-hsr-dark">
                    Daftar Antrean Booking ({bookings.length})
                  </h2>
                </div>

                {bookings.length === 0 ? (
                  <div className="rounded-2xl bg-white border border-dashed border-gray-300 p-10 text-center space-y-1">
                    <ClipboardList className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-base font-bold text-gray-800">
                      Belum ada data booking masuk
                    </p>
                    <p className="text-sm text-gray-500">
                      Booking baru dari form pelanggan di halaman utama akan otomatis
                      tampil di sini.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Mobile Card List */}
                    <div className="md:hidden space-y-3">
                      {bookings.map((b) => {
                        const waHref = buildWhatsAppUrl(
                          b.phone,
                          buildAdminFollowUpWaMessage(b, store)
                        );
                        const isUpdating = updatingBookingId === b.id;
                        return (
                          <div
                            key={b.id}
                            className="rounded-2xl bg-white border border-gray-200 p-4 shadow-card space-y-3"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <span className="text-xs font-extrabold text-hsr-red">
                                  {b.booking_code}
                                </span>
                                <h3 className="text-base font-extrabold text-hsr-dark truncate">
                                  {b.customer_name}
                                </h3>
                                <p className="text-xs text-gray-500">{b.phone}</p>
                              </div>
                              <span
                                className={`shrink-0 inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                                  STATUS_BADGE_MAP[b.status]
                                }`}
                              >
                                {b.status}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-xs bg-hsr-surface rounded-xl p-3">
                              <div>
                                <p className="text-gray-500">Mobil</p>
                                <p className="font-bold text-gray-900">
                                  {b.car_model}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-500">Velg</p>
                                <p className="font-bold text-gray-900">
                                  {b.wheel_name}
                                </p>
                              </div>
                              <div className="col-span-2 flex items-center gap-1.5 text-gray-700 pt-1 border-t border-gray-200">
                                <CalendarDays className="h-3.5 w-3.5 text-hsr-red" />
                                <span>
                                  {formatShortDate(b.visit_date)} • {b.visit_time} WIB
                                </span>
                              </div>
                            </div>

                            {b.trade_in_estimate && (
                              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                                {b.trade_in_estimate}
                              </p>
                            )}

                            <div className="flex flex-col gap-2 pt-1">
                              <select
                                aria-label={`Ubah status ${b.booking_code}`}
                                value={b.status}
                                disabled={isUpdating}
                                onChange={(e) =>
                                  handleStatusChange(
                                    b.id,
                                    e.target.value as BookingStatus
                                  )
                                }
                                className="hsr-select text-sm disabled:opacity-60"
                              >
                                {BOOKING_STATUS_OPTIONS.map((opt) => (
                                  <option key={opt} value={opt}>
                                    Status: {opt}
                                  </option>
                                ))}
                              </select>
                              <div className="grid grid-cols-2 gap-2">
                                <a
                                  href={waHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                                >
                                  <MessageCircle className="h-4 w-4" />
                                  Chat WA
                                </a>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDeleteTarget({ type: 'booking', item: b })
                                  }
                                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-bold hover:bg-red-100"
                                >
                                  <Trash2 className="h-4 w-4" />
                                  Hapus
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden md:block rounded-2xl bg-white border border-gray-200 shadow-card overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-hsr-surface border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                            <th className="py-3.5 px-4 font-bold">Kode</th>
                            <th className="py-3.5 px-4 font-bold">Pelanggan</th>
                            <th className="py-3.5 px-4 font-bold">Mobil & Velg</th>
                            <th className="py-3.5 px-4 font-bold">Jadwal</th>
                            <th className="py-3.5 px-4 font-bold">Status</th>
                            <th className="py-3.5 px-4 font-bold text-right">
                              Aksi
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                          {bookings.map((b) => {
                            const waHref = buildWhatsAppUrl(
                              b.phone,
                              buildAdminFollowUpWaMessage(b, store)
                            );
                            const isUpdating = updatingBookingId === b.id;
                            return (
                              <tr key={b.id} className="hover:bg-gray-50/70">
                                <td className="py-3.5 px-4 font-extrabold text-hsr-red whitespace-nowrap">
                                  {b.booking_code}
                                </td>
                                <td className="py-3.5 px-4">
                                  <p className="font-bold text-hsr-dark">
                                    {b.customer_name}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {b.phone}
                                  </p>
                                </td>
                                <td className="py-3.5 px-4">
                                  <p className="font-bold text-gray-900">
                                    {b.car_model}
                                  </p>
                                  <p className="text-xs text-gray-600">
                                    {b.wheel_name}
                                  </p>
                                  {b.trade_in_estimate && (
                                    <p className="text-[11px] text-amber-700 mt-0.5 max-w-xs truncate">
                                      {b.trade_in_estimate}
                                    </p>
                                  )}
                                </td>
                                <td className="py-3.5 px-4 whitespace-nowrap text-xs">
                                  <p className="font-bold text-gray-900">
                                    {formatShortDate(b.visit_date)}
                                  </p>
                                  <p className="text-gray-500">
                                    {b.visit_time} WIB
                                  </p>
                                </td>
                                <td className="py-3.5 px-4">
                                  <div className="inline-flex items-center gap-1.5">
                                    <select
                                      aria-label={`Status ${b.booking_code}`}
                                      value={b.status}
                                      disabled={isUpdating}
                                      onChange={(e) =>
                                        handleStatusChange(
                                          b.id,
                                          e.target.value as BookingStatus
                                        )
                                      }
                                      className={`h-9 rounded-lg border px-2.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-hsr-red/20 disabled:opacity-60 ${
                                        STATUS_BADGE_MAP[b.status]
                                      }`}
                                    >
                                      {BOOKING_STATUS_OPTIONS.map((opt) => (
                                        <option key={opt} value={opt}>
                                          {opt}
                                        </option>
                                      ))}
                                    </select>
                                    {isUpdating && (
                                      <Loader2 className="h-3.5 w-3.5 animate-spin text-gray-500" />
                                    )}
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center gap-1.5">
                                    <a
                                      href={waHref}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 h-9 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                                    >
                                      <MessageCircle className="h-3.5 w-3.5" />
                                      WA
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setDeleteTarget({
                                          type: 'booking',
                                          item: b,
                                        })
                                      }
                                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                                      aria-label={`Hapus booking ${b.booking_code}`}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </section>
            )}

            {/* ======================================================
                TAB 2: WHEELS INVENTORY
            ====================================================== */}
            {activeTab === 'wheels' && (
              <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-lg sm:text-xl font-extrabold text-hsr-dark">
                    Stok Velg Lokal ({wheels.length} model)
                  </h2>
                  <button
                    type="button"
                    onClick={openAddWheelModal}
                    className="hsr-btn-primary w-full sm:w-auto"
                  >
                    <Plus className="h-4 w-4" />
                    Tambah Velg Baru
                  </button>
                </div>

                {wheels.length === 0 ? (
                  <div className="rounded-2xl bg-white border border-dashed border-gray-300 p-10 text-center space-y-2">
                    <Package className="h-8 w-8 text-gray-400 mx-auto" />
                    <p className="text-base font-bold text-gray-800">
                      Belum ada data stok velg
                    </p>
                    <p className="text-sm text-gray-500">
                      Klik &ldquo;Tambah Velg Baru&rdquo; untuk memasukkan stok velg
                      ke Supabase.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Mobile Card List */}
                    <div className="md:hidden space-y-3">
                      {wheels.map((w) => {
                        const isReady = w.status === 'ready';
                        const isToggling = togglingWheelId === w.id;
                        return (
                          <div
                            key={w.id}
                            className="rounded-2xl bg-white border border-gray-200 p-4 shadow-card space-y-3"
                          >
                            <div className="flex items-center gap-3">
                              <div className="h-16 w-16 rounded-xl bg-hsr-surface border border-gray-100 shrink-0 overflow-hidden">
                                <WheelIllustration
                                  name={w.name}
                                  color={w.color}
                                  ring={w.ring}
                                  imageUrl={w.image_url}
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <h3 className="text-base font-extrabold text-hsr-dark truncate">
                                  {w.name}
                                </h3>
                                <p className="text-xs text-gray-500">
                                  R{w.ring} × {w.width}JJ • {w.pcd} • {w.offset_et}
                                </p>
                                <p className="text-xs font-semibold text-gray-700 mt-0.5">
                                  {w.color}
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-xs bg-hsr-surface rounded-xl p-3">
                              <div>
                                <span className="text-gray-500">Velg Only</span>
                                <p className="font-bold text-hsr-dark">
                                  {formatRupiah(w.price_set)}
                                </p>
                              </div>
                              <div>
                                <span className="text-gray-500">Paket + Ban</span>
                                <p className="font-bold text-hsr-red">
                                  {formatRupiah(w.price_bundle)}
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2">
                              <button
                                type="button"
                                disabled={isToggling}
                                onClick={() => handleToggleWheelStatus(w)}
                                className={`min-h-[44px] rounded-xl text-xs font-bold border transition disabled:opacity-60 ${
                                  isReady
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                    : 'bg-gray-100 border-gray-300 text-gray-700'
                                }`}
                              >
                                {isToggling
                                  ? '...'
                                  : isReady
                                  ? 'Ready'
                                  : 'Terjual'}
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditWheelModal(w)}
                                className="inline-flex items-center justify-center gap-1 min-h-[44px] rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-800 hover:bg-gray-50"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDeleteTarget({ type: 'wheel', item: w })
                                }
                                className="inline-flex items-center justify-center gap-1 min-h-[44px] rounded-xl border border-red-200 bg-red-50 text-xs font-bold text-red-700 hover:bg-red-100"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Hapus
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden md:block rounded-2xl bg-white border border-gray-200 shadow-card overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-hsr-surface border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                            <th className="py-3.5 px-4 font-bold">Model Velg</th>
                            <th className="py-3.5 px-4 font-bold">Spesifikasi</th>
                            <th className="py-3.5 px-4 font-bold">Velg Only</th>
                            <th className="py-3.5 px-4 font-bold">Paket + Ban</th>
                            <th className="py-3.5 px-4 font-bold">Status</th>
                            <th className="py-3.5 px-4 font-bold text-right">
                              Aksi
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                          {wheels.map((w) => {
                            const isReady = w.status === 'ready';
                            const isToggling = togglingWheelId === w.id;
                            return (
                              <tr key={w.id} className="hover:bg-gray-50/70">
                                <td className="py-3 px-4">
                                  <div className="flex items-center gap-3">
                                    <div className="h-12 w-12 rounded-lg bg-hsr-surface border border-gray-100 shrink-0 overflow-hidden">
                                      <WheelIllustration
                                        name={w.name}
                                        color={w.color}
                                        ring={w.ring}
                                        imageUrl={w.image_url}
                                      />
                                    </div>
                                    <div>
                                      <p className="font-bold text-hsr-dark">
                                        {w.name}
                                      </p>
                                      <p className="text-xs text-gray-500">
                                        {w.color}
                                      </p>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3 px-4 text-xs text-gray-700">
                                  <p className="font-bold">
                                    R{w.ring} × {w.width}JJ • {w.offset_et}
                                  </p>
                                  <p className="text-gray-500">PCD {w.pcd}</p>
                                </td>
                                <td className="py-3 px-4 font-bold text-gray-900 whitespace-nowrap">
                                  {formatRupiah(w.price_set)}
                                </td>
                                <td className="py-3 px-4 font-bold text-hsr-red whitespace-nowrap">
                                  {formatRupiah(w.price_bundle)}
                                </td>
                                <td className="py-3 px-4">
                                  <button
                                    type="button"
                                    disabled={isToggling}
                                    onClick={() => handleToggleWheelStatus(w)}
                                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition disabled:opacity-60 ${
                                      isReady
                                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                                        : 'bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200'
                                    }`}
                                  >
                                    {isToggling
                                      ? 'Menyimpan...'
                                      : isReady
                                      ? 'Ready Stock'
                                      : 'Terjual / Inden'}
                                  </button>
                                </td>
                                <td className="py-3 px-4 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => openEditWheelModal(w)}
                                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-100"
                                      aria-label={`Edit ${w.name}`}
                                    >
                                      <Pencil className="h-4 w-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setDeleteTarget({
                                          type: 'wheel',
                                          item: w,
                                        })
                                      }
                                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                                      aria-label={`Hapus ${w.name}`}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </section>
            )}

            {/* ======================================================
                TAB 3: CAR FITMENTS
            ====================================================== */}
            {activeTab === 'fitments' && (
              <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg sm:text-xl font-extrabold text-hsr-dark">
                      Data Mobil (Fitment) ({fitments.length} mobil)
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                      Perubahan otomatis tersinkron ke dropdown Smart Fitment
                      Finder di halaman pelanggan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openAddFitmentModal}
                    className="hsr-btn-primary w-full sm:w-auto shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                    Tambah Mobil Baru
                  </button>
                </div>

                {fitments.length === 0 ? (
                  <div className="rounded-2xl bg-white border border-dashed border-gray-300 p-10 text-center space-y-2">
                    <Car className="h-8 w-8 text-gray-400 mx-auto" />
                    <p className="text-base font-bold text-gray-800">
                      Belum ada data mobil fitment
                    </p>
                    <p className="text-sm text-gray-500">
                      Klik &ldquo;Tambah Mobil Baru&rdquo; untuk mengisi data
                      Smart Fitment Finder.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Mobile Card List */}
                    <div className="md:hidden space-y-3">
                      {fitments.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-2xl bg-white border border-gray-200 p-4 shadow-card space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-base font-extrabold text-hsr-dark">
                                {item.brand} {item.model}
                              </h3>
                              <span className="inline-flex mt-1 rounded-md bg-hsr-dark text-white px-2 py-0.5 text-[11px] font-bold">
                                PCD {item.pcd}
                              </span>
                            </div>
                            <span className="shrink-0 rounded-lg bg-red-50 border border-red-200 px-2.5 py-1 text-xs font-bold text-hsr-red">
                              {item.recommended_rings
                                .map((r) => `R${r}`)
                                .join(', ')}
                            </span>
                          </div>

                          <div className="rounded-xl bg-hsr-surface p-3 space-y-1.5 text-xs">
                            <div>
                              <span className="text-gray-500">
                                Ukuran Ban Aman:
                              </span>
                              <p className="font-bold text-gray-900">
                                {item.recommended_tire || '-'}
                              </p>
                            </div>
                            {item.notes && (
                              <div>
                                <span className="text-gray-500">Catatan:</span>
                                <p className="text-gray-700 leading-relaxed">
                                  {item.notes}
                                </p>
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => openEditFitmentModal(item)}
                              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-800 hover:bg-gray-50"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteTarget({ type: 'fitment', item })
                              }
                              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl border border-red-200 bg-red-50 text-xs font-bold text-red-700 hover:bg-red-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Hapus
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden md:block rounded-2xl bg-white border border-gray-200 shadow-card overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-hsr-surface border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                            <th className="py-3.5 px-4 font-bold">Merek & Tipe</th>
                            <th className="py-3.5 px-4 font-bold">PCD</th>
                            <th className="py-3.5 px-4 font-bold">
                              Rekomendasi Ring
                            </th>
                            <th className="py-3.5 px-4 font-bold">
                              Ukuran Ban Aman
                            </th>
                            <th className="py-3.5 px-4 font-bold">Catatan</th>
                            <th className="py-3.5 px-4 font-bold text-right">
                              Aksi
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                          {fitments.map((item) => (
                            <tr key={item.id} className="hover:bg-gray-50/70">
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <p className="font-bold text-hsr-dark">
                                  {item.brand} {item.model}
                                </p>
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span className="inline-flex rounded-md bg-gray-100 border border-gray-200 px-2 py-0.5 text-xs font-bold text-gray-900">
                                  {item.pcd}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap text-xs font-bold text-hsr-red">
                                {item.recommended_rings
                                  .map((r) => `R${r}`)
                                  .join(', ')}
                              </td>
                              <td className="py-3.5 px-4 text-xs text-gray-800 max-w-[200px]">
                                {item.recommended_tire || '-'}
                              </td>
                              <td className="py-3.5 px-4 text-xs text-gray-600 max-w-[260px]">
                                <p className="line-clamp-2">{item.notes || '-'}</p>
                              </td>
                              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => openEditFitmentModal(item)}
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-100"
                                    aria-label={`Edit ${item.brand} ${item.model}`}
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setDeleteTarget({ type: 'fitment', item })
                                    }
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                                    aria-label={`Hapus ${item.brand} ${item.model}`}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </section>
            )}

            {/* ======================================================
                TAB 4: GALLERY
            ====================================================== */}
            {activeTab === 'gallery' && (
              <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-lg sm:text-xl font-extrabold text-hsr-dark">
                    Galeri Mobil Pelanggan ({gallery.length} foto)
                  </h2>
                  <button
                    type="button"
                    onClick={openAddGalleryModal}
                    className="hsr-btn-primary w-full sm:w-auto"
                  >
                    <Plus className="h-4 w-4" />
                    Tambah Foto Galeri
                  </button>
                </div>

                {gallery.length === 0 ? (
                  <div className="rounded-2xl bg-white border border-dashed border-gray-300 p-10 text-center space-y-2">
                    <ImagePlus className="h-8 w-8 text-gray-400 mx-auto" />
                    <p className="text-base font-bold text-gray-800">
                      Belum ada foto galeri mobil pelanggan
                    </p>
                    <p className="text-sm text-gray-500">
                      Klik &ldquo;Tambah Foto Galeri&rdquo; untuk mengunggah foto
                      pemasangan nyata.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {gallery.map((item) => (
                      <article
                        key={item.id}
                        className="rounded-2xl bg-white border border-gray-200 overflow-hidden shadow-card flex flex-col"
                      >
                        <div className="aspect-[4/3] bg-gray-900 overflow-hidden relative">
                          {item.image_url ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={item.image_url}
                              alt={item.car_model}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-gray-400 text-xs">
                              Tanpa Foto
                            </div>
                          )}
                        </div>
                        <div className="p-4 flex-1 flex flex-col gap-2">
                          <div>
                            <h3 className="text-sm font-extrabold text-hsr-dark">
                              {item.car_model} — {item.wheel_name}
                            </h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {item.specs_label}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({ type: 'gallery', item })
                            }
                            className="mt-auto inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-bold hover:bg-red-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Hapus Foto
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* ======================================================
                TAB 5: TRADE-IN SETTINGS
            ====================================================== */}
            {activeTab === 'tradein' && (
              <section className="max-w-4xl space-y-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-hsr-dark">
                    Pengaturan Kalkulator Tukar Tambah
                  </h2>
                  <p className="text-sm text-gray-600 mt-0.5">
                    Atur patokan harga dasar, tambahan per ring, pengali kondisi
                    velg, bonus ban, dan rentang estimasi min–max secara dinamis
                    di Supabase.
                  </p>
                </div>

                {!hasTradeInRow && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-900">
                    Data <strong>trade_in_settings</strong> belum ada di database
                    Supabase. Silakan isi angka di bawah lalu klik{' '}
                    <strong>Simpan Perubahan</strong>.
                  </div>
                )}

                <div className="rounded-2xl bg-hsr-dark text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider font-bold text-hsr-red">
                      Simulasi Real-Time
                    </p>
                    <p className="text-xs sm:text-sm text-gray-300 mt-0.5">
                      OEM Alloy • R16 • Mulus (
                      {tradeInDraft.wheel_condition_multipliers.mulus}%) • Ban
                      Sedang
                    </p>
                  </div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-white shrink-0">
                    {formatRupiah(tradeInPreview.min)}{' '}
                    <span className="text-hsr-red">–</span>{' '}
                    {formatRupiah(tradeInPreview.max)}
                  </p>
                </div>

                <form
                  onSubmit={handleSaveTradeIn}
                  className="rounded-2xl bg-white border border-gray-200 p-5 sm:p-6 shadow-card space-y-6"
                >
                  <div className="space-y-3">
                    <h3 className="text-sm font-extrabold uppercase tracking-wider text-hsr-dark">
                      1. Harga Dasar per Jenis Velg (Rp)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label
                          htmlFor="ti-steel"
                          className="block text-xs font-bold text-gray-700 mb-1.5"
                        >
                          OEM Kaleng
                        </label>
                        <input
                          id="ti-steel"
                          type="number"
                          min={0}
                          step={50000}
                          required
                          value={tradeInDraft.base_prices.oem_steel}
                          onChange={(e) =>
                            setTradeInDraft((prev) => ({
                              ...prev,
                              base_prices: {
                                ...prev.base_prices,
                                oem_steel: Number(e.target.value),
                              },
                            }))
                          }
                          className="hsr-input"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="ti-alloy"
                          className="block text-xs font-bold text-gray-700 mb-1.5"
                        >
                          OEM Alloy (Racing Bawaan)
                        </label>
                        <input
                          id="ti-alloy"
                          type="number"
                          min={0}
                          step={50000}
                          required
                          value={tradeInDraft.base_prices.oem_alloy}
                          onChange={(e) =>
                            setTradeInDraft((prev) => ({
                              ...prev,
                              base_prices: {
                                ...prev.base_prices,
                                oem_alloy: Number(e.target.value),
                              },
                            }))
                          }
                          className="hsr-input"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="ti-after"
                          className="block text-xs font-bold text-gray-700 mb-1.5"
                        >
                          Aftermarket / Variasi
                        </label>
                        <input
                          id="ti-after"
                          type="number"
                          min={0}
                          step={50000}
                          required
                          value={tradeInDraft.base_prices.aftermarket}
                          onChange={(e) =>
                            setTradeInDraft((prev) => ({
                              ...prev,
                              base_prices: {
                                ...prev.base_prices,
                                aftermarket: Number(e.target.value),
                              },
                            }))
                          }
                          className="hsr-input"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-gray-100">
                    <h3 className="text-sm font-extrabold uppercase tracking-wider text-hsr-dark">
                      2. Tambahan Nilai per Ukuran Ring (Rp)
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                      {RING_KEYS.map((key) => (
                        <div key={key}>
                          <label
                            htmlFor={`ti-ring-${key}`}
                            className="block text-xs font-bold text-gray-700 mb-1.5"
                          >
                            {key}
                          </label>
                          <input
                            id={`ti-ring-${key}`}
                            type="number"
                            min={0}
                            step={50000}
                            required
                            value={tradeInDraft.ring_bonuses[key]}
                            onChange={(e) =>
                              setTradeInDraft((prev) => ({
                                ...prev,
                                ring_bonuses: {
                                  ...prev.ring_bonuses,
                                  [key]: Number(e.target.value),
                                },
                              }))
                            }
                            className="hsr-input px-2.5 text-sm"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-gray-100">
                    <h3 className="text-sm font-extrabold uppercase tracking-wider text-hsr-dark">
                      3. Pengali Kondisi Velg (%)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label
                          htmlFor="ti-mulus"
                          className="block text-xs font-bold text-gray-700 mb-1.5"
                        >
                          Mulus (%)
                        </label>
                        <input
                          id="ti-mulus"
                          type="number"
                          min={1}
                          max={150}
                          required
                          value={tradeInDraft.wheel_condition_multipliers.mulus}
                          onChange={(e) =>
                            setTradeInDraft((prev) => ({
                              ...prev,
                              wheel_condition_multipliers: {
                                ...prev.wheel_condition_multipliers,
                                mulus: Number(e.target.value),
                              },
                            }))
                          }
                          className="hsr-input"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="ti-lecet"
                          className="block text-xs font-bold text-gray-700 mb-1.5"
                        >
                          Lecet / Baret Halus (%)
                        </label>
                        <input
                          id="ti-lecet"
                          type="number"
                          min={1}
                          max={150}
                          required
                          value={tradeInDraft.wheel_condition_multipliers.lecet}
                          onChange={(e) =>
                            setTradeInDraft((prev) => ({
                              ...prev,
                              wheel_condition_multipliers: {
                                ...prev.wheel_condition_multipliers,
                                lecet: Number(e.target.value),
                              },
                            }))
                          }
                          className="hsr-input"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="ti-peang"
                          className="block text-xs font-bold text-gray-700 mb-1.5"
                        >
                          Peang / Retak / Repaint (%)
                        </label>
                        <input
                          id="ti-peang"
                          type="number"
                          min={1}
                          max={150}
                          required
                          value={tradeInDraft.wheel_condition_multipliers.peang}
                          onChange={(e) =>
                            setTradeInDraft((prev) => ({
                              ...prev,
                              wheel_condition_multipliers: {
                                ...prev.wheel_condition_multipliers,
                                peang: Number(e.target.value),
                              },
                            }))
                          }
                          className="hsr-input"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-gray-100">
                    <div className="lg:col-span-9 space-y-3">
                      <h3 className="text-sm font-extrabold uppercase tracking-wider text-hsr-dark">
                        4. Tambahan Nilai Kondisi Ban (Rp)
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label
                            htmlFor="ti-tipis"
                            className="block text-xs font-bold text-gray-700 mb-1.5"
                          >
                            Ban Tipis (&lt;40%)
                          </label>
                          <input
                            id="ti-tipis"
                            type="number"
                            min={0}
                            step={50000}
                            required
                            value={tradeInDraft.tire_condition_bonuses.tipis}
                            onChange={(e) =>
                              setTradeInDraft((prev) => ({
                                ...prev,
                                tire_condition_bonuses: {
                                  ...prev.tire_condition_bonuses,
                                  tipis: Number(e.target.value),
                                },
                              }))
                            }
                            className="hsr-input"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="ti-sedang"
                            className="block text-xs font-bold text-gray-700 mb-1.5"
                          >
                            Ban Sedang (40–65%)
                          </label>
                          <input
                            id="ti-sedang"
                            type="number"
                            min={0}
                            step={50000}
                            required
                            value={tradeInDraft.tire_condition_bonuses.sedang}
                            onChange={(e) =>
                              setTradeInDraft((prev) => ({
                                ...prev,
                                tire_condition_bonuses: {
                                  ...prev.tire_condition_bonuses,
                                  sedang: Number(e.target.value),
                                },
                              }))
                            }
                            className="hsr-input"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="ti-tebal"
                            className="block text-xs font-bold text-gray-700 mb-1.5"
                          >
                            Ban Tebal (70–90%)
                          </label>
                          <input
                            id="ti-tebal"
                            type="number"
                            min={0}
                            step={50000}
                            required
                            value={tradeInDraft.tire_condition_bonuses.tebal}
                            onChange={(e) =>
                              setTradeInDraft((prev) => ({
                                ...prev,
                                tire_condition_bonuses: {
                                  ...prev.tire_condition_bonuses,
                                  tebal: Number(e.target.value),
                                },
                              }))
                            }
                            className="hsr-input"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-3 space-y-3">
                      <h3 className="text-sm font-extrabold uppercase tracking-wider text-hsr-dark">
                        5. Rentang Min–Max
                      </h3>
                      <div>
                        <label
                          htmlFor="ti-spread"
                          className="block text-xs font-bold text-gray-700 mb-1.5"
                        >
                          Selisih Bawah/Atas (%)
                        </label>
                        <input
                          id="ti-spread"
                          type="number"
                          min={0}
                          max={50}
                          step={1}
                          required
                          value={tradeInDraft.range_spread}
                          onChange={(e) =>
                            setTradeInDraft((prev) => ({
                              ...prev,
                              range_spread: Number(e.target.value),
                            }))
                          }
                          className="hsr-input"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-gray-100">
                    <p className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Disimpan langsung ke tabel trade_in_settings Supabase
                    </p>
                    <button
                      type="submit"
                      disabled={savingTradeIn}
                      className="hsr-btn-primary w-full sm:w-auto disabled:opacity-70"
                    >
                      <Save className="h-4 w-4" />
                      {savingTradeIn ? 'Menyimpan...' : 'Simpan Perubahan'}
                    </button>
                  </div>
                </form>
              </section>
            )}

            {/* ======================================================
                TAB 6: STORE SETTINGS
            ====================================================== */}
            {activeTab === 'settings' && (
              <section className="max-w-3xl space-y-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-hsr-dark">
                    Pengaturan Toko (Store Settings)
                  </h2>
                  <p className="text-sm text-gray-600 mt-0.5">
                    Semua perubahan di sini langsung tersimpan ke Supabase dan
                    tampil di navbar, hero, link WhatsApp, dan footer halaman
                    pelanggan.
                  </p>
                </div>

                {!hasStoreRow && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-900">
                    Data <strong>store_settings</strong> belum ada di database
                    Supabase. Silakan lengkapi profil toko lalu klik{' '}
                    <strong>Simpan Perubahan</strong>.
                  </div>
                )}

                <form
                  onSubmit={handleSaveSettings}
                  className="rounded-2xl bg-white border border-gray-200 p-5 sm:p-6 shadow-card space-y-5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="s-name"
                        className="block text-sm font-bold mb-1.5"
                      >
                        Nama Toko
                      </label>
                      <input
                        id="s-name"
                        type="text"
                        required
                        value={settingsDraft.store_name}
                        onChange={(e) =>
                          setSettingsDraft((prev) => ({
                            ...prev,
                            store_name: e.target.value,
                          }))
                        }
                        placeholder="HSR Team Works Bekasi"
                        className="hsr-input"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="s-tagline"
                        className="block text-sm font-bold mb-1.5"
                      >
                        Tagline Hero
                      </label>
                      <input
                        id="s-tagline"
                        type="text"
                        required
                        value={settingsDraft.tagline}
                        onChange={(e) =>
                          setSettingsDraft((prev) => ({
                            ...prev,
                            tagline: e.target.value,
                          }))
                        }
                        placeholder="Upgrade Tampilan Mobil Jadi Lebih Ganteng"
                        className="hsr-input"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="s-wa"
                        className="block text-sm font-bold mb-1.5"
                      >
                        Nomor WhatsApp (Format 628...)
                      </label>
                      <input
                        id="s-wa"
                        type="text"
                        required
                        value={settingsDraft.whatsapp_number}
                        onChange={(e) =>
                          setSettingsDraft((prev) => ({
                            ...prev,
                            whatsapp_number: e.target.value,
                          }))
                        }
                        placeholder="6281119949129"
                        className="hsr-input"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="s-phone"
                        className="block text-sm font-bold mb-1.5"
                      >
                        Nomor Telepon Tampil
                      </label>
                      <input
                        id="s-phone"
                        type="text"
                        required
                        value={settingsDraft.display_phone}
                        onChange={(e) =>
                          setSettingsDraft((prev) => ({
                            ...prev,
                            display_phone: e.target.value,
                          }))
                        }
                        placeholder="0811-1994-9129"
                        className="hsr-input"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="s-address"
                        className="block text-sm font-bold mb-1.5"
                      >
                        Alamat Lengkap
                      </label>
                      <textarea
                        id="s-address"
                        rows={3}
                        required
                        value={settingsDraft.address}
                        onChange={(e) =>
                          setSettingsDraft((prev) => ({
                            ...prev,
                            address: e.target.value,
                          }))
                        }
                        className="hsr-textarea"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="s-weekday"
                        className="block text-sm font-bold mb-1.5"
                      >
                        Jam Operasional Hari Kerja
                      </label>
                      <input
                        id="s-weekday"
                        type="text"
                        required
                        value={settingsDraft.opening_hours_weekday}
                        onChange={(e) =>
                          setSettingsDraft((prev) => ({
                            ...prev,
                            opening_hours_weekday: e.target.value,
                          }))
                        }
                        placeholder="Senin – Sabtu: 09.00 – 18.00 WIB"
                        className="hsr-input"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="s-weekend"
                        className="block text-sm font-bold mb-1.5"
                      >
                        Jam Operasional Akhir Pekan
                      </label>
                      <input
                        id="s-weekend"
                        type="text"
                        required
                        value={settingsDraft.opening_hours_weekend}
                        onChange={(e) =>
                          setSettingsDraft((prev) => ({
                            ...prev,
                            opening_hours_weekend: e.target.value,
                          }))
                        }
                        placeholder="Minggu: 10.00 – 17.00 WIB"
                        className="hsr-input"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="s-maps"
                        className="block text-sm font-bold mb-1.5"
                      >
                        Link Google Maps
                      </label>
                      <input
                        id="s-maps"
                        type="url"
                        required
                        value={settingsDraft.maps_url}
                        onChange={(e) =>
                          setSettingsDraft((prev) => ({
                            ...prev,
                            maps_url: e.target.value,
                          }))
                        }
                        placeholder="https://maps.google.com/..."
                        className="hsr-input"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="s-ig"
                        className="block text-sm font-bold mb-1.5"
                      >
                        Username Instagram
                      </label>
                      <input
                        id="s-ig"
                        type="text"
                        required
                        value={settingsDraft.instagram_handle}
                        onChange={(e) =>
                          setSettingsDraft((prev) => ({
                            ...prev,
                            instagram_handle: e.target.value,
                          }))
                        }
                        placeholder="@hsrteamworksbekasi"
                        className="hsr-input"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-gray-100">
                    <p className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Tersinkron langsung dengan tabel store_settings Supabase
                    </p>
                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="hsr-btn-primary w-full sm:w-auto disabled:opacity-70"
                    >
                      <Save className="h-4 w-4" />
                      {savingSettings ? 'Menyimpan...' : 'Simpan Perubahan'}
                    </button>
                  </div>
                </form>
              </section>
            )}
          </>
        )}
      </main>

      {/* Confirm Delete Modal */}
      {deleteTarget && deleteCopy && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-gray-950/60 backdrop-blur-[2px]"
            onClick={() => !deleting && setDeleteTarget(null)}
          />
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="h-11 w-11 rounded-xl bg-red-50 text-hsr-red flex items-center justify-center shrink-0">
                <Trash2 className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-hsr-dark">
                  {deleteCopy.title}
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  {deleteCopy.description}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="hsr-btn-outline"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="hsr-btn-primary disabled:opacity-70"
              >
                {deleting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menghapus...
                  </>
                ) : (
                  'Ya, Hapus'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Wheel Add/Edit Modal */}
      {wheelModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-gray-950/60"
            onClick={closeWheelModal}
          />
          <div className="relative w-full sm:max-w-lg max-h-[92vh] bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-gray-200 bg-hsr-surface">
              <h3 className="text-lg font-extrabold text-hsr-dark">
                {editingWheelId ? 'Edit Data Velg' : 'Tambah Velg Baru'}
              </h3>
              <button
                type="button"
                onClick={closeWheelModal}
                disabled={savingWheel}
                className="h-10 w-10 inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white disabled:opacity-50"
                aria-label="Tutup modal velg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveWheel}
              className="flex-1 min-h-0 overflow-y-auto px-5 pt-6 pb-6 space-y-4"
            >
              <div>
                <label className="block text-sm font-bold text-hsr-dark mb-1.5">
                  Nama Model Velg *
                </label>
                <input
                  type="text"
                  required
                  value={wheelForm.name}
                  onChange={(e) =>
                    setWheelForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Contoh: HSR Myth01"
                  className="hsr-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold mb-1">Ring</label>
                  <select
                    value={wheelForm.ring}
                    onChange={(e) =>
                      setWheelForm((p) => ({
                        ...p,
                        ring: Number(e.target.value),
                      }))
                    }
                    className="hsr-select"
                  >
                    {[14, 15, 16, 17, 18, 19, 20].map((r) => (
                      <option key={r} value={r}>
                        R{r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1">
                    Lebar (JJ)
                  </label>
                  <input
                    type="text"
                    required
                    value={wheelForm.width}
                    onChange={(e) =>
                      setWheelForm((p) => ({ ...p, width: e.target.value }))
                    }
                    placeholder="7.5"
                    className="hsr-input"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold mb-1">PCD</label>
                  <input
                    type="text"
                    required
                    value={wheelForm.pcd}
                    onChange={(e) =>
                      setWheelForm((p) => ({ ...p, pcd: e.target.value }))
                    }
                    placeholder="5x114.3"
                    className="hsr-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1">
                    Offset (ET)
                  </label>
                  <input
                    type="text"
                    required
                    value={wheelForm.offset_et}
                    onChange={(e) =>
                      setWheelForm((p) => ({ ...p, offset_et: e.target.value }))
                    }
                    placeholder="ET40"
                    className="hsr-input"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold mb-1">
                    Warna / Finish
                  </label>
                  <input
                    type="text"
                    required
                    value={wheelForm.color}
                    onChange={(e) =>
                      setWheelForm((p) => ({ ...p, color: e.target.value }))
                    }
                    placeholder="Matte Bronze"
                    className="hsr-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1">Status</label>
                  <select
                    value={wheelForm.status}
                    onChange={(e) =>
                      setWheelForm((p) => ({
                        ...p,
                        status: e.target.value as WheelStatus,
                      }))
                    }
                    className="hsr-select"
                  >
                    <option value="ready">Ready Stock</option>
                    <option value="sold">Terjual / Inden</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold mb-1">
                    Harga Velg Only (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={wheelForm.price_set}
                    onChange={(e) =>
                      setWheelForm((p) => ({
                        ...p,
                        price_set: Number(e.target.value),
                      }))
                    }
                    className="hsr-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1">
                    Harga Paket + Ban (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={wheelForm.price_bundle}
                    onChange={(e) =>
                      setWheelForm((p) => ({
                        ...p,
                        price_bundle: Number(e.target.value),
                      }))
                    }
                    className="hsr-input"
                  />
                </div>
              </div>

              <ImageUploadField
                label="Upload Foto Velg (Opsional)"
                helperText="Kosongkan untuk memakai ilustrasi velg otomatis. File diupload langsung ke Supabase Storage bucket images/wheels."
                currentImageUrl={wheelForm.image_url}
                selectedFile={wheelImageFile}
                onFileSelect={setWheelImageFile}
                onRemoveCurrentImage={() =>
                  setWheelForm((p) => ({ ...p, image_url: '' }))
                }
                disabled={savingWheel}
                aspectClass="aspect-[4/3]"
              />

              <button
                type="submit"
                disabled={savingWheel}
                className="hsr-btn-primary w-full disabled:opacity-70"
              >
                {savingWheel
                  ? wheelImageFile
                    ? 'Mengupload...'
                    : 'Menyimpan...'
                  : 'Simpan Data Velg'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Car Fitment Add/Edit Modal */}
      {fitmentModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-gray-950/60"
            onClick={closeFitmentModal}
          />
          <div className="relative w-full sm:max-w-lg max-h-[92vh] bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-gray-200 bg-hsr-surface">
              <h3 className="text-lg font-extrabold text-hsr-dark">
                {editingFitmentId
                  ? 'Edit Data Mobil Fitment'
                  : 'Tambah Mobil Baru'}
              </h3>
              <button
                type="button"
                onClick={closeFitmentModal}
                disabled={savingFitment}
                className="h-10 w-10 inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white disabled:opacity-50"
                aria-label="Tutup modal mobil"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveFitment}
              className="flex-1 min-h-0 overflow-y-auto px-5 pt-6 pb-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold text-hsr-dark mb-1.5">
                    Merek *
                  </label>
                  <input
                    type="text"
                    required
                    value={fitmentForm.brand}
                    onChange={(e) =>
                      setFitmentForm((p) => ({ ...p, brand: e.target.value }))
                    }
                    placeholder="Contoh: Toyota"
                    className="hsr-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-hsr-dark mb-1.5">
                    Tipe Mobil *
                  </label>
                  <input
                    type="text"
                    required
                    value={fitmentForm.model}
                    onChange={(e) =>
                      setFitmentForm((p) => ({ ...p, model: e.target.value }))
                    }
                    placeholder="Contoh: Fortuner"
                    className="hsr-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold text-hsr-dark mb-1.5">
                    PCD *
                  </label>
                  <input
                    type="text"
                    required
                    value={fitmentForm.pcd}
                    onChange={(e) =>
                      setFitmentForm((p) => ({ ...p, pcd: e.target.value }))
                    }
                    placeholder="Contoh: 4x100 atau 5x114.3"
                    className="hsr-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-hsr-dark mb-1.5">
                    Rekomendasi Ring *
                  </label>
                  <input
                    type="text"
                    required
                    value={fitmentForm.recommended_rings_text}
                    onChange={(e) =>
                      setFitmentForm((p) => ({
                        ...p,
                        recommended_rings_text: e.target.value,
                      }))
                    }
                    placeholder="Contoh: R14, R15, R16"
                    className="hsr-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-hsr-dark mb-1.5">
                  Ukuran Ban Aman
                </label>
                <input
                  type="text"
                  value={fitmentForm.recommended_tire}
                  onChange={(e) =>
                    setFitmentForm((p) => ({
                      ...p,
                      recommended_tire: e.target.value,
                    }))
                  }
                  placeholder="Contoh: 195/50 R15 | 195/45 R16"
                  className="hsr-input"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-hsr-dark mb-1.5">
                  Catatan Teknisi
                </label>
                <textarea
                  rows={3}
                  value={fitmentForm.notes}
                  onChange={(e) =>
                    setFitmentForm((p) => ({ ...p, notes: e.target.value }))
                  }
                  placeholder="Contoh: Aman tanpa rub fender untuk harian. Pilih ET 38–42."
                  className="hsr-textarea"
                />
              </div>

              <button
                type="submit"
                disabled={savingFitment}
                className="hsr-btn-primary w-full disabled:opacity-70"
              >
                {savingFitment ? 'Menyimpan...' : 'Simpan Data Mobil'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Gallery Add Modal */}
      {galleryModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-gray-950/60"
            onClick={closeGalleryModal}
          />
          <div className="relative w-full sm:max-w-lg max-h-[92vh] bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-gray-200 bg-hsr-surface">
              <h3 className="text-lg font-extrabold text-hsr-dark">
                Tambah Foto Galeri Pelanggan
              </h3>
              <button
                type="button"
                onClick={closeGalleryModal}
                disabled={savingGallery}
                className="h-10 w-10 inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white disabled:opacity-50"
                aria-label="Tutup modal galeri"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleAddGallery}
              className="flex-1 min-h-0 overflow-y-auto px-5 pt-6 pb-6 space-y-4"
            >
              <div>
                <label className="block text-sm font-bold mb-1">
                  Tipe Mobil *
                </label>
                <input
                  type="text"
                  required
                  value={galleryForm.car_model}
                  onChange={(e) =>
                    setGalleryForm((p) => ({ ...p, car_model: e.target.value }))
                  }
                  placeholder="Contoh: Honda Civic Turbo"
                  className="hsr-input"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">
                  Nama Velg Terpasang *
                </label>
                <input
                  type="text"
                  required
                  value={galleryForm.wheel_name}
                  onChange={(e) =>
                    setGalleryForm((p) => ({
                      ...p,
                      wheel_name: e.target.value,
                    }))
                  }
                  placeholder="Contoh: HSR Kumamoto R18"
                  className="hsr-input"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">
                  Tag Spesifikasi *
                </label>
                <input
                  type="text"
                  required
                  value={galleryForm.specs_label}
                  onChange={(e) =>
                    setGalleryForm((p) => ({
                      ...p,
                      specs_label: e.target.value,
                    }))
                  }
                  placeholder="Contoh: Ban 235/40 | Rata Fender Harian"
                  className="hsr-input"
                />
              </div>

              <ImageUploadField
                label="Upload Foto Mobil Pelanggan (Opsional)"
                helperText="Pilih langsung dari galeri HP atau folder laptop. File tersimpan ke Supabase Storage bucket images/gallery."
                currentImageUrl={galleryForm.image_url}
                selectedFile={galleryImageFile}
                onFileSelect={setGalleryImageFile}
                onRemoveCurrentImage={() =>
                  setGalleryForm((p) => ({ ...p, image_url: '' }))
                }
                disabled={savingGallery}
                aspectClass="aspect-[4/3]"
              />

              <button
                type="submit"
                disabled={savingGallery}
                className="hsr-btn-primary w-full disabled:opacity-70"
              >
                {savingGallery
                  ? galleryImageFile
                    ? 'Mengupload...'
                    : 'Menyimpan...'
                  : 'Tambahkan ke Galeri'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
