'use client';

import React from 'react';
import Link from 'next/link';
import {
  Clock,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { buildWhatsAppUrl } from '@/lib/format';
import type { StoreSettings } from '@/types';

interface FooterProps {
  store: StoreSettings;
}

export function Footer({ store }: FooterProps) {
  const igClean = store.instagram_handle.replace(/^@/, '');
  const igUrl = `https://instagram.com/${igClean}`;
  const waUrl = buildWhatsAppUrl(
    store.whatsapp_number,
    `Halo ${store.store_name}, saya ingin info lokasi & stok velg ready.`
  );

  return (
    <footer className="bg-hsr-dark text-gray-300 border-t border-gray-800 pb-24 md:pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo storeName={store.store_name} inverted />
            <p className="text-sm text-gray-400 leading-relaxed max-w-sm">
              {store.tagline}
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-hsr-red hover:bg-hsr-red-hover text-white text-sm font-semibold transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Toko
              </a>
              <a
                href={store.maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors"
              >
                <MapPin className="h-4 w-4 text-hsr-red" />
                Buka Maps
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Alamat & Jam */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Lokasi & Jam Operasional
            </h3>
            <div className="space-y-2.5 text-sm">
              <p className="flex items-start gap-2.5 leading-relaxed">
                <MapPin className="h-4 w-4 text-hsr-red shrink-0 mt-1" />
                <span>{store.address}</span>
              </p>
              <div className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-hsr-red shrink-0 mt-1" />
                <div className="space-y-0.5">
                  <p>{store.opening_hours_weekday}</p>
                  <p>{store.opening_hours_weekend}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Kontak */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Kontak & Sosial Media
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <Phone className="h-4 w-4 text-hsr-red shrink-0" />
                  <span>{store.display_phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={igUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <Instagram className="h-4 w-4 text-hsr-red shrink-0" />
                  <span>{store.instagram_handle}</span>
                </a>
              </li>
              <li className="pt-2">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-white transition-colors"
                >
                  <ShieldCheck className="h-4 w-4 text-hsr-red" />
                  Masuk Dashboard Admin
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} {store.store_name}. All rights reserved.</p>
          <p>Smart Fitment Catalog & Booking Fitting</p>
        </div>
      </div>
    </footer>
  );
}
