import React from 'react';

export default function ProductThumb({ category = 'Sneakers', swatch = '#1E293B', accent = '#E2E8F0', size = 'md' }) {
  const dims = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';

  return (
    <div
      className={`${dims} shrink-0 flex items-center justify-center rounded-lg border border-[#E7E9EE] bg-[#F8FAFC] dark:border-slate-700 dark:bg-slate-800`}
    >
      {category === 'Sneakers' && (
        <svg viewBox="0 0 36 24" className="w-[78%] h-[78%]" fill="none">
          <path
            d="M4 17.5V11.5C4 10.67 4.67 10 5.5 10H8.5C10.2 10 11.4 8.2 13 6.5C13.7 5.8 14.9 6 15.6 6.8L18.5 10.2C20.6 12.6 24.4 12.2 28.5 12.8C30.8 13.1 32 14.4 32 16.2V17.5H4Z"
            fill={swatch}
          />
          <path d="M3.5 17.5H32.5V19C32.5 19.55 32.05 20 31.5 20H4.5C3.95 20 3.5 19.55 3.5 19V17.5Z" fill={accent} stroke={swatch} strokeWidth="0.7" />
          <path d="M16 9.5L18.2 11.6M19.5 11.4L21.5 12.6" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      )}
      {category === 'Jacket' && (
        <svg viewBox="0 0 32 32" className="w-[72%] h-[72%]" fill="none">
          <path
            d="M11 6L7 8.5L4 17L8.5 18.5L10 14V26H22V14L23.5 18.5L28 17L25 8.5L21 6L16 9L11 6Z"
            fill={swatch}
          />
          <path d="M16 9V26" stroke={accent} strokeWidth="1.3" />
          <path d="M12.5 6.5L16 10.5L19.5 6.5" stroke={accent} strokeWidth="1.1" strokeLinejoin="round" />
        </svg>
      )}
      {category === 'T-Shirt' && (
        <svg viewBox="0 0 32 32" className="w-[72%] h-[72%]" fill="none">
          <path
            d="M11 6.5L5 9.5L7.5 15L10 13.5V25.5H22V13.5L24.5 15L27 9.5L21 6.5C19.8 8.3 18 9.2 16 9.2C14 9.2 12.2 8.3 11 6.5Z"
            fill={swatch}
            stroke={swatch === '#CBD5E1' ? '#64748B' : 'none'}
            strokeWidth="0.8"
          />
          <path d="M12 14.5H20" stroke={accent} strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
        </svg>
      )}
      {category === 'Bag' && (
        <svg viewBox="0 0 32 32" className="w-[72%] h-[72%]" fill="none">
          <path
            d="M12 10V8.5C12 6.57 13.57 5 15.5 5H16.5C18.43 5 20 6.57 20 8.5V10"
            stroke={swatch}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect x="7" y="10" width="18" height="16.5" rx="3.5" fill={swatch} />
          <rect x="10.5" y="15.5" width="11" height="7" rx="1.5" fill={accent} opacity="0.35" />
          <path d="M10 14H22" stroke={accent} strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
        </svg>
      )}
    </div>
  );
}
