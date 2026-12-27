import type { PriceTrend, StockStatus } from '../types/market';

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBengaliDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => BENGALI_DIGITS[Number(digit)] ?? digit);
}

export function formatTaka(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = rounded.toLocaleString('en-IN');
  return `৳${toBengaliDigits(formatted)}`;
}

export function formatNumberBn(num: number): string {
  return toBengaliDigits(num.toLocaleString('en-IN'));
}

export function getStockLabel(status: StockStatus): string {
  switch (status) {
    case 'in_stock':
      return 'পাওয়া যাচ্ছে';
    case 'limited':
      return 'সীমিত স্টক';
    case 'out_of_stock':
      return 'স্টক শেষ';
  }
}

export function getTrendLabel(trend: PriceTrend): string {
  switch (trend) {
    case 'down':
      return 'কমেছে';
    case 'up':
      return 'বেড়েছে';
    case 'stable':
      return 'স্থিতিশীল';
  }
}

export function getCurrentTimeLabel(): string {
  const now = new Date();
  const hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const period = hours >= 12 ? 'দুপুর/বিকাল' : 'সকাল';
  const h12 = hours % 12 || 12;
  return `আজ ${hours >= 18 ? 'সন্ধ্যা' : period} ${toBengaliDigits(h12)}:${toBengaliDigits(minutes)}`;
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}
