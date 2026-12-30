'use client';

import React, { useId, useMemo, useState } from 'react';

interface WheelIllustrationProps {
  name: string;
  color: string;
  ring?: number;
  imageUrl?: string;
  className?: string;
}

type FinishPreset = {
  rimOuter: string;
  rimHighlight: string;
  spokeLight: string;
  spokeDark: string;
  accentRing: string;
  hubColor: string;
  style: 'mesh' | 'five' | 'six' | 'ten' | 'offroad';
};

function resolvePreset(color: string, name: string): FinishPreset {
  const c = color.toLowerCase();
  const n = name.toLowerCase();

  let style: FinishPreset['style'] = 'ten';
  if (n.includes('boroko') || n.includes('bojan') || n.includes('takasaki')) {
    style = 'five';
  } else if (n.includes('rai') || n.includes('osaka') || n.includes('sakamoto')) {
    style = 'six';
  } else if (n.includes('kumamoto') || n.includes('fujimoto')) {
    style = 'mesh';
  } else if (n.includes('katsu') || c.includes('off-road') || c.includes('offroad')) {
    style = 'offroad';
  }

  if (c.includes('bronze')) {
    return {
      rimOuter: '#6D4B2F',
      rimHighlight: '#B8895A',
      spokeLight: '#A8794C',
      spokeDark: '#5A3B22',
      accentRing: '#C59A6C',
      hubColor: '#3B2616',
      style,
    };
  }

  if (c.includes('silver') || c.includes('chrome') || c.includes('polish')) {
    return {
      rimOuter: '#9CA3AF',
      rimHighlight: '#F3F4F6',
      spokeLight: '#E5E7EB',
      spokeDark: '#6B7280',
      accentRing: '#D1D5DB',
      hubColor: '#374151',
      style,
    };
  }

  if (c.includes('gunmetal') || c.includes('grey') || c.includes('gray')) {
    return {
      rimOuter: '#374151',
      rimHighlight: '#6B7280',
      spokeLight: '#5B6472',
      spokeDark: '#1F2937',
      accentRing: '#9CA3AF',
      hubColor: '#111827',
      style,
    };
  }

  // Satin Black / Red Accent default
  return {
    rimOuter: '#1F2937',
    rimHighlight: '#4B5563',
    spokeLight: '#374151',
    spokeDark: '#0F172A',
    accentRing: c.includes('red') ? '#DC2626' : '#4B5563',
    hubColor: '#0B0F19',
    style,
  };
}

