import React, { useState, useEffect } from 'react';
import {
  Star,
  Shirt,
  Headphones,
  Trophy,
  Watch,
  Package,
  Home,
  Gamepad2,
  ChevronRight,
  X,
} from 'lucide-react';
import { CategoryItem, FrequentlySearchedItem, HotPickSlide } from '../types/marketplace';

interface ShowcaseGridProps {
  categories: CategoryItem[];
  activeCategory: string | null;
  onSelectCategory: (catId: string | null) => void;
  frequentlySearched: FrequentlySearchedItem[];
  onSelectSearchTerm: (term: string) => void;
  hotPickSlides: HotPickSlide[];
  onExploreVerified: () => void;
  discoverTitle: string;
  discoverSubtitle: string;
  discoverCta: string;
  primaryColor?: string;
}

const CategoryIcon: React.FC<{ iconKey: CategoryItem['iconKey'] }> = ({ iconKey }) => {
  const cls = 'w-4 h-4 stroke-[1.7] text-[#333333] shrink-0';
  switch (iconKey) {
    case 'star':
      return <Star className={cls} />;
    case 'apparel':
      return <Shirt className={cls} />;
    case 'electronics':
      return <Headphones className={cls} />;
    case 'sports':
      return <Trophy className={cls} />;
    case 'jewelry':
      return <Watch className={cls} />;
    case 'packaging':
      return <Package className={cls} />;
    case 'home':
      return <Home className={cls} />;
    case 'toys':
      return <Gamepad2 className={cls} />;
  }
};

