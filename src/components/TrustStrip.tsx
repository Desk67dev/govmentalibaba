import React from 'react';
import { TrustItemConfig } from '../types/marketplace';

interface TrustStripProps {
  items: TrustItemConfig[];
  onSelectTrustItem: (type: 'verified' | 'protection' | 'shipping') => void;
}

export const TrustStrip: React.FC<TrustStripProps> = ({ items, onSelectTrustItem }) => {
  const item0 = items[0] || {
    title: 'BSTI & BSCIC Verified',
    description: 'Connect with government-registered SMEs & GI artisans across 64 districts',
  };
  const item1 = items[1] || {
    title: 'Central Escrow Protection',
    description: 'Ministry of Commerce & Bangladesh Bank regulated payment protection',
  };
  const item2 = items[2] || {
    title: 'Subsidized National Delivery',
    description: 'Up to ৳2,000 off shipping via Bangladesh Post (ডাক বিভাগ) on eligible orders',
  };

  return (
    <section className="w-full bg-[#F8FAF9] border-y border-[#E6ECE9]">
      <div className="max-w-[1320px] mx-auto px-4 lg:px-8 py-5 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#DDE6E2]">
        <button
          type="button"
          onClick={() => onSelectTrustItem('verified')}
          className="flex items-start gap-3.5 py-3 md:py-1 md:pr-8 text-left group cursor-pointer"
        >
          <div className="shrink-0 mt-0.5">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <circle cx="16" cy="16" r="14" fill="#006A4E" />
              <path
                d="M10 16.5L14 20.5L22.5 11.5"
                stroke="#FFFFFF"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="24" cy="8" r="3.5" fill="#F42A41" stroke="#FFFFFF" strokeWidth="1.2" />
            </svg>
          </div>
          <div>
            <h3 className="text-[15px] font-bold text-[#1D2421] group-hover:text-[#006A4E] transition-colors">
              {item0.title}
            </h3>
            <p className="text-[12.5px] text-[#5C6662] leading-snug mt-0.5">
              {item0.description}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTrustItem('protection')}
          className="flex items-start gap-3.5 py-3 md:py-1 md:px-8 text-left group cursor-pointer"
        >
          <div className="shrink-0 mt-0.5">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <path
                d="M16 3L5 7.5V15.5C5 22.3 9.7 28.4 16 30C22.3 28.4 27 22.3 27 15.5V7.5L16 3Z"
                fill="#D4AF37"
              />
              <path
                d="M16 3V30C22.3 28.4 27 22.3 27 15.5V7.5L16 3Z"
                fill="#B8902E"
              />
              <text
                x="16"
                y="21"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="14"
                fontWeight="800"
                fontFamily="sans-serif"
              >
                ৳
              </text>
            </svg>
          </div>
          <div>
            <h3 className="text-[15px] font-bold text-[#1D2421] group-hover:text-[#006A4E] transition-colors">
              {item1.title}
            </h3>
            <p className="text-[12.5px] text-[#5C6662] leading-snug mt-0.5">
              {item1.description}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTrustItem('shipping')}
          className="flex items-start gap-3.5 py-3 md:py-1 md:pl-8 text-left group cursor-pointer"
        >
          <div className="shrink-0 mt-0.5">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <path d="M5 12L16 6L27 12V24L16 29L5 24V12Z" fill="#A7D7C5" />
              <path d="M16 17L27 12V24L16 29V17Z" fill="#006A4E" />
              <path d="M5 12L16 17L27 12L16 6L5 12Z" fill="#D2EFE4" />
              <path
                d="M16 6C13.5 6 12 7.5 13 9.2L16 11.5L19 9.2C20 7.5 18.5 6 16 6Z"
                fill="#F42A41"
              />
              <rect x="14.5" y="11" width="3" height="17" fill="#F42A41" opacity="0.9" />
            </svg>
          </div>
          <div>
            <h3 className="text-[15px] font-bold text-[#1D2421] group-hover:text-[#006A4E] transition-colors">
              {item2.title}
            </h3>
            <p className="text-[12.5px] text-[#5C6662] leading-snug mt-0.5">
              {item2.description}
            </p>
          </div>
        </button>
      </div>
    </section>
  );
};
