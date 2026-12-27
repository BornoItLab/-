import { ArrowRight, Clock, MapPin, Phone, Star } from 'lucide-react';
import { CATEGORY_LABEL_MAP } from '../data/marketData';
import type { Product, Shop } from '../types/market';
import { formatNumberBn, formatTaka, toBengaliDigits } from '../utils/format';
import { MarketImage } from './MarketImage';

interface ShopDirectoryProps {
  shops: Shop[];
  products: Product[];
  onSelectShop: (shopId: string) => void;
  onResetFilters: () => void;
}

export function ShopDirectory({
  shops,
  products,
  onSelectShop,
  onResetFilters,
}: ShopDirectoryProps) {
  if (shops.length === 0) {
    return (
      <div className="py-16 text-center bg-white border border-[#E2E6DF] rounded-xl">
        <p className="font-display text-lg font-semibold text-[#171E19] mb-1">
          কোনো দোকান খুঁজে পাওয়া যায়নি
        </p>
        <p className="text-sm text-[#56635A] mb-5">
          অন্য নাম বা ক্যাটাগরি দিয়ে আবার চেষ্টা করুন।
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="px-4 py-2 text-sm font-semibold text-[#165B3A] bg-[#EBF3EE] hover:bg-[#dceae1] rounded-lg transition-colors cursor-pointer"
        >
          সব দোকান দেখুন
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {shops.map((shop) => {
        const shopProducts = products.filter((p) => p.shopId === shop.id);
        const minPrice = shopProducts.length
          ? Math.min(...shopProducts.map((p) => p.price))
          : 0;
        const maxPrice = shopProducts.length
          ? Math.max(...shopProducts.map((p) => p.price))
          : 0;
        const categorySummary = shop.categories
          .map((cat) => CATEGORY_LABEL_MAP[cat])
          .join(' · ');

        return (
          <article
            key={shop.id}
            className="group bg-white border border-[#E2E6DF] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-[#cfd6cb]"
          >
            <button
              type="button"
              onClick={() => onSelectShop(shop.id)}
              className="block text-left cursor-pointer"
            >
              <div className="aspect-[16/9] bg-[#EBF3EE] overflow-hidden relative">
                <MarketImage
                  src={shop.imageUrl}
                  alt={shop.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  fallbackLabel={shop.name}
                />
              </div>
            </button>

            <div className="p-5 flex-1 flex flex-col">
              <div className="flex items-center justify-between gap-2 text-xs text-[#56635A] mb-1.5">
                <span className="truncate">{categorySummary}</span>
                <span className="inline-flex items-center gap-1 shrink-0 tabular-nums text-[#171E19] font-medium">
                  <Star className="w-3.5 h-3.5 text-[#A15207] fill-[#A15207]" />
                  {toBengaliDigits(shop.rating.toFixed(1))}
                </span>
              </div>

              <h3 className="font-display text-lg font-bold text-[#171E19] leading-snug mb-1">
                <button
                  type="button"
                  onClick={() => onSelectShop(shop.id)}
                  className="text-left hover:text-[#165B3A] transition-colors cursor-pointer"
                >
                  {shop.name}
                </button>
              </h3>

              <p className="text-sm text-[#56635A] line-clamp-2 mb-4">
                {shop.specialty} · স্বত্বাধিকারী: {shop.ownerName}
              </p>

              <div className="space-y-1.5 text-[13px] text-[#56635A] mb-5">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-[#165B3A]" strokeWidth={2} />
                  <span className="truncate">{shop.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 shrink-0 text-[#165B3A]" strokeWidth={2} />
                  <span className="truncate">{shop.openHours}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 shrink-0 text-[#165B3A]" strokeWidth={2} />
                  <span className="tabular-nums">{shop.phone}</span>
                </div>
              </div>

              <div className="mt-auto pt-4 border-t border-[#E2E6DF] flex items-center justify-between gap-3">
                <div className="text-xs text-[#56635A] tabular-nums">
                  <span className="font-semibold text-[#171E19]">
                    {formatNumberBn(shopProducts.length)}টি পণ্য
                  </span>
                  {shopProducts.length > 0 && (
                    <>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>
                        {formatTaka(minPrice)} – {formatTaka(maxPrice)}
                      </span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectShop(shop.id)}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#165B3A] hover:text-[#10462C] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>দাম দেখুন</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
