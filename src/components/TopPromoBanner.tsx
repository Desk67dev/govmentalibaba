import React from 'react';
import { ArrowRight } from 'lucide-react';

interface TopPromoBannerProps {
  text: string;
  ctaLabel: string;
  primaryColor?: string;
  onGetNow: () => void;
}

export const TopPromoBanner: React.FC<TopPromoBannerProps> = ({
  text,
  ctaLabel,
  primaryColor = '#006A4E',
  onGetNow,
}) => {
  return (
    <div
      className="relative w-full h-[40px] overflow-hidden select-none"
      style={{
        background: `linear-gradient(90deg, #003D2D 0%, ${primaryColor} 55%, #007A59 100%)`,
      }}
    >
      <div className="max-w-[1440px] mx-auto h-full px-4 flex items-center justify-center relative z-10">
        <p className="text-white text-[12.5px] sm:text-[14px] font-medium tracking-tight truncate pr-28 sm:pr-0">
          {text}
        </p>
      </div>

      <button
        type="button"
        onClick={onGetNow}
        className="promo-wedge absolute right-0 top-0 bottom-0 w-[135px] sm:w-[27%] lg:w-[29%] bg-gradient-to-r from-[#F9BDC6] to-[#F49AA8] hover:brightness-95 transition-all flex items-center justify-start pl-8 sm:pl-14 cursor-pointer z-20 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
      >
        <span className="inline-flex items-center gap-1.5 text-[#7F1D1D] text-[12px] sm:text-[13px] font-bold whitespace-nowrap">
          <span className="underline underline-offset-2 decoration-[#7F1D1D]/70">
            {ctaLabel}
          </span>
          <ArrowRight className="w-3.5 h-3.5 stroke-[2.2]" />
        </span>
      </button>
    </div>
  );
};
