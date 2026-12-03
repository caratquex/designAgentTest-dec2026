import type { CSSProperties } from 'react';

export interface CollisionTextProps {
  text: string;
  baseClassName?: string;
  pixelClassName?: string;
  baseStyle?: CSSProperties;
  pixelColor?: string;
  ghostColor?: string;
  serif?: boolean;
  pixelScale?: number;
  shearFactor?: number;
  as?: 'div' | 'h1' | 'h2' | 'h3' | 'span';
  className?: string;
}

export function CollisionText({
  text,
  baseClassName = '',
  pixelClassName = '',
  baseStyle,
  pixelColor = '#EAFF4A',
  ghostColor = '#2346FF',
  serif = false,
  pixelScale = 0.94,
  shearFactor = 1,
  as = 'div',
  className = '',
}: CollisionTextProps) {
  const Tag = as;

  const fontStyle: CSSProperties = {
    fontFamily: serif ? 'var(--font-dir-d-serif)' : 'var(--font-dir-d-display)',
    transform: `skewX(calc(var(--scroll-skew, 0deg) * ${shearFactor}))`,
    willChange: 'transform',
    ...baseStyle,
  };

  return (
    <Tag className={`relative inline-block select-none ${className}`}>
      {/* Layer 0: Cobalt Ghost Misregistration Plate */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 select-none opacity-30 ${baseClassName}`}
        style={{
          ...fontStyle,
          color: ghostColor,
          transform: `translate3d(calc(var(--drum-x, 4px) * -0.95), calc(var(--drum-y, 3px) * -0.85), 0) skewX(calc(var(--scroll-skew, 0deg) * ${shearFactor}))`,
        }}
      >
        {text}
      </span>

      {/* Layer 1: Monumental Base Form */}
      <span className={`relative z-10 block ${baseClassName}`} style={fontStyle}>
        {text}
      </span>

      {/* Layer 2: Glowing Bitmap Dot-Matrix Collision Layer */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-20 block select-none ${pixelClassName}`}
        style={{
          fontFamily: 'var(--font-dir-d-pixel)',
          color: pixelColor,
          transform: `translate3d(calc(var(--drum-x, 4px) * 1.45 + var(--cursor-dx, 0px) * 0.4), calc(var(--drum-y, 3px) * 1.35 + var(--cursor-dy, 0px) * 0.4), 0) scale(${pixelScale})`,
          transformOrigin: 'left center',
          textShadow: `0 0 14px ${pixelColor}55, 2px 2px 0 rgba(13,14,18,0.28)`,
          letterSpacing: '0.02em',
          willChange: 'transform',
        }}
      >
        {text}
      </span>
    </Tag>
  );
}
