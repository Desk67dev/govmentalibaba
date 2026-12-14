import React from 'react';
import { Camera, FileText, Search, X } from 'lucide-react';
import { SearchMode } from '../types/marketplace';

interface HeroSearchSectionProps {
  searchMode: SearchMode;
  onChangeMode: (mode: SearchMode) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
  onOpenImageSearch: () => void;
  onOpenFileSearch: () => void;
  placeholder: string;
  primaryColor?: string;
}

export const HeroSearchSection: React.FC<HeroSearchSectionProps> = ({
  searchMode,
  onChangeMode,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onOpenImageSearch,
  onOpenFileSearch,
  placeholder,
  primaryColor = '#006A4E',
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  const placeholderMap: Record<SearchMode, string> = {
    ai: 'Describe products to source (e.g. Sonargaon Jamdani, Savar leather)...',
    products: placeholder,
    manufacturers: 'Search BSCIC, BSTI & DBID verified Bangladeshi factories...',
    worldwide: 'Search producers across all 64 districts of Bangladesh...',
  };

  return (
    <section className="w-full bg-white pt-6 pb-8 px-4">
      <div className="max-w-[760px] mx-auto">
        {/* Centered Search Mode Tabs */}
        <div className="flex items-center justify-center gap-6 sm:gap-8 mb-4 flex-wrap">
          <button
            type="button"
            onClick={() => onChangeMode('ai')}
            className="relative pb-1.5 text-[18px] sm:text-[20px] font-bold tracking-tight transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
            style={{ color: searchMode === 'ai' ? primaryColor : '#1D2421' }}
          >
            <span>Smart Search</span>
            <span className="inline-flex items-start -mt-3 -ml-0.5 text-[#F42A41] text-[10px] font-extrabold leading-none">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M8 0.5L9.4 4.6L13.5 6L9.4 7.4L8 11.5L6.6 7.4L2.5 6L6.6 4.6L8 0.5Z"
                  fill="#F42A41"
                />
              </svg>
              <span className="-ml-1 mt-1 text-[9px] font-bold" style={{ color: primaryColor }}>
                BD
              </span>
            </span>
            {searchMode === 'ai' && (
              <span
                className="absolute left-0 right-0 bottom-0 h-[3px] rounded-full"
                style={{ backgroundColor: primaryColor }}
              />
            )}
          </button>

          <span className="h-4 w-[1px] bg-[#D9D9D9]" aria-hidden="true" />

          <button
            type="button"
            onClick={() => onChangeMode('products')}
            className="relative pb-1.5 text-[18px] sm:text-[20px] font-bold tracking-tight transition-colors cursor-pointer whitespace-nowrap"
            style={{ color: searchMode === 'products' ? primaryColor : '#1D2421' }}
          >
            <span>Products</span>
            {searchMode === 'products' && (
              <span
                className="absolute left-0 right-0 bottom-0 h-[3px] rounded-full"
                style={{ backgroundColor: primaryColor }}
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => onChangeMode('manufacturers')}
            className="relative pb-1.5 text-[18px] sm:text-[20px] font-bold tracking-tight transition-colors cursor-pointer whitespace-nowrap"
            style={{ color: searchMode === 'manufacturers' ? primaryColor : '#1D2421' }}
          >
            <span>SME Factories</span>
            {searchMode === 'manufacturers' && (
              <span
                className="absolute left-0 right-0 bottom-0 h-[3px] rounded-full"
                style={{ backgroundColor: primaryColor }}
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => onChangeMode('worldwide')}
            className="relative pb-1.5 text-[18px] sm:text-[20px] font-bold tracking-tight transition-colors cursor-pointer whitespace-nowrap"
            style={{ color: searchMode === 'worldwide' ? primaryColor : '#1D2421' }}
          >
            <span>64 Districts</span>
            {searchMode === 'worldwide' && (
              <span
                className="absolute left-0 right-0 bottom-0 h-[3px] rounded-full"
                style={{ backgroundColor: primaryColor }}
              />
            )}
          </button>
        </div>

        {/* Two-Row Rounded Gradient Border Search Box */}
        <form onSubmit={handleSubmit} className="hero-search-ring">
          <div className="bg-white rounded-[20.5px] px-5 pt-4 pb-3 flex flex-col gap-3.5">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={placeholderMap[searchMode]}
                aria-label="Search products or manufacturers"
                className="w-full text-[15px] text-[#1D2421] placeholder:text-[#767676] bg-transparent focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="p-1 text-[#767676] hover:text-[#1D2421] cursor-pointer"
                  aria-label="Clear search query"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-3 sm:gap-4 text-[12.5px] sm:text-[13px] text-[#1D2421]">
                <button
                  type="button"
                  onClick={onOpenImageSearch}
                  className="inline-flex items-center gap-1.5 hover:text-[#006A4E] transition-colors cursor-pointer font-medium whitespace-nowrap"
                >
                  <Camera className="w-4 h-4 stroke-[1.8]" />
                  <span>Image Search</span>
                </button>

                <span className="h-3.5 w-[1px] bg-[#E0E0E0]" aria-hidden="true" />

                <button
                  type="button"
                  onClick={onOpenFileSearch}
                  className="inline-flex items-center gap-1.5 hover:text-[#006A4E] transition-colors cursor-pointer font-medium whitespace-nowrap"
                >
                  <FileText className="w-4 h-4 stroke-[1.8]" />
                  <span>Search with Tender / File</span>
                </button>
              </div>

              <button
                type="submit"
                className="h-[38px] px-6 rounded-full text-white text-[14px] font-semibold inline-flex items-center gap-1.5 shadow-sm transition-opacity hover:opacity-90 cursor-pointer shrink-0 whitespace-nowrap"
                style={{ backgroundColor: primaryColor }}
              >
                <Search className="w-4 h-4 stroke-[2.2]" />
                <span>Search</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};
