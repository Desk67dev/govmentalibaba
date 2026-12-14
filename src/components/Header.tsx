import React, { useState, useRef, useEffect } from 'react';
import {
  Globe,
  ShoppingCart,
  User,
  List,
  Camera,
  FileText,
  Search,
  ChevronDown,
  Check,
  X,
  LayoutDashboard,
  LogOut,
} from 'lucide-react';
import {
  AuthUser,
  CountryOption,
  CurrencyConfig,
  CategoryItem,
  SiteConfig,
} from '../types/marketplace';
import { COUNTRIES, CURRENCIES } from '../data/catalogData';

interface HeaderProps {
  siteConfig: SiteConfig;
  authUser: AuthUser | null;
  onOpenAdminPanel: () => void;
  onSignOut: () => void;
  isScrolled: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
  onOpenImageSearch: () => void;
  onOpenFileSearch: () => void;
  selectedCountry: CountryOption;
  onSelectCountry: (c: CountryOption) => void;
  selectedCurrency: CurrencyConfig;
  onSelectCurrency: (c: CurrencyConfig) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenAuth: (mode: 'signin' | 'register') => void;
  categories: CategoryItem[];
  activeCategory: string | null;
  onSelectCategory: (catId: string | null) => void;
  activeNavFilter: 'all' | 'verified' | 'dropshipping';
  onSelectNavFilter: (filter: 'all' | 'verified' | 'dropshipping') => void;
  onShowInfoToast: (msg: string) => void;
  onResetHome: () => void;
}

