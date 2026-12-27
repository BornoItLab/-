import { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Clock,
  MapPin,
  Minus,
  Phone,
  Plus,
  Star,
  Truck,
} from 'lucide-react';
import { CATEGORY_LABEL_MAP } from '../data/marketData';
import type { CartItem, CategoryId, Product, Shop } from '../types/market';
import {
  formatNumberBn,
  formatTaka,
  getStockLabel,
  getTrendLabel,
  toBengaliDigits,
} from '../utils/format';
import { MarketImage } from './MarketImage';

interface ShopDetailViewProps {
  shop: Shop;
  products: Product[];
  cart: CartItem[];
  onBack: () => void;
  onAddToCart: (productId: string) => void;
  onUpdateCartQty: (productId: string, delta: number) => void;
  onSelectProduct: (productId: string) => void;
  onOpenAddProduct: (shopId: string) => void;
}

export function ShopDetailView({
  shop,
  products,
  cart,
  onBack,
  onAddToCart,
  onUpdateCartQty,
  onSelectProduct,
  onOpenAddProduct,
}: ShopDetailViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');

  const shopProducts = useMemo(
    () => products.filter((p) => p.shopId === shop.id),
    [products, shop.id]
  );

  const availableCategories = useMemo(() => {
    const set = new Set(shopProducts.map((p) => p.category));
    return Array.from(set);
  }, [shopProducts]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'all') return shopProducts;
    return shopProducts.filter((p) => p.category === selectedCategory);
  }, [shopProducts, selectedCategory]);

  const getQtyInCart = (productId: string) =>
    cart.find((item) => item.productId === productId)?.quantity ?? 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#165B3A] hover:text-[#10462C] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>দোকান তালিকায় ফিরে যান</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenAddProduct(shop.id)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#165B3A] hover:bg-[#10462C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>এই দোকানে পণ্য যোগ করুন</span>
        </button>
      </div>

      {/* Shop header block */}
      <div className="bg-white border border-[#E2E6DF] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto bg-[#EBF3EE]">
          <MarketImage
            src={shop.imageUrl}
            alt={shop.name}
            className="w-full h-full object-cover"
            fallbackLabel={shop.name}
          />
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#56635A] mb-2">
            <span>{shop.verified ? 'নিবন্ধিত দোকান' : 'স্থানীয় দোকান'}</span>
            <span aria-hidden="true">·</span>
            <span>স্থাপিত {shop.establishedYear}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-[#171E19] font-medium tabular-nums">
              <Star className="w-3.5 h-3.5 text-[#A15207] fill-[#A15207]" />
              {toBengaliDigits(shop.rating.toFixed(1))}
            </span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171E19] mb-2">
            {shop.name}
          </h2>
          <p className="text-[15px] text-[#56635A] leading-relaxed mb-5 max-w-2xl">
            {shop.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#171E19] pt-4 border-t border-[#E2E6DF]">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#165B3A] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#56635A]">দোকানের ঠিকানা</p>
                <p className="font-medium">{shop.location}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#165B3A] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#56635A]">খোলার সময়</p>
                <p className="font-medium">{shop.openHours}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-[#165B3A] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#56635A]">স্বত্বাধিকারী ও যোগাযোগ</p>
                <p className="font-medium tabular-nums">
                  {shop.ownerName} · {shop.phone}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Truck className="w-4 h-4 text-[#165B3A] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#56635A]">হোম ডেলিভারি</p>
                <p className="font-medium">
                  {shop.deliveryAvailable
                    ? 'কাপাসিয়া সদরে হোম ডেলিভারি চালু'
                    : 'শুধুমাত্র সরাসরি দোকান থেকে সংগ্রহ'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Itemized price list inside this shop */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold text-[#171E19]">
              এই দোকানের পণ্যের দাম তালিকা ({formatNumberBn(filteredProducts.length)}টি)
            </h3>
            <p className="text-sm text-[#56635A]">
              যে কোনো পণ্যে ক্লিক করে বিস্তারিত ও অন্যান্য দোকানের দাম তুলনা করুন।
            </p>
          </div>

          {availableCategories.length > 1 && (
            <div className="flex items-center gap-1 p-1 bg-[#EAECE8] rounded-lg overflow-x-auto max-w-full">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-white text-[#171E19] shadow-sm'
                    : 'text-[#56635A] hover:text-[#171E19]'
                }`}
              >
                সব
              </button>
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-white text-[#171E19] shadow-sm'
                      : 'text-[#56635A] hover:text-[#171E19]'
                  }`}
                >
                  {CATEGORY_LABEL_MAP[cat]}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-[#E2E6DF] rounded-xl overflow-hidden">
          {filteredProducts.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-[#56635A]">এই দোকানে এখনো কোনো পণ্য যোগ করা হয়নি।</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E6DF] bg-[#F8F9F7] text-xs font-semibold text-[#56635A]">
                    <th className="py-3.5 px-5">পণ্যের নাম</th>
                    <th className="py-3.5 px-4">ক্যাটাগরি</th>
                    <th className="py-3.5 px-4 text-right">বর্তমান দাম</th>
                    <th className="py-3.5 px-4">দরের অবস্থা</th>
                    <th className="py-3.5 px-4">প্রাপ্যতা</th>
                    <th className="py-3.5 px-5 text-right">অর্ডার / ব্যাগ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6DF] text-sm">
                  {filteredProducts.map((product) => {
                    const qty = getQtyInCart(product.id);
                    const isOut = product.stock === 'out_of_stock';
                    return (
                      <tr
                        key={product.id}
                        className="hover:bg-[#F8F9F7]/70 transition-colors"
                      >
                        <td className="py-3.5 px-5">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product.id)}
                            className="font-semibold text-[#171E19] hover:text-[#165B3A] text-left cursor-pointer"
                          >
                            {product.name}
                          </button>
                          <p className="text-xs text-[#56635A] mt-0.5">
                            {product.origin ? `${product.origin} · ` : ''}
                            {product.updatedAt}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-[#56635A] whitespace-nowrap">
                          {CATEGORY_LABEL_MAP[product.category]}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap tabular-nums">
                          <span className="font-bold text-[#171E19]">
                            {formatTaka(product.price)}
                          </span>
                          <span className="text-xs text-[#56635A]">
                            {' '}
                            / {product.unit}
                          </span>
                          {product.previousPrice && product.previousPrice !== product.price && (
                            <p className="text-xs text-[#78857C] line-through">
                              {formatTaka(product.previousPrice)}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-medium ${
                              product.trend === 'down'
                                ? 'text-[#165B3A]'
                                : product.trend === 'up'
                                ? 'text-[#9E2A2B]'
                                : 'text-[#56635A]'
                            }`}
                          >
                            {product.trend === 'down' && (
                              <ArrowDownRight className="w-3.5 h-3.5" />
                            )}
                            {product.trend === 'up' && (
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            )}
                            {product.trend === 'stable' && (
                              <Minus className="w-3.5 h-3.5" />
                            )}
                            <span>{getTrendLabel(product.trend)}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs font-medium">
                          <span
                            className={
                              product.stock === 'in_stock'
                                ? 'text-[#165B3A]'
                                : product.stock === 'limited'
                                ? 'text-[#A15207]'
                                : 'text-[#9E2A2B]'
                            }
                          >
                            {getStockLabel(product.stock)}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          {isOut ? (
                            <span className="text-xs text-[#78857C]">স্টক নেই</span>
                          ) : qty > 0 ? (
                            <div className="inline-flex items-center border border-[#165B3A] rounded-lg overflow-hidden bg-white">
                              <button
                                type="button"
                                onClick={() => onUpdateCartQty(product.id, -1)}
                                className="w-8 h-8 flex items-center justify-center text-[#165B3A] hover:bg-[#EBF3EE] transition-colors cursor-pointer"
                                aria-label="পরিমাণ কমান"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-2.5 text-sm font-semibold text-[#171E19] tabular-nums">
                                {toBengaliDigits(qty)}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateCartQty(product.id, 1)}
                                className="w-8 h-8 flex items-center justify-center text-[#165B3A] hover:bg-[#EBF3EE] transition-colors cursor-pointer"
                                aria-label="পরিমাণ বাড়ান"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onAddToCart(product.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#165B3A] bg-[#EBF3EE] hover:bg-[#165B3A] hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>ব্যাগে যোগ</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
