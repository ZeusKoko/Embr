import React from 'react';

interface EmbrLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export const EmbrLogo: React.FC<EmbrLogoProps> = ({ size = 'md' }) => {
  const textClass =
    size === 'lg'
      ? 'text-4xl font-extrabold tracking-tight'
      : size === 'sm'
      ? 'text-xl font-bold tracking-tight'
      : 'text-2xl font-extrabold tracking-tight';

  const sparkSize = size === 'lg' ? 18 : size === 'sm' ? 12 : 14;

  return (
    <span className={`inline-flex items-start font-display text-[#FFF3E6] whitespace-nowrap shrink-0 ${textClass}`}>
      <span>Emb</span>
      <span className="relative inline-block">
        <span>r</span>
        <svg
          width={sparkSize}
          height={sparkSize}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="animate-ember-flicker -top-0.5 -right-2.5 absolute pointer-events-none"
        >
          <path
            d="M13.5 2C13.5 2 19 7.2 19 13.5C19 17.6421 15.866 21 12 21C8.13401 21 5 17.6421 5 13.5C5 10.8 6.4 8.4 8.1 6.8C8.1 9.1 9.5 10.1 10.4 10.3C9.7 7.4 11.4 4.1 13.5 2Z"
            fill="#F2613F"
          />
          <path
            d="M12.5 9.5C12.5 9.5 15.5 12 15.5 15C15.5 17.2091 13.933 19 12 19C10.067 19 8.5 17.2091 8.5 15C8.5 13.5 9.2 12.2 10.1 11.4C10.1 12.6 10.8 13.2 11.3 13.3C10.9 11.9 11.6 10.4 12.5 9.5Z"
            fill="#FFF3E6"
          />
        </svg>
      </span>
    </span>
  );
};

interface FlameGlyphProps {
  active?: boolean;
  className?: string;
}

export const FlameGlyph: React.FC<FlameGlyphProps> = ({ active = true, className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={`${active ? 'animate-ember-flicker' : 'opacity-45'} ${className}`}
  >
    <path
      d="M13.2 2.2C13.2 2.2 19.5 7.5 19.5 13.8C19.5 18.3287 16.1421 22 12 22C7.85786 22 4.5 18.3287 4.5 13.8C4.5 10.8 6.1 8.1 8 6.4C8 9 9.6 10.2 10.6 10.4C9.8 7.3 11.4 4.2 13.2 2.2Z"
      fill={active ? '#F2613F' : '#9B3922'}
    />
    <path
      d="M12.4 10.2C12.4 10.2 15.8 12.8 15.8 16C15.8 18.2091 14.0987 20 12 20C9.90132 20 8.2 18.2091 8.2 16C8.2 14.4 9 13 10 12.1C10 13.4 10.8 14 11.3 14.1C10.9 12.6 11.6 11.1 12.4 10.2Z"
      fill="#FFF3E6"
      fillOpacity={active ? 0.95 : 0.45}
    />
  </svg>
);