export const BangladeshGovBrand: React.FC<{
  siteConfig: SiteConfig;
  className?: string;
}> = ({ siteConfig, className = '' }) => {
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    setLogoFailed(false);
  }, [siteConfig.logoUrl]);

  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`}>
      {siteConfig.logoUrl && !logoFailed ? (
        <img
          src={siteConfig.logoUrl}
          alt={siteConfig.brandName}
          referrerPolicy="no-referrer"
          onError={() => setLogoFailed(true)}
          className="h-8 w-auto max-w-[140px] object-contain"
        />
      ) : (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle
            cx="18"
            cy="18"
            r="16.5"
            fill={siteConfig.primaryColor || '#006A4E'}
            stroke="#D4AF37"
            strokeWidth="1.6"
          />
          <circle
            cx="18"
            cy="18"
            r="12"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.45"
            strokeWidth="0.9"
            strokeDasharray="2 1.5"
          />
          <circle cx="18" cy="18" r="8.2" fill={siteConfig.accentColor || '#F42A41'} />
          <path
            d="M17.6 12.2L19.1 14.3L20.8 14.8L19.6 16.9L20.6 19.6L19.8 22.8L18.4 23.6L17.9 21.1L16.3 20.6L15.2 18.8L16.1 16.5L15.1 14.6L16.6 13.7L17.6 12.2Z"
            fill="#FDE68A"
          />
        </svg>
      )}
      <span
        className="text-[20px] font-extrabold tracking-tight leading-none whitespace-nowrap"
        style={{ color: siteConfig.primaryColor || '#006A4E' }}
      >
        {siteConfig.brandName}
        {siteConfig.brandAccent && (
          <span style={{ color: siteConfig.accentColor || '#F42A41' }}>
            {siteConfig.brandAccent}
          </span>
        )}
      </span>
    </span>
  );
};

const FlagBadge: React.FC<{ country: CountryOption }> = ({ country }) => {
  if (country.code === 'BD') {
    return (
      <span
        className="inline-flex items-center justify-center w-[18px] h-[13px] rounded-[2px] bg-[#006A4E] shrink-0 overflow-hidden border border-black/10"
        aria-hidden="true"
      >
        <span className="w-[7px] h-[7px] rounded-full bg-[#F42A41] -ml-0.5" />
      </span>
    );
  }
  return (
    <span
      className="inline-flex w-[18px] h-[13px] rounded-[2px] shrink-0 overflow-hidden border border-black/15"
      aria-hidden="true"
    >
      <span className="flex-1 h-full" style={{ backgroundColor: country.flagColors[0] }} />
      <span className="flex-1 h-full" style={{ backgroundColor: country.flagColors[1] }} />
      {country.flagColors[2] && (
        <span className="flex-1 h-full" style={{ backgroundColor: country.flagColors[2] }} />
      )}
    </span>
  );
};

export const Header: React.FC<HeaderProps> = ({
  siteConfig,
  authUser,
  onOpenAdminPanel,
  onSignOut,
  isScrolled,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onOpenImageSearch,
  onOpenFileSearch,
  selectedCountry,
  onSelectCountry,
  selectedCurrency,
  onSelectCurrency,
  cartCount,
  onOpenCart,
  onOpenAuth,
  categories,
  activeCategory,
  onSelectCategory,
  activeNavFilter,
  onSelectNavFilter,
  onShowInfoToast,
  onResetHome,
}) => {
  const [openDropdown, setOpenDropdown] = useState<'country' | 'currency' | 'categories' | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  const primaryColor = siteConfig.primaryColor || '#006A4E';

  return (
    <header
      ref={headerRef}
      className={`w-full bg-white z-40 transition-shadow duration-200 ${
        isScrolled
          ? 'sticky top-0 shadow-[0_2px_12px_rgba(0,0,0,0.08)] border-b border-[#E5ECE9]'
          : 'relative border-b border-transparent'
      }`}
    >
      {/* Official Government Institutional Masthead */}
      {!isScrolled && (
        <div className="w-full bg-[#F5F8F6] border-b border-[#E3EAE6] text-[11.5px] text-[#3B4440]">
          <div className="max-w-[1440px] mx-auto px-4 lg:px-8 h-[32px] flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 min-w-0">
              <span className="truncate font-medium">{siteConfig.mastheadText}</span>
            </div>
            <div className="hidden md:flex items-center gap-4 shrink-0 whitespace-nowrap">
              <button
                type="button"
                onClick={() =>
                  onShowInfoToast('Bangladesh National Portal (bangladesh.gov.bd) connected.')
                }
                className="hover:text-[#006A4E] transition-colors cursor-pointer"
              >
                bangladesh.gov.bd
              </button>
              <span className="text-[#CBD5D0]" aria-hidden="true">|</span>
              <button
                type="button"
                onClick={() =>
                  onShowInfoToast('DBID Verification: Verify registered Bangladeshi e-commerce entities.')
                }
                className="hover:text-[#006A4E] transition-colors cursor-pointer"
              >
                DBID Verify
              </button>
              <span className="text-[#CBD5D0]" aria-hidden="true">|</span>
              <span className="font-semibold tabular-nums" style={{ color: primaryColor }}>
                Helpline: 333
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Top Main Row */}
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 h-[64px] flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onResetHome}
          className="shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#006A4E] rounded-md py-1"
          aria-label={`${siteConfig.brandName} Home`}
        >
          <BangladeshGovBrand siteConfig={siteConfig} />
        </button>

        {/* Center Compact Pill Search Bar (visible when scrolled) */}
        {isScrolled && (
          <form
            onSubmit={handleFormSubmit}
            className="hidden md:flex flex-1 max-w-[600px] mx-2"
          >
            <div className="sticky-search-ring w-full">
              <div className="bg-white rounded-full h-[40px] pl-4 pr-1 flex items-center gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={siteConfig.heroSearchPlaceholder}
                  className="flex-1 bg-transparent text-[14px] text-[#1D2421] placeholder:text-[#767676] focus:outline-none min-w-0"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    className="p-1 text-[#767676] hover:text-[#1D2421] cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenImageSearch}
                  className="p-1.5 text-[#444444] hover:text-[#006A4E] transition-colors cursor-pointer shrink-0"
                  title="Image Search"
                  aria-label="Image Search"
                >
                  <Camera className="w-[18px] h-[18px] stroke-[1.8]" />
                </button>
                <button
                  type="button"
                  onClick={onOpenFileSearch}
                  className="p-1.5 text-[#444444] hover:text-[#006A4E] transition-colors cursor-pointer shrink-0"
                  title="Search with Tender/BOM File"
                  aria-label="Search with File"
                >
                  <FileText className="w-[18px] h-[18px] stroke-[1.8]" />
                </button>
                <button
                  type="submit"
                  className="h-[34px] px-5 rounded-full text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer shrink-0 whitespace-nowrap"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Search className="w-4 h-4 stroke-[2.2]" />
                  <span>Search</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Right Utility Controls + Login/Signup or Active User/Admin Controls */}
        <div className="flex items-center gap-2.5 sm:gap-4 text-[13px] text-[#1D2421] shrink-0">
          {/* Deliver to */}
          <div className="relative hidden lg:block">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'country' ? null : 'country')}
              className="flex flex-col items-start leading-tight hover:text-[#006A4E] transition-colors cursor-pointer py-1"
            >
              <span className="text-[11px] text-[#5C6662]">Deliver to:</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[13px] mt-0.5">
                <FlagBadge country={selectedCountry} />
                <span>{selectedCountry.code}</span>
              </span>
            </button>

            {openDropdown === 'country' && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-lg border border-[#E5ECE9] py-2 z-50">
                <p className="px-3.5 py-1.5 text-[12px] font-semibold text-[#5C6662]">
                  Delivery / Export Destination
                </p>
                {COUNTRIES.map((country) => (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => {
                      onSelectCountry(country);
                      setOpenDropdown(null);
                    }}
                    className="w-full px-3.5 py-2 text-left text-[13px] hover:bg-[#ECF7F3] flex items-center justify-between cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <FlagBadge country={country} />
                      <span>{country.name}</span>
                    </span>
                    {selectedCountry.code === country.code && (
                      <Check className="w-4 h-4 text-[#006A4E]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Language & Currency */}
          <div className="relative hidden xl:block">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'currency' ? null : 'currency')}
              className="inline-flex items-center gap-1.5 hover:text-[#006A4E] transition-colors cursor-pointer py-1.5 whitespace-nowrap"
            >
              <Globe className="w-[17px] h-[17px] stroke-[1.7] text-[#333333]" />
              <span className="font-medium">{selectedCurrency.label}</span>
            </button>

            {openDropdown === 'currency' && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-lg border border-[#E5ECE9] py-2 z-50">
                <p className="px-3.5 py-1.5 text-[12px] font-semibold text-[#5C6662]">
                  Language &amp; Currency
                </p>
                {CURRENCIES.map((curr) => (
                  <button
                    key={curr.code}
                    type="button"
                    onClick={() => {
                      onSelectCurrency(curr);
                      setOpenDropdown(null);
                    }}
                    className="w-full px-3.5 py-2 text-left text-[13px] hover:bg-[#ECF7F3] flex items-center justify-between cursor-pointer"
                  >
                    <span>{curr.label}</span>
                    {selectedCurrency.code === curr.code && (
                      <Check className="w-4 h-4 text-[#006A4E]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Cart */}
          <button
            type="button"
            onClick={onOpenCart}
            className="relative p-1.5 hover:text-[#006A4E] transition-colors cursor-pointer"
            aria-label={`Shopping cart (${cartCount} items)`}
          >
            <ShoppingCart className="w-[20px] h-[20px] stroke-[1.8]" />
            {cartCount > 0 && (
              <span
                className="absolute -top-0.5 -right-1 min-w-[17px] h-[17px] px-1 rounded-full text-white text-[10px] font-bold flex items-center justify-center tabular-nums"
                style={{ backgroundColor: siteConfig.accentColor || '#F42A41' }}
              >
                {cartCount}
              </span>
            )}
          </button>

          {/* Auth Controls */}
          {authUser ? (
            <div className="flex items-center gap-2 shrink-0">
              {authUser.role === 'admin' && (
                <button
                  type="button"
                  onClick={onOpenAdminPanel}
                  className="h-[34px] px-3.5 rounded-full text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 shadow-sm transition-opacity hover:opacity-95 cursor-pointer whitespace-nowrap"
                  style={{ backgroundColor: primaryColor }}
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Admin Panel</span>
                </button>
              )}

              <span className="hidden sm:inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1D2421] px-2.5 py-1 rounded-full bg-[#F4F6F5] border border-[#DCE5E0] max-w-[140px] truncate">
                <User className="w-3.5 h-3.5 text-[#006A4E] shrink-0" />
                <span className="truncate">{authUser.displayName}</span>
              </span>

              <button
                type="button"
                onClick={onSignOut}
                className="h-[34px] px-3 rounded-full border border-[#D4DFDA] hover:border-[#F42A41] hover:text-[#F42A41] text-[12.5px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('signin')}
                className="inline-flex items-center gap-1.5 hover:text-[#006A4E] transition-colors cursor-pointer whitespace-nowrap py-1"
              >
                <User className="w-[18px] h-[18px] stroke-[1.8]" />
                <span className="font-semibold">Log in</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="h-[35px] px-4 sm:px-5 rounded-full text-white text-[13px] font-semibold transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
                style={{ backgroundColor: primaryColor }}
              >
                Sign up
              </button>
            </>
          )}
        </div>
      </div>

      {/* Sub-Navigation Row */}
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 h-[38px] flex items-center justify-between gap-4 text-[13px] text-[#1D2421] border-t border-[#EEF2F0]">
        <nav className="flex items-center gap-5 sm:gap-6 overflow-x-auto no-scrollbar">
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'categories' ? null : 'categories')}
              className={`inline-flex items-center gap-1.5 font-medium hover:text-[#006A4E] transition-colors cursor-pointer whitespace-nowrap py-1 ${
                activeCategory ? 'text-[#006A4E]' : ''
              }`}
            >
              <List className="w-4 h-4 stroke-[2]" />
              <span>All categories</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60 hidden sm:inline" />
            </button>

            {openDropdown === 'categories' && (
              <div className="fixed sm:absolute left-4 sm:left-0 top-[142px] sm:top-full mt-1 w-[280px] bg-white rounded-xl shadow-xl border border-[#E5ECE9] py-2 z-50">
                <button
                  type="button"
                  onClick={() => {
                    onSelectCategory(null);
                    setOpenDropdown(null);
                  }}
                  className={`w-full px-4 py-2 text-left text-[13px] hover:bg-[#ECF7F3] flex items-center justify-between cursor-pointer ${
                    !activeCategory ? 'text-[#006A4E] font-semibold' : 'text-[#1D2421]'
                  }`}
                >
                  <span>All Categories</span>
                  {!activeCategory && <Check className="w-4 h-4 text-[#006A4E]" />}
                </button>
                <div className="my-1 border-t border-[#F0F0F0]" />
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat.id);
                      setOpenDropdown(null);
                    }}
                    className={`w-full px-4 py-2 text-left text-[13px] hover:bg-[#ECF7F3] flex items-center justify-between cursor-pointer ${
                      activeCategory === cat.id ? 'text-[#006A4E] font-semibold' : 'text-[#1D2421]'
                    }`}
                  >
                    <span>{cat.name}</span>
                    {activeCategory === cat.id && <Check className="w-4 h-4 text-[#006A4E]" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              onSelectNavFilter(activeNavFilter === 'verified' ? 'all' : 'verified')
            }
            className={`hover:text-[#006A4E] transition-colors cursor-pointer whitespace-nowrap py-1 ${
              activeNavFilter === 'verified' ? 'text-[#006A4E] font-semibold' : ''
            }`}
          >
            BSCIC &amp; SME Producers
          </button>

          <button
            type="button"
            onClick={() =>
              onSelectNavFilter(activeNavFilter === 'dropshipping' ? 'all' : 'dropshipping')
            }
            className={`hover:text-[#006A4E] transition-colors cursor-pointer whitespace-nowrap py-1 ${
              activeNavFilter === 'dropshipping' ? 'text-[#006A4E] font-semibold' : ''
            }`}
          >
            GI &amp; Heritage Crafts
          </button>
        </nav>

        <div className="hidden md:flex items-center gap-6 text-[12.5px] text-[#3B4440] shrink-0">
          <button
            type="button"
            onClick={() =>
              onShowInfoToast(
                'Ministry of Commerce, People’s Republic of Bangladesh — National Digital Commerce Initiative.'
              )
            }
            className="hover:text-[#006A4E] transition-colors cursor-pointer whitespace-nowrap"
          >
            Ministry of Commerce
          </button>
          <button
            type="button"
            onClick={() =>
              onShowInfoToast(
                'National Helpline 333: 24/7 citizen & SME buyer protection desk.'
              )
            }
            className="hover:text-[#006A4E] transition-colors cursor-pointer whitespace-nowrap"
          >
            Helpdesk (333)
          </button>
          <button
            type="button"
            onClick={() =>
              onShowInfoToast(
                'EPB Export Portal: Direct B2B customs clearance & export incentives for Made-in-Bangladesh goods.'
              )
            }
            className="hover:text-[#006A4E] transition-colors cursor-pointer whitespace-nowrap"
          >
            EPB Export Portal
          </button>
          <button
            type="button"
            onClick={() =>
              onShowInfoToast(
                'SME Registration: Enlist your BSCIC/DBID-verified factory on ekHaat.gov.bd.'
              )
            }
            className="hover:text-[#006A4E] transition-colors cursor-pointer whitespace-nowrap"
          >
            Sell as SME
          </button>
        </div>
      </div>
    </header>
  );
};
