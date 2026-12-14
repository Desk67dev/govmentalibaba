import { CountryOption, CurrencyConfig, Product } from '../types/marketplace';

export const CURRENCIES: CurrencyConfig[] = [
  { code: 'BDT', label: 'English - BDT', symbol: '৳', rateFromBDT: 1 },
  { code: 'USD', label: 'English - USD', symbol: '$', rateFromBDT: 1 / 120 },
  { code: 'EUR', label: 'English - EUR', symbol: '€', rateFromBDT: 1 / 130 },
];

export const COUNTRIES: CountryOption[] = [
  { code: 'BD', name: 'Bangladesh', flagColors: ['#006A4E', '#F42A41'] },
  { code: 'IN', name: 'India', flagColors: ['#FF9933', '#FFFFFF', '#138808'] },
  { code: 'DE', name: 'Germany', flagColors: ['#000000', '#DD0000', '#FFCE00'] },
  { code: 'FR', name: 'France', flagColors: ['#0055A4', '#FFFFFF', '#EF4135'] },
  { code: 'IT', name: 'Italy', flagColors: ['#009246', '#FFFFFF', '#CE2B37'] },
  { code: 'AE', name: 'United Arab Emirates', flagColors: ['#00732F', '#FFFFFF', '#000000'] },
  { code: 'US', name: 'United States', flagColors: ['#B22234', '#FFFFFF', '#3C3B6E'] },
  { code: 'GB', name: 'United Kingdom', flagColors: ['#012169', '#FFFFFF', '#C8102E'] },
];

function convert(amountBDT: number, currency: CurrencyConfig): number {
  return amountBDT * currency.rateFromBDT;
}

export function formatSinglePrice(
  amountBDT: number | undefined,
  currency: CurrencyConfig
): string {
  const value = convert(amountBDT ?? 0, currency);
  const fractionDigits = currency.code === 'BDT' ? 0 : 2;
  const formatted = value.toLocaleString('en-US', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
  return `${currency.symbol}${formatted}`;
}

export function formatProductPrice(product: Product, currency: CurrencyConfig): string {
  const min = formatSinglePrice(product.priceMinBDT, currency);
  if (product.priceMaxBDT && product.priceMaxBDT > product.priceMinBDT) {
    return `${min} - ${formatSinglePrice(product.priceMaxBDT, currency)}`;
  }
  return min;
}
