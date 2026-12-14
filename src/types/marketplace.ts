export type SearchMode = 'ai' | 'products' | 'manufacturers' | 'worldwide';

export type CurrencyCode = 'BDT' | 'USD' | 'EUR';

export interface CurrencyConfig {
  code: CurrencyCode;
  label: string;
  symbol: string;
  rateFromBDT: number;
}

export interface CountryOption {
  code: string;
  name: string;
  flagColors: [string, string, string?];
}

export interface CategoryItem {
  id: string;
  name: string;
  iconKey:
    | 'star'
    | 'apparel'
    | 'electronics'
    | 'sports'
    | 'jewelry'
    | 'home'
    | 'packaging'
    | 'toys';
  subcategories: string[];
}

export interface FrequentlySearchedItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  query: string;
}

export interface HotPickSlide {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  accentColor: string;
  bgGradient: string;
  image?: string;
  filterQuery: string;
}

export type ProductVisualType =
  | 'biometric-padlock'
  | 'rfid-cards-img'
  | 'rfid-blocking-card'
  | 'google-review-nfc'
  | 'smart-keychain-img'
  | 'fluxlink-nfc-tags'
  | 'pvc-membership-card'
  | 'gps-tracker-keychain'
  | 'jewelry-price-tags'
  | 'stash-charger-box'
  | 'wireless-key-finder'
  | 'customized-qr-cards'
  | 'laptop-studio-img'
  | 'sneaker-studio-img'
  | 'smartphone-studio-img'
  | 'jamdani-saree'
  | 'jute-basket'
  | 'nakshi-kantha';

export interface Product {
  id: string;
  title: string;
  category: string;
  badges?: ('BSTI' | 'BSCIC' | 'GI-BD' | 'SALE' | 'ECO')[];
  brandBadge?: string;
  highlightText?: string;
  highlightIcon?: 'check' | 'flame' | 'delivery';
  priceMinBDT: number;
  priceMaxBDT?: number;
  originalPriceBDT?: number;
  discountText?: string;
  moq: number;
  moqUnit: string;
  soldCount?: number;
  verified: boolean;
  years: number;
  origin: string;
  supplierName: string;
  visualType: ProductVisualType;
  imageUrl?: string;
  isHotPick?: boolean;
  isDropshipping?: boolean;
  description: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface TrustItemConfig {
  title: string;
  description: string;
}

export interface SiteConfig {
  siteTitle: string;
  brandName: string;
  brandAccent: string;
  logoUrl: string;
  faviconUrl: string;
  mastheadText: string;
  promoBannerText: string;
  promoBannerCta: string;
  heroSearchPlaceholder: string;
  primaryColor: string;
  accentColor: string;
  discoverTitle: string;
  discoverSubtitle: string;
  discoverCta: string;
  trustItems: TrustItemConfig[];
  footerDescription: string;
  footerAddress: string;
  footerHelpline: string;
  footerEmail: string;
  footerCopyright: string;
  footerGateways: string[];
}

export interface CmsState {
  siteConfig: SiteConfig;
  products: Product[];
  categories: CategoryItem[];
  frequentlySearched: FrequentlySearchedItem[];
  hotPickSlides: HotPickSlide[];
}

export interface AuthUser {
  uid: string;
  username: string;
  displayName: string;
  email?: string;
  role: 'user' | 'admin';
  provider: 'local' | 'firebase';
}
