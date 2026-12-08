import React from 'react';

interface BrandLogoProps {
  size?: number;
  variant?: 'dark' | 'light';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 40, variant = 'dark' }) => {
  const bg = variant === 'dark' ? '#10243a' : '#ffffff';
  const ring = '#c7a45b';
  const text = variant === 'dark' ? '#f4ead2' : '#10243a';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="2" y="2" width="44" height="44" rx="10" fill={bg} stroke={ring} strokeWidth="2" />
      <path
        d="M11 33V15H18.5C21.5 15 23.5 16.8 23.5 19.6C23.5 21.8 22.1 23.3 20 23.9L24.2 33H20.3L16.6 24.4H14.5V33H11ZM14.5 21.6H18C19.4 21.6 20.1 20.9 20.1 19.7C20.1 18.5 19.4 17.8 18 17.8H14.5V21.6Z"
        fill={text}
      />
      <path
        d="M26.5 33V15H29.8L35.8 26.2V15H39V33H35.8L29.7 21.5V33H26.5Z"
        fill={ring}
      />
      <path d="M10 38H38" stroke={ring} strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
};
