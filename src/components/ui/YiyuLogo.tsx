import React, { useId } from 'react';
import yiyuLogoUrl from '../../assets/images/yiyu-logo.svg';

export interface YiyuLogoProps {
  size?: number;
  className?: string;
  alt?: string;
  /** 'app' = full stained-glass square emblem; 'monogram' = crisp minimal hairline window seal for dark/light headers */
  variant?: 'app' | 'monogram';
}

/**
 * Official 《一隅》 YIYU Cantonese Manchurian stained-glass brand emblem.
 */
export const YiyuLogo: React.FC<YiyuLogoProps> = ({
  size = 36,
  className = '',
  alt = '一隅 YIYU 品牌徽标',
  variant = 'app',
}) => {
  const uid = useId().replace(/:/g, '');

  if (variant === 'monogram') {
    const amberId = `yiyu-mono-amber-${uid}`;
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        role="img"
        aria-label={alt}
        style={{ width: `${size}px`, height: `${size}px` }}
        className={`block shrink-0 select-none ${className}`}
      >
        <defs>
          <linearGradient id={amberId} x1="13" y1="13" x2="23" y2="23" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5CC72" />
            <stop offset="100%" stopColor="#CC8324" />
          </linearGradient>
        </defs>

        {/* Outer Slender Manchurian Casement Frame */}
        <rect
          x="2.75"
          y="2.75"
          width="30.5"
          height="30.5"
          rx="8"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeOpacity="0.86"
        />

        {/* Delicate Corner Joinery Lines (套方榫棂) */}
        <path
          d="M6.8 6.8L11.6 11.6M29.2 6.8L24.4 11.6M6.8 29.2L11.6 24.4M29.2 29.2L24.4 24.4"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.34"
          strokeLinecap="round"
        />

        {/* Symmetrical 4-Petal Xiguan Begonia Window Opening (十字海棠) */}
        <path
          d="M18 8.2C20.9 8.2 22.6 10 21.9 14.1C26 13.4 27.8 15.1 27.8 18C27.8 20.9 26 22.6 21.9 21.9C22.6 26 20.9 27.8 18 27.8C15.1 27.8 13.4 26 14.1 21.9C10 22.6 8.2 20.9 8.2 18C8.2 15.1 10 13.4 14.1 14.1C13.4 10 15.1 8.2 18 8.2Z"
          fill="currentColor"
          fillOpacity="0.06"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />

        {/* Cardinal Fine Mullion Ties */}
        <path
          d="M18 2.75V8.2M18 27.8V33.25M2.75 18H8.2M27.8 18H33.25"
          stroke="currentColor"
          strokeWidth="0.95"
          strokeOpacity="0.45"
        />

        {/* Warm Sunlit Amber Core Lozenge */}
        <polygon
          points="18,13.6 22.4,18 18,22.4 13.6,18"
          fill={`url(#${amberId})`}
        />
        <circle cx="18" cy="18" r="1.25" fill="#FFFDF8" fillOpacity="0.95" />
      </svg>
    );
  }

  return (
    <img
      src={yiyuLogoUrl}
      width={size}
      height={size}
      alt={alt}
      draggable={false}
      style={{ width: `${size}px`, height: `${size}px` }}
      className={`block shrink-0 select-none ${className}`}
    />
  );
};
