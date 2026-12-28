import React from 'react';

interface MwcNuEmblemProps {
  className?: string;
  variant?: 'emblem' | 'full';
  alt?: string;
}

/**
 * Official MWC NU Caringin organizational logo.
 * - `emblem`: Tight-cropped Nahdlatul Ulama emblem (globe, rope, 9 stars, calligraphy, N U) for compact header slots.
 * - `full`: Complete stacked logo with "MWC NU CARINGIN" wordmark for identity panels, profile, and footer.
 */
export const MwcNuEmblem: React.FC<MwcNuEmblemProps> = ({
  className = 'h-10 w-auto',
  variant = 'emblem',
  alt = 'Logo MWC NU Caringin',
}) => {
  const src =
    variant === 'full'
      ? '/assets/logo-mwcnu-caringin.png'
      : '/assets/logo-mwcnu-emblem.png';

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={`object-contain select-none ${className}`}
    />
  );
};