export const ShowcaseGrid: React.FC<ShowcaseGridProps> = ({
  categories,
  activeCategory,
  onSelectCategory,
  frequentlySearched,
  onSelectSearchTerm,
  hotPickSlides,
  onExploreVerified,
  discoverTitle,
  discoverSubtitle,
  discoverCta,
  primaryColor = '#006A4E',
}) => {
  const [showDiscoverPopup, setShowDiscoverPopup] = useState(true);
  const [slideIndex, setSlideIndex] = useState(0);
  const [hoveredCat, setHoveredCat] = useState<CategoryItem | null>(null);

  useEffect(() => {
    if (slideIndex >= hotPickSlides.length) {
      setSlideIndex(0);
    }
  }, [hotPickSlides.length, slideIndex]);

  useEffect(() => {
    if (hotPickSlides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % hotPickSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [hotPickSlides.length]);

  const currentSlide = hotPickSlides[slideIndex] || hotPickSlides[0];

  return (
    <section className="w-full bg-[#F4F6F5] pt-5 pb-3">
      <div className="max-w-[1320px] mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3.5 items-stretch">
          {/* Column 1: Categories sidebar + Discover Popover */}
          <div
            className="lg:col-span-3 relative flex flex-col"
            onMouseLeave={() => setHoveredCat(null)}
          >
            <div className="bg-white rounded-[14px] p-2 border border-[#E3EAE6] shadow-[0_1px_4px_rgba(0,0,0,0.03)] h-full min-h-[268px] flex flex-col">
              <div className="overflow-y-auto category-scroll max-h-[252px] pr-1 space-y-0.5">
                {categories.map((cat) => {
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onMouseEnter={() => setHoveredCat(cat)}
                      onClick={() => onSelectCategory(isActive ? null : cat.id)}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-2.5 rounded-lg text-left text-[13px] transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#ECF7F3] text-[#006A4E] font-semibold'
                          : 'text-[#1D2421] hover:bg-[#F5F8F6]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <CategoryIcon iconKey={cat.iconKey} />
                        <span className="leading-snug truncate">{cat.name}</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#999999] shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>

            {hoveredCat && (
              <div className="hidden xl:block absolute left-[calc(100%+8px)] top-0 w-[235px] bg-white rounded-[14px] p-3.5 shadow-xl border border-[#E3EAE6] z-30">
                <p className="text-[12px] font-bold text-[#006A4E] mb-2 pb-1.5 border-b border-[#EEF2F0]">
                  {hoveredCat.name}
                </p>
                <div className="space-y-1">
                  {hoveredCat.subcategories.map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => {
                        onSelectSearchTerm(sub.split(' ')[0]);
                        setHoveredCat(null);
                      }}
                      className="w-full text-left text-[12.5px] text-[#3B4440] hover:text-[#006A4E] hover:bg-[#ECF7F3] px-2 py-1.5 rounded-md transition-colors cursor-pointer"
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {showDiscoverPopup && (
              <div className="relative lg:absolute lg:-bottom-7 lg:left-0 mt-3 lg:mt-0 w-full lg:w-[305px] bg-white rounded-[14px] p-4 shadow-[0_8px_24px_rgba(0,0,0,0.12)] border border-[#E3EAE6] z-20">
                <button
                  type="button"
                  onClick={() => setShowDiscoverPopup(false)}
                  aria-label="Close discover prompt"
                  className="absolute top-3 right-3 p-1 text-[#767676] hover:text-[#1D2421] rounded-full hover:bg-[#F4F6F5] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                <h3 className="text-[16.5px] font-bold text-[#1D2421] tracking-tight pr-6">
                  {discoverTitle}
                </h3>
                <p className="text-[13px] text-[#3B4440] mt-1.5">{discoverSubtitle}</p>
                <button
                  type="button"
                  onClick={onExploreVerified}
                  className="mt-3.5 h-[32px] px-5 rounded-full text-white text-[13px] font-semibold transition-opacity hover:opacity-90 cursor-pointer"
                  style={{ backgroundColor: primaryColor }}
                >
                  {discoverCta}
                </button>
              </div>
            )}
          </div>

          {/* Columns 2–4: Frequently searched */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {frequentlySearched.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSearchTerm(item.query)}
                className="bg-white rounded-[14px] p-3.5 border border-[#E3EAE6] shadow-[0_1px_4px_rgba(0,0,0,0.03)] hover:shadow-md hover:-translate-y-0.5 transition-all text-left flex flex-col cursor-pointer group"
              >
                <h3 className="text-[15px] font-bold text-[#1D2421] leading-tight group-hover:text-[#006A4E] transition-colors">
                  {item.title}
                </h3>
                <p className="text-[13px] text-[#5C6662] mt-0.5 mb-2.5">{item.subtitle}</p>
                <div className="flex-1 w-full bg-[#FAFAFA] rounded-[10px] overflow-hidden flex items-center justify-center p-2 aspect-square">
                  <img
                    src={item.image}
                    alt={item.subtitle}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </button>
            ))}
          </div>

          {/* Column 5: Promo Carousel Card */}
          {currentSlide && (
            <div className="md:col-span-2 lg:col-span-3">
              <div
                className="relative rounded-[14px] overflow-hidden h-full min-h-[268px] flex flex-col justify-between p-4 border border-[#BCE2D2] shadow-[0_1px_4px_rgba(0,0,0,0.03)]"
                style={{ background: currentSlide.bgGradient }}
              >
                {currentSlide.image && (
                  <img
                    src={currentSlide.image}
                    alt={currentSlide.title}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover object-center opacity-95 pointer-events-none"
                  />
                )}

                <div
                  className="absolute inset-0 bg-gradient-to-b from-[#E5F7EF]/85 via-transparent to-[#CBEAD9]/75 pointer-events-none"
                  aria-hidden="true"
                />

                <div className="relative z-10 text-center pt-1">
                  <h3
                    className="text-[24px] font-extrabold tracking-tight leading-none drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]"
                    style={{ color: primaryColor }}
                  >
                    {currentSlide.title}
                  </h3>
                </div>

                <div className="relative z-10 flex flex-col items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectSearchTerm(currentSlide.filterQuery)}
                    className="h-[36px] px-7 rounded-full text-white text-[14px] font-semibold shadow-sm transition-opacity hover:opacity-90 cursor-pointer"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {currentSlide.ctaLabel}
                  </button>

                  <div className="flex items-center gap-1.5" role="tablist" aria-label="Featured slides">
                    {hotPickSlides.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setSlideIndex(idx)}
                        aria-label={`Slide ${idx + 1}: ${slide.title}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === slideIndex
                            ? 'w-3.5 bg-[#006A4E]'
                            : 'w-1.5 bg-[#006A4E]/30 hover:bg-[#006A4E]/60'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