export function WheelIllustration({
  name,
  color,
  ring,
  imageUrl,
  className = '',
}: WheelIllustrationProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const shouldShowImage = Boolean(
    imageUrl &&
      imageUrl.trim() !== '' &&
      !imgFailed &&
      (imageUrl.startsWith('http://') ||
        imageUrl.startsWith('https://') ||
        imageUrl.startsWith('data:image/') ||
        imageUrl.startsWith('/'))
  );

  const reactId = useId();
  const preset = useMemo(() => resolvePreset(color, name), [color, name]);
  const uid = useMemo(
    () => `w-${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`,
    [reactId]
  );

  if (shouldShowImage) {
    return (
      <div className={`relative w-full h-full flex items-center justify-center ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={`Velg ${name} ${color}`}
          className="w-full h-full object-contain p-3 transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  const spokes = (() => {
    switch (preset.style) {
      case 'five':
        return [0, 72, 144, 216, 288].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 100 100)`}>
            <path
              d="M90 82 L82 26 Q100 21 118 26 L110 82 Z"
              fill={`url(#${uid}-spoke)`}
              stroke={preset.rimHighlight}
              strokeWidth="0.6"
              strokeOpacity="0.45"
            />
            <path
              d="M96 76 L94 31 L106 31 L104 76 Z"
              fill={preset.spokeDark}
              fillOpacity="0.28"
            />
          </g>
        ));
      case 'six':
        return [0, 60, 120, 180, 240, 300].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 100 100)`}>
            <path
              d="M91 80 L85 26 Q100 22 115 26 L109 80 Z"
              fill={`url(#${uid}-spoke)`}
              stroke={preset.rimHighlight}
              strokeWidth="0.6"
              strokeOpacity="0.5"
            />
          </g>
        ));
      case 'mesh':
        return [0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 100 100)`}>
            <path
              d="M95 82 L83 25 L90 24 L100 66 L110 24 L117 25 L105 82 Z"
              fill={`url(#${uid}-spoke)`}
              stroke={preset.rimHighlight}
              strokeWidth="0.4"
              strokeOpacity="0.35"
            />
          </g>
        ));
      case 'offroad':
        return (
          <>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 100 100)`}>
                <rect
                  x="91"
                  y="24"
                  width="18"
                  height="56"
                  rx="4"
                  fill={`url(#${uid}-spoke)`}
                  stroke={preset.rimHighlight}
                  strokeWidth="0.6"
                  strokeOpacity="0.4"
                />
                <circle cx="100" cy="44" r="4" fill="#111827" fillOpacity="0.6" />
              </g>
            ))}
            {Array.from({ length: 16 }).map((_, i) => (
              <circle
                key={`bead-${i}`}
                cx={100 + Math.cos((i * Math.PI) / 8) * 84}
                cy={100 + Math.sin((i * Math.PI) / 8) * 84}
                r="2"
                fill="#9CA3AF"
              />
            ))}
          </>
        );
      default:
        return Array.from({ length: 10 }).map((_, i) => (
          <g key={i} transform={`rotate(${i * 36} 100 100)`}>
            <path
              d="M94 82 L89 24 L98 23 L103 23 L106 24 L106 82 Z"
              fill={`url(#${uid}-spoke)`}
              stroke={preset.rimHighlight}
              strokeWidth="0.45"
              strokeOpacity="0.4"
            />
          </g>
        ));
    }
  })();

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center p-4 ${className}`}
    >
      {/* Subtle studio shadow */}
      <div className="absolute bottom-3 w-3/5 h-3 bg-gray-900/10 blur-md rounded-full" />
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full max-w-[190px] max-h-[190px] drop-shadow-md transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105"
        role="img"
        aria-label={`Ilustrasi velg ${name} ${color}`}
      >
        <defs>
          <radialGradient id={`${uid}-barrel`} cx="45%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#374151" />
            <stop offset="70%" stopColor="#111827" />
            <stop offset="100%" stopColor="#030712" />
          </radialGradient>
          <linearGradient id={`${uid}-lip`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={preset.rimHighlight} />
            <stop offset="45%" stopColor={preset.rimOuter} />
            <stop offset="100%" stopColor={preset.spokeDark} />
          </linearGradient>
          <linearGradient id={`${uid}-spoke`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={preset.spokeLight} />
            <stop offset="55%" stopColor={preset.rimOuter} />
            <stop offset="100%" stopColor={preset.spokeDark} />
          </linearGradient>
        </defs>

        {/* Outer barrel lip */}
        <circle cx="100" cy="100" r="94" fill={`url(#${uid}-lip)`} />
        {/* Inner dark depth */}
        <circle cx="100" cy="100" r="82" fill={`url(#${uid}-barrel)`} />
        {/* Subtle brake rotor ring inside */}
        <circle
          cx="100"
          cy="100"
          r="56"
          fill="none"
          stroke="#6B7280"
          strokeWidth="6"
          strokeOpacity="0.16"
        />
        {/* Accent rim pinstripe */}
        <circle
          cx="100"
          cy="100"
          r="89"
          fill="none"
          stroke={preset.accentRing}
          strokeWidth="2.4"
          strokeOpacity="0.9"
        />

        {/* Spokes */}
        {spokes}

        {/* Center hub */}
        <circle
          cx="100"
          cy="100"
          r="25"
          fill={preset.hubColor}
          stroke={preset.rimHighlight}
          strokeWidth="1.2"
          strokeOpacity="0.55"
        />

        {/* Lug holes */}
        {[0, 72, 144, 216, 288].map((deg) => (
          <circle
            key={`lug-${deg}`}
            cx={100 + Math.cos(((deg - 90) * Math.PI) / 180) * 18}
            cy={100 + Math.sin(((deg - 90) * Math.PI) / 180) * 18}
            r="2.6"
            fill="#9CA3AF"
            stroke="#111827"
            strokeWidth="0.8"
          />
        ))}

        {/* Center cap */}
        <circle cx="100" cy="100" r="10.5" fill="#111827" stroke="#DC2626" strokeWidth="1.5" />
        <text
          x="100"
          y="102.5"
          textAnchor="middle"
          fontSize="6.5"
          fontWeight="800"
          fill="#FFFFFF"
          letterSpacing="0.5"
        >
          HSR
        </text>
      </svg>

      {ring ? (
        <span className="sr-only">Ring {ring}</span>
      ) : null}
    </div>
  );
}
