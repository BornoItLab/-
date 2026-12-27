import { useMemo } from 'react';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Minus } from 'lucide-react';
import { CATEGORY_LABEL_MAP } from '../data/marketData';
import type { PriceTrend, Product, Shop } from '../types/market';
import { formatNumberBn, formatTaka, getTrendLabel } from '../utils/format';

interface PriceComparisonTableProps {
  products: Product[];
  shops: Shop[];
  onSelectShop: (shopId: string) => void;
  onSelectProduct: (productId: string) => void;
  onResetFilters: () => void;
}

interface AggregatedPriceRow {
  name: string;
  category: Product['category'];
  unit: string;
  minPrice: number;
  maxPrice: number;
  avgPrice: number;
  shopCount: number;
  cheapestProductId: string;
  cheapestShopId: string;
  cheapestShopName: string;
  trend: PriceTrend;
  updatedAt: string;
}

export function PriceComparisonTable({
  products,
  shops,
  onSelectShop,
  onSelectProduct,
  onResetFilters,
}: PriceComparisonTableProps) {
  const shopMap = useMemo(() => new Map(shops.map((s) => [s.id, s])), [shops]);

  const rows = useMemo<AggregatedPriceRow[]>(() => {
    const grouped = new Map<string, Product[]>();
    for (const product of products) {
      const key = `${product.name.trim()}__${product.unit.trim()}`;
      const existing = grouped.get(key) ?? [];
      existing.push(product);
      grouped.set(key, existing);
    }

    const result: AggregatedPriceRow[] = [];
    grouped.forEach((group) => {
      const sorted = [...group].sort((a, b) => a.price - b.price);
      const cheapest = sorted[0];
      const maxPrice = sorted[sorted.length - 1].price;
      const avgPrice =
        group.reduce((sum, item) => sum + item.price, 0) / group.length;
      const cheapestShop = shopMap.get(cheapest.shopId);

      result.push({
        name: cheapest.name,
        category: cheapest.category,
        unit: cheapest.unit,
        minPrice: cheapest.price,
        maxPrice,
        avgPrice,
        shopCount: new Set(group.map((g) => g.shopId)).size,
        cheapestProductId: cheapest.id,
        cheapestShopId: cheapest.shopId,
        cheapestShopName: cheapestShop?.name ?? 'কাপাসিয়া বাজার',
        trend: cheapest.trend,
        updatedAt: cheapest.updatedAt,
      });
    });

    return result.sort((a, b) => b.shopCount - a.shopCount || a.name.localeCompare(b.name, 'bn'));
  }, [products, shopMap]);

  if (rows.length === 0) {
    return (
      <div className="py-16 text-center bg-white border border-[#E2E6DF] rounded-xl">
        <p className="font-display text-lg font-semibold text-[#171E19] mb-1">
          এই ফিল্টারে কোনো পণ্যের দর পাওয়া যায়নি
        </p>
        <p className="text-sm text-[#56635A] mb-5">
          অন্য ক্যাটাগরি বা সার্চ শব্দ ব্যবহার করে দেখুন।
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="px-4 py-2 text-sm font-semibold text-[#165B3A] bg-[#EBF3EE] hover:bg-[#dceae1] rounded-lg transition-colors cursor-pointer"
        >
          সব বাজারদর দেখুন
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#E2E6DF] rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-[#E2E6DF] bg-[#F8F9F7] flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-[#171E19]">
            আজকের হালনাগাদ খুচরা বাজারদর তালিকা
          </h3>
          <p className="text-xs text-[#56635A]">
            একাধিক দোকানের দামের ভিত্তিতে সর্বনিম্ন, সর্বোচ্চ ও গড় মূল্য দেখানো হচ্ছে।
          </p>
        </div>
        <span className="text-xs font-medium text-[#56635A] tabular-nums">
          মোট {formatNumberBn(rows.length)}টি পণ্য
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E2E6DF] text-xs font-semibold text-[#56635A] bg-white">
              <th className="py-3.5 px-5">পণ্যের নাম</th>
              <th className="py-3.5 px-4">ক্যাটাগরি</th>
              <th className="py-3.5 px-4">একক</th>
              <th className="py-3.5 px-4 text-right">সর্বনিম্ন দাম</th>
              <th className="py-3.5 px-4 text-right">সর্বোচ্চ দাম</th>
              <th className="py-3.5 px-4 text-right">গড় দাম</th>
              <th className="py-3.5 px-4">দরের অবস্থা</th>
              <th className="py-3.5 px-5">সবচেয়ে সাশ্রয়ী দোকান</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E6DF] text-sm">
            {rows.map((row) => (
              <tr
                key={`${row.name}-${row.unit}`}
                className="hover:bg-[#F8F9F7]/80 transition-colors"
              >
                <td className="py-3.5 px-5">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(row.cheapestProductId)}
                    className="font-semibold text-[#171E19] hover:text-[#165B3A] text-left cursor-pointer"
                  >
                    {row.name}
                  </button>
                  <p className="text-xs text-[#56635A] mt-0.5 tabular-nums">
                    {formatNumberBn(row.shopCount)}টি দোকানের তথ্য · {row.updatedAt}
                  </p>
                </td>
                <td className="py-3.5 px-4 text-[#56635A] whitespace-nowrap">
                  {CATEGORY_LABEL_MAP[row.category]}
                </td>
                <td className="py-3.5 px-4 text-[#56635A] whitespace-nowrap">
                  প্রতি {row.unit}
                </td>
                <td className="py-3.5 px-4 text-right font-bold text-[#165B3A] tabular-nums whitespace-nowrap">
                  {formatTaka(row.minPrice)}
                </td>
                <td className="py-3.5 px-4 text-right font-medium text-[#171E19] tabular-nums whitespace-nowrap">
                  {formatTaka(row.maxPrice)}
                </td>
                <td className="py-3.5 px-4 text-right text-[#56635A] tabular-nums whitespace-nowrap">
                  {formatTaka(row.avgPrice)}
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium ${
                      row.trend === 'down'
                        ? 'text-[#165B3A]'
                        : row.trend === 'up'
                        ? 'text-[#9E2A2B]'
                        : 'text-[#56635A]'
                    }`}
                  >
                    {row.trend === 'down' && <ArrowDownRight className="w-3.5 h-3.5" />}
                    {row.trend === 'up' && <ArrowUpRight className="w-3.5 h-3.5" />}
                    {row.trend === 'stable' && <Minus className="w-3.5 h-3.5" />}
                    <span>{getTrendLabel(row.trend)}</span>
                  </span>
                </td>
                <td className="py-3.5 px-5 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onSelectShop(row.cheapestShopId)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#165B3A] hover:text-[#10462C] cursor-pointer"
                  >
                    <span>{row.cheapestShopName}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
