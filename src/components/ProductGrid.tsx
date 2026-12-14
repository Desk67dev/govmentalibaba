import React from 'react';
import { Check, Flame, RotateCcw, SlidersHorizontal, ScanSearch, ShieldCheck } from 'lucide-react';
import { CurrencyConfig, Product } from '../types/marketplace';
import { formatProductPrice, formatSinglePrice } from '../data/catalogData';
import { ProductArtwork } from './ProductArtwork';

interface ProductGridProps {
  products: Product[];
  currency: CurrencyConfig;
  searchQuery: string;
  activeCategoryName: string | null;
  activeNavFilter: 'all' | 'verified' | 'dropshipping';
  onClearFilters: () => void;
  onSelectProduct: (product: Product) => void;
  onFindSimilar: (product: Product) => void;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  currency,
  searchQuery,
  activeCategoryName,
  activeNavFilter,
  onClearFilters,
  onSelectProduct,
  onFindSimilar,
}) => {
  const hasActiveFilter =
    searchQuery.trim().length > 0 || activeCategoryName !== null || activeNavFilter !== 'all';

  return (
    <section className="w-full bg-[#F4F6F5] pt-5 lg:pt-9 pb-16">
      <div className="max-w-[1320px] mx-auto px-4 lg:px-8">
        {/* Contextual Filter Banner */}
        {hasActiveFilter && (
          <div className="mb-4 bg-white rounded-xl px-4 py-2.5 border border-[#E3EAE6] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[13px] text-[#3B4440]">
              <SlidersHorizontal className="w-4 h-4 text-[#006A4E]" />
              <span>
                Showing <strong className="tabular-nums text-[#1D2421]">{products.length}</strong> results
                {searchQuery.trim() && (
                  <>
                    {' '}
                    for &ldquo;<strong className="text-[#1D2421]">{searchQuery}</strong>&rdquo;
                  </>
                )}
                {activeCategoryName && (
                  <>
                    {' '}
                    in <strong className="text-[#1D2421]">{activeCategoryName}</strong>
                  </>
                )}
                {activeNavFilter === 'verified' && (
                  <>
                    {' '}
                    · <strong className="text-[#006A4E]">BSCIC &amp; Govt. Verified</strong>
                  </>
                )}
                {activeNavFilter === 'dropshipping' && (
                  <>
                    {' '}
                    · <strong className="text-[#F42A41]">GI &amp; Heritage Crafts</strong>
                  </>
                )}
              </span>
            </div>

            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#006A4E] hover:text-[#004D38] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset filters</span>
            </button>
          </div>
        )}

        {/* Empty State */}
        {products.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-[#E3EAE6]">
            <p className="text-[16px] font-bold text-[#1D2421]">
              No matching Bangladeshi SME products found
            </p>
            <p className="text-[13.5px] text-[#5C6662] mt-1">
              Try adjusting your search keywords or resetting the active category filter.
            </p>
            <button
              type="button"
              onClick={onClearFilters}
              className="mt-4 h-[38px] px-6 rounded-full bg-[#006A4E] hover:bg-[#00543D] text-white text-[13px] font-semibold transition-colors cursor-pointer"
            >
              Show all products
            </button>
          </div>
        ) : (
          /* 6-Column Product Feed */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {products.map((product) => (
              <article
                key={product.id}
                className="group bg-white rounded-[12px] p-2.5 border border-[#E6ECE9] hover:border-[#C5D6CE] hover:shadow-[0_6px_18px_rgba(0,106,78,0.08)] transition-all flex flex-col cursor-pointer"
                onClick={() => onSelectProduct(product)}
              >
                {/* Product Image Square Container */}
                <div className="relative aspect-square w-full rounded-[8px] bg-[#F7F9F8] overflow-hidden mb-2.5">
                  <ProductArtwork product={product} />

                  {/* Bottom-left visual search camera-frame button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onFindSimilar(product);
                    }}
                    title="Find similar products"
                    aria-label={`Find similar to ${product.title}`}
                    className="absolute left-2 bottom-2 w-7 h-7 rounded-[7px] bg-white/95 hover:bg-white shadow-sm border border-black/10 flex items-center justify-center text-[#3B4440] hover:text-[#006A4E] transition-colors cursor-pointer"
                  >
                    <ScanSearch className="w-4 h-4 stroke-[1.8]" />
                  </button>
                </div>

                {/* Certifications / SALE Micro-Row */}
                {(product.badges?.length || product.brandBadge) && (
                  <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                    {product.badges?.includes('SALE') && (
                      <span className="inline-flex items-center px-1.5 py-[1px] rounded-[3px] bg-[#F42A41] text-white text-[10px] font-extrabold tracking-wide leading-tight">
                        SUBSIDY
                      </span>
                    )}
                    {product.badges?.includes('GI-BD') && (
                      <span className="inline-flex items-center px-1.5 py-[1px] rounded-[3px] bg-[#006A4E] text-white text-[9.5px] font-bold tracking-wide leading-tight">
                        GI-BD
                      </span>
                    )}
                    {product.badges?.includes('ECO') && (
                      <span
                        className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#15803D] text-white text-[9px] font-bold"
                        title="Eco-friendly Bangladeshi jute/natural product"
                      >
                        ✦
                      </span>
                    )}
                    {product.badges?.includes('BSTI') && (
                      <span className="text-[10.5px] font-extrabold text-[#1D2421] tracking-tight">
                        BSTI
                      </span>
                    )}
                    {product.badges?.includes('BSCIC') && (
                      <span className="text-[10.5px] font-extrabold text-[#006A4E] tracking-tight">
                        BSCIC
                      </span>
                    )}
                    {product.brandBadge && (
                      <span className="text-[10px] font-bold text-[#006A4E] tracking-wide">
                        {product.brandBadge}
                      </span>
                    )}
                  </div>
                )}

                {/* Product Title (2-line clamp) */}
                <h3 className="text-[12.5px] leading-[1.35] text-[#1D2421] group-hover:text-[#006A4E] transition-colors line-clamp-2 min-h-[34px]">
                  {product.title}
                </h3>

                {/* Highlight Tag Line */}
                {product.highlightText && (
                  <p
                    className={`mt-1 text-[11px] flex items-center gap-1 truncate ${
                      product.highlightIcon === 'flame'
                        ? 'text-[#F42A41]'
                        : product.highlightIcon === 'delivery'
                        ? 'text-[#006A4E]'
                        : 'text-[#5C6662]'
                    }`}
                  >
                    {product.highlightIcon === 'check' && (
                      <Check className="w-3 h-3 shrink-0 stroke-[2.2] text-[#006A4E]" />
                    )}
                    {product.highlightIcon === 'flame' && (
                      <Flame className="w-3 h-3 shrink-0" />
                    )}
                    {product.highlightIcon === 'delivery' && (
                      <span className="w-3 h-3 rounded-full bg-[#006A4E] text-white inline-flex items-center justify-center text-[8px] font-bold shrink-0">
                        ✓
                      </span>
                    )}
                    <span className="truncate">{product.highlightText}</span>
                  </p>
                )}

                {/* Bottom Pricing + MOQ + Supplier Verification Pinned */}
                <div className="mt-auto pt-2">
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    <span className="text-[15px] font-extrabold text-[#1D2421] tabular-nums tracking-tight">
                      {formatProductPrice(product, currency)}
                    </span>
                    {product.originalPriceBDT && (
                      <span className="text-[11px] text-[#888888] line-through tabular-nums">
                        {formatSinglePrice(product.originalPriceBDT, currency)}
                      </span>
                    )}
                  </div>

                  {product.discountText && (
                    <p className="text-[11.5px] font-semibold text-[#F42A41] mt-0.5">
                      {product.discountText}
                    </p>
                  )}

                  <p className="text-[11.5px] text-[#3B4440] mt-0.5 tabular-nums truncate">
                    MOQ: {product.moq} {product.moqUnit}
                    {product.soldCount !== undefined && (
                      <span className="text-[#767676] ml-1.5">{product.soldCount} sold</span>
                    )}
                  </p>

                  <p className="text-[11px] text-[#5C6662] mt-1 flex items-center gap-1 truncate tabular-nums">
                    {product.verified && (
                      <span className="inline-flex items-center gap-0.5 font-extrabold text-[#006A4E] mr-0.5">
                        <ShieldCheck className="w-3 h-3 shrink-0" />
                        <span>Verified</span>
                      </span>
                    )}
                    {product.verified && <span aria-hidden="true">·</span>}
                    <span>{product.years} yr{product.years > 1 ? 's' : ''}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.origin}</span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
