'use client';

import React from 'react';
import { MessageCircle, Search } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/format';
import type { StoreSettings } from '@/types';

interface MobileStickyBarProps {
  store: StoreSettings | null;
}

export function MobileStickyBar({ store }: MobileStickyBarProps) {
  const hasWa = Boolean(store?.whatsapp_number?.trim());
  const waHref = hasWa
    ? buildWhatsAppUrl(
        store!.whatsapp_number,
        `Halo ${store!.store_name}, saya mau tanya kecocokan velg & stok ready hari ini.`
      )
    : '#booking';

  return (
    <div className="fixed bottom-0 inset-x-0 z-30 md:hidden bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-sticky-bar px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))]">
      <div className="grid grid-cols-2 gap-2.5 max-w-md mx-auto">
        <a
          href="#fitment-finder"
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl bg-hsr-dark hover:bg-gray-800 text-white text-xs font-bold transition active:scale-[0.98]"
        >
          <Search className="h-4 w-4 text-hsr-red shrink-0" />
          <span className="truncate">Cek Kecocokan</span>
        </a>
        {hasWa ? (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl bg-hsr-red hover:bg-hsr-red-hover text-white text-xs font-bold transition active:scale-[0.98]"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span className="truncate">Chat WA Toko</span>
          </a>
        ) : (
          <a
            href="#booking"
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl bg-hsr-red hover:bg-hsr-red-hover text-white text-xs font-bold transition active:scale-[0.98]"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span className="truncate">Booking Fitting</span>
          </a>
        )}
      </div>
    </div>
  );
}
