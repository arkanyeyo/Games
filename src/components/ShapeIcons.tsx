import React from 'react';
import { SHAPE_SPECS, ShapeType } from '../game/types';

export const StonegateTitleLockup: React.FC = () => (
  <svg
    viewBox="0 0 340 76"
    className="w-64 sm:w-80 h-auto select-none drop-shadow-[0_3px_10px_rgba(12,74,110,0.45)]"
    role="img"
    aria-label="Stonegate"
  >
    {/* Tapered monolith emblem */}
    <g transform="translate(36, 38)">
      <polygon
        points="-16,-24 16,-24 23,24 -23,24"
        fill="#78716C"
        stroke="#0F172A"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <polygon points="0,-16 -5,-6 5,-6" fill="#F59E0B" />
      <rect x="-12" y="2" width="9" height="9" fill="#22C55E" />
      <circle cx="8" cy="6.5" r="4.8" fill="#06B6D4" />
      <polygon points="0,12 4.5,17 0,22 -4.5,17" fill="#EF4444" />
    </g>

    {/* Wordmark */}
    <text
      x="76"
      y="48"
      fill="#FFFFFF"
      stroke="#0C4A6E"
      strokeWidth="3.5"
      paintOrder="stroke"
      fontFamily="Outfit, sans-serif"
      fontWeight="800"
      fontSize="36"
      letterSpacing="2"
    >
      STONEGATE
    </text>
  </svg>
);

export const ShieldHeartIcon: React.FC<{ active: boolean; compact?: boolean }> = ({
  active,
  compact = false,
}) => (
  <svg
    viewBox="0 0 24 24"
    className={`${
      compact ? 'w-4 h-4 sm:w-5 sm:h-5' : 'w-5 h-5 sm:w-6 sm:h-6'
    } transition-transform duration-150 drop-shadow-[0_2px_4px_rgba(15,23,42,0.35)] ${
      active ? 'scale-100' : 'scale-90 opacity-35'
    }`}
    aria-hidden="true"
  >
    <path
      d="M12 2.5L4.5 5.8v5.7c0 4.8 3.2 9.1 7.5 10.5 4.3-1.4 7.5-5.7 7.5-10.5V5.8L12 2.5z"
      fill={active ? '#F59E0B' : '#1E293B'}
      stroke={active ? '#FFFFFF' : '#475569'}
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    {active && (
      <polygon
        points="12,7.2 15.2,11.5 12,15.8 8.8,11.5"
        fill="#FEF3C7"
      />
    )}
  </svg>
);

export const ShapeGlyph: React.FC<{
  type: ShapeType;
  size?: number;
  className?: string;
}> = ({ type, size = 18, className = '' }) => {
  const color = SHAPE_SPECS[type].hex;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
    >
      {type === 'triangle' && (
        <polygon
          points="12,3.5 21,19.5 3,19.5"
          fill="none"
          stroke={color}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      )}
      {type === 'square' && (
        <rect
          x="4.5"
          y="4.5"
          width="15"
          height="15"
          rx="1.5"
          fill="none"
          stroke={color}
          strokeWidth="2.6"
        />
      )}
      {type === 'circle' && (
        <circle
          cx="12"
          cy="12"
          r="7.8"
          fill="none"
          stroke={color}
          strokeWidth="2.6"
        />
      )}
      {type === 'diamond' && (
        <polygon
          points="12,2.8 19.5,12 12,21.2 4.5,12"
          fill="none"
          stroke={color}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

export const GemCoinIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 18,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={className}
    aria-hidden="true"
  >
    <circle
      cx="12"
      cy="12"
      r="10"
      fill="#F59E0B"
      stroke="#FEF08A"
      strokeWidth="1.8"
    />
    <polygon
      points="12,5.5 16.5,12 12,18.5 7.5,12"
      fill="#38BDF8"
      stroke="#FFFFFF"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

