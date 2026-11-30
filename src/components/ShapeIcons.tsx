import React from 'react';
import { SHAPE_SPECS, ShapeType } from '../game/types';

export const StonegateTitleLockup: React.FC = () => (
  <svg
    viewBox="0 0 340 76"
    className="w-48 sm:w-80 h-auto select-none drop-shadow-[0_3px_10px_rgba(12,74,110,0.45)]"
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
  const strokeProps = {
    fill: 'none',
    stroke: color,
    strokeWidth: 2.4,
    strokeLinejoin: 'round' as const,
    strokeLinecap: 'round' as const,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
    >
      {type === 'triangle' && (
        <polygon points="12,3.5 21,19.5 3,19.5" {...strokeProps} />
      )}
      {type === 'square' && (
        <rect x="4.5" y="4.5" width="15" height="15" rx="1.5" {...strokeProps} />
      )}
      {type === 'circle' && <circle cx="12" cy="12" r="7.8" {...strokeProps} />}
      {type === 'diamond' && (
        <polygon points="12,2.8 19.5,12 12,21.2 4.5,12" {...strokeProps} />
      )}
      {type === 'pentagon' && (
        <polygon
          points="12,3 20.6,9.2 17.3,19.3 6.7,19.3 3.4,9.2"
          {...strokeProps}
        />
      )}
      {type === 'hexagon' && (
        <polygon
          points="12,3 19.8,7.5 19.8,16.5 12,21 4.2,16.5 4.2,7.5"
          {...strokeProps}
        />
      )}
      {type === 'octagon' && (
        <polygon
          points="8.7,3.2 15.3,3.2 20.8,8.7 20.8,15.3 15.3,20.8 8.7,20.8 3.2,15.3 3.2,8.7"
          {...strokeProps}
        />
      )}
      {type === 'star' && (
        <polygon
          points="12,2.8 14.8,8.6 21.2,9.5 16.6,14 17.7,20.4 12,17.4 6.3,20.4 7.4,14 2.8,9.5 9.2,8.6"
          {...strokeProps}
        />
      )}
      {type === 'cross' && (
        <polygon
          points="9,3.5 15,3.5 15,9 20.5,9 20.5,15 15,15 15,20.5 9,20.5 9,15 3.5,15 3.5,9 9,9"
          {...strokeProps}
        />
      )}
      {type === 'trapezoid' && (
        <polygon points="7,6 17,6 21,18 3,18" {...strokeProps} />
      )}
      {type === 'parallelogram' && (
        <polygon points="7.5,6 20.5,6 16.5,18 3.5,18" {...strokeProps} />
      )}
      {type === 'kite' && (
        <polygon points="12,3 19.5,9.5 12,21.5 4.5,9.5" {...strokeProps} />
      )}
      {type === 'chevron' && (
        <polygon points="12,3.5 20.5,19.5 12,15 3.5,19.5" {...strokeProps} />
      )}
      {type === 'heart' && (
        <path
          d="M12 20.4C12 20.4 4 14.8 4 9.2C4 6.4 6.2 4.4 8.7 4.4C10.3 4.4 11.4 5.3 12 6.5C12.6 5.3 13.7 4.4 15.3 4.4C17.8 4.4 20 6.4 20 9.2C20 14.8 12 20.4 12 20.4Z"
          {...strokeProps}
        />
      )}
      {type === 'crescent' && (
        <path
          d="M17.5 6.4A8.2 8.2 0 1 0 17.5 17.6A6 6 0 0 1 17.5 6.4Z"
          {...strokeProps}
        />
      )}
      {type === 'leaf' && (
        <path
          d="M12 3C16.8 6.4 18.2 12 12 21C5.8 12 7.2 6.4 12 3Z"
          {...strokeProps}
        />
      )}
      {type === 'clover' && (
        <path
          d="M12 4.2C14.2 4.2 15.2 6.4 14 8.5C16.1 7.3 18.3 8.3 18.3 10.5C18.3 12.7 16.1 13.7 14 12.5C15.2 14.6 14.2 16.8 12 16.8C9.8 16.8 8.8 14.6 10 12.5C7.9 13.7 5.7 12.7 5.7 10.5C5.7 8.3 7.9 7.3 10 8.5C8.8 6.4 9.8 4.2 12 4.2Z"
          transform="translate(0, 1.5)"
          {...strokeProps}
        />
      )}
      {type === 'droplet' && (
        <path
          d="M12 3.2C12 3.2 18.5 10.6 18.5 14.8A6.5 6.5 0 0 1 5.5 14.8C5.5 10.6 12 3.2 12 3.2Z"
          {...strokeProps}
        />
      )}
      {type === 'blob' && (
        <path
          d="M12 3.6C15.8 3.6 18.4 6.2 19.6 9.4C20.8 12.6 19.2 16.8 15.8 18.6C12.4 20.4 7.6 19.8 5.4 16.6C3.2 13.4 4.4 8.4 7.2 5.8C8.8 4.3 10.2 3.6 12 3.6Z"
          {...strokeProps}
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
    <polygon
      points="7,3.5 17,3.5 21.5,9.5 12,21 2.5,9.5"
      fill="#0EA5E9"
      stroke="#BAE6FD"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <polygon
      points="7,3.5 17,3.5 15,9.5 9,9.5"
      fill="#7DD3FC"
    />
    <polygon
      points="9,9.5 15,9.5 12,21"
      fill="#38BDF8"
    />
    <polygon
      points="2.5,9.5 9,9.5 12,21"
      fill="#0284C7"
    />
    <polyline
      points="2.5,9.5 21.5,9.5"
      fill="none"
      stroke="#E0F2FE"
      strokeWidth="1.2"
    />
  </svg>
);

