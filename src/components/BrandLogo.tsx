'use client';

import React from 'react';
import { splitBrandTitle } from '@/lib/format';

interface BrandLogoProps {
  storeName: string;
  inverted?: boolean;
  compact?: boolean;
}

export function BrandLogo({
  storeName,
  inverted = false,
  compact = false,
}: BrandLogoProps) {
  const { lead, accent } = splitBrandTitle(storeName);

  return (
    <span className="inline-flex items-center gap-2 min-w-0">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-hsr-red text-white shadow-sm">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="12" cy="12" r="2.6" fill="currentColor" />
          <path
            d="M12 3v6M12 15v6M4.2 7.5l5.2 3M14.6 13.5l5.2 3M19.8 7.5l-5.2 3M9.4 13.5l-5.2 3"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span
        className={`font-display uppercase tracking-wide leading-none truncate ${
          compact ? 'text-lg' : 'text-lg sm:text-xl'
        } font-extrabold ${inverted ? 'text-white' : 'text-hsr-dark'}`}
      >
        <span className="text-hsr-red">{lead}</span>
        {accent ? <span className="ml-1">{accent}</span> : null}
      </span>
    </span>
  );
}
