'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Menu, ShieldCheck, X } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import type { StoreSettings } from '@/types';

interface NavbarProps {
  store: StoreSettings | null;
  onOpenBooking: () => void;
}

const NAV_LINKS = [
  { href: '#fitment-finder', label: 'Fitment Finder' },
  { href: '#katalog', label: 'Katalog Velg' },
  { href: '#galeri', label: 'Galeri Mobil' },
  { href: '#tukar-tambah', label: 'Tukar Tambah' },
  { href: '#booking', label: 'Booking' },
];

export function Navbar({ store, onOpenBooking }: NavbarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const storeName = store?.store_name || 'HSR';

  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-gray-200/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="min-w-0 flex items-center" aria-label={storeName}>
            <BrandLogo storeName={storeName} />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Navigasi utama"
            className="hidden lg:flex items-center gap-1"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-3 py-2 rounded-lg text-sm font-semibold text-gray-700 hover:text-hsr-red hover:bg-red-50/70 transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
            <div className="mx-2 h-5 w-px bg-gray-200" aria-hidden="true" />
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold text-gray-700 hover:text-hsr-dark hover:bg-gray-100 transition-colors whitespace-nowrap"
            >
              <ShieldCheck className="h-4 w-4 text-hsr-red" />
              Admin Panel
            </Link>
            <button
              type="button"
              onClick={onOpenBooking}
              className="ml-2 h-10 px-4 rounded-xl bg-hsr-red hover:bg-hsr-red-hover text-white text-sm font-semibold transition-colors whitespace-nowrap shadow-sm"
            >
              Booking Fitting
            </button>
          </nav>

          {/* Mobile Hamburger Trigger */}
          <div className="flex items-center gap-2 lg:hidden shrink-0">
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              <ShieldCheck className="h-4 w-4 text-hsr-red" />
              Admin
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 bg-white text-hsr-dark hover:bg-gray-50 active:scale-95 transition"
              aria-label="Buka menu navigasi"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi"
        >
          <div
            className="absolute inset-0 bg-gray-900/55 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute right-0 top-0 bottom-0 w-[85%] max-w-xs bg-white shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-4 h-16 border-b border-gray-200">
              <BrandLogo storeName={storeName} compact />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50"
                aria-label="Tutup menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-4 space-y-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center min-h-[48px] px-4 rounded-xl text-base font-semibold text-gray-800 hover:bg-red-50 hover:text-hsr-red transition-colors"
                >
                  {link.label}
                </a>
              ))}

              <div className="my-3 border-t border-gray-200" />

              <Link
                href="/admin"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-2.5 min-h-[48px] px-4 rounded-xl text-base font-semibold text-gray-800 bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <ShieldCheck className="h-5 w-5 text-hsr-red" />
                Admin Panel
              </Link>
            </nav>

            <div className="p-4 border-t border-gray-200 space-y-3 bg-hsr-surface">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenBooking();
                }}
                className="hsr-btn-primary w-full"
              >
                Booking Free Fitting
              </button>
              {(store?.display_phone || store?.opening_hours_weekday) && (
                <p className="text-xs text-center text-gray-500">
                  {[store.display_phone, store.opening_hours_weekday]
                    .filter(Boolean)
                    .join(' • ')}
                </p>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
