import { useEffect, useMemo } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Minus,
  Phone,
  Plus,
  Store,
  X,
} from 'lucide-react';
import { CATEGORY_LABEL_MAP } from '../data/marketData';
import type { CartItem, Product, Shop } from '../types/market';
import {
  formatTaka,
  getStockLabel,
  getTrendLabel,
  toBengaliDigits,
} from '../utils/format';
import { MarketImage } from './MarketImage';

interface ProductDetailModalProps {
  product: Product | null;
  allProducts: Product[];
  shops: Shop[];
  cart: CartItem[];
  onClose: () => void;
  onAddToCart: (productId: string) => void;
  onUpdateCartQty: (productId: string, delta: number) => void;
  onSelectShop: (shopId: string) => void;
  onSelectProduct: (productId: string) => void;
}

export function ProductDetailModal({
  product,
  allProducts,
  shops,
  cart,
  onClose,
  onAddToCart,
  onUpdateCartQty,
  onSelectShop,
  onSelectProduct,
}: ProductDetailModalProps) {
  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  const shopMap = useMemo(() => new Map(shops.map((s) => [s.id, s])), [shops]);

  const comparisons = useMemo(() => {
    if (!product) return [];
    return allProducts
      .filter((p) => p.name.trim() === product.name.trim() && p.id !== product.id)
      .sort((a, b) => a.price - b.price);
  }, [product, allProducts]);

  if (!product) return null;

  const shop = shopMap.get(product.shopId);
  const qty = cart.find((item) => item.productId === product.id)?.quantity ?? 0;
  const isOut = product.stock === 'out_of_stock';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl border border-[#E2E6DF] w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-[#E2E6DF] px-5 py-3.5 flex items-center justify-between gap-4">
          <p className="text-xs font-medium text-[#56635A] truncate">
            {CATEGORY_LABEL_MAP[product.category]} · পণ্যের বিস্তারিত ও দাম তুলনা
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#56635A] hover:text-[#171E19] hover:bg-[#F1F3EF] transition-colors cursor-pointer"
            aria-label="বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          {/* Left gallery */}
          <div className="md:col-span-6 bg-[#F1F3EF] aspect-[4/3] md:aspect-auto">
            <MarketImage
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
              fallbackLabel={product.name}
            />
          </div>

          {/* Right contiguous purchase module */}
          <div className="md:col-span-6 p-6 sm:p-7 flex flex-col">
            <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
              <span
                className={`font-semibold ${
                  product.stock === 'in_stock'
                    ? 'text-[#165B3A]'
                    : product.stock === 'limited'
                    ? 'text-[#A15207]'
                    : 'text-[#9E2A2B]'
                }`}
              >
                {getStockLabel(product.stock)}
              </span>
              <span className="text-[#CBD2C9]" aria-hidden="true">
                ·
              </span>
              <span
                className={`inline-flex items-center gap-0.5 ${
                  product.trend === 'down'
                    ? 'text-[#165B3A]'
                    : product.trend === 'up'
                    ? 'text-[#9E2A2B]'
                    : 'text-[#56635A]'
                }`}
              >
                {product.trend === 'down' && <ArrowDownRight className="w-3.5 h-3.5" />}
                {product.trend === 'up' && <ArrowUpRight className="w-3.5 h-3.5" />}
                {product.trend === 'stable' && <Minus className="w-3.5 h-3.5" />}
                <span>দর {getTrendLabel(product.trend)}</span>
              </span>
              <span className="text-[#CBD2C9]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#56635A]">{product.updatedAt}</span>
            </div>

            <h2
              id="pdp-title"
              className="font-display text-2xl font-bold text-[#171E19] mb-2"
            >
              {product.name}
            </h2>

            <div className="flex items-baseline gap-2 mb-4 tabular-nums">
              <span className="text-3xl font-display font-bold text-[#165B3A]">
                {formatTaka(product.price)}
              </span>
              <span className="text-sm text-[#56635A]">/ {product.unit}</span>
              {product.previousPrice && product.previousPrice !== product.price && (
                <span className="text-sm text-[#78857C] line-through ml-1">
                  আগে {formatTaka(product.previousPrice)}
                </span>
              )}
            </div>

            <p className="text-[15px] text-[#56635A] leading-relaxed mb-5">
              {product.description}
              {product.origin ? ` (উৎস: ${product.origin})` : ''}
            </p>

            {/* Primary buy action */}
            <div className="mb-6">
              {isOut ? (
                <div className="w-full py-3 px-4 rounded-lg bg-[#F1F3EF] text-center text-sm font-medium text-[#56635A]">
                  এই পণ্যটি বর্তমানে দোকানে নেই
                </div>
              ) : qty > 0 ? (
                <div className="flex items-center justify-between p-1.5 border border-[#165B3A] rounded-lg bg-[#EBF3EE]/40">
                  <button
                    type="button"
                    onClick={() => onUpdateCartQty(product.id, -1)}
                    className="w-10 h-10 rounded-md bg-white border border-[#E2E6DF] flex items-center justify-center text-[#165B3A] hover:bg-[#EBF3EE] transition-colors cursor-pointer"
                    aria-label="পরিমাণ কমান"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <div className="text-center tabular-nums">
                    <span className="text-sm font-bold text-[#171E19]">
                      {toBengaliDigits(qty)} {product.unit} ব্যাগে আছে
                    </span>
                    <span className="block text-xs text-[#56635A]">
                      মোট {formatTaka(qty * product.price)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateCartQty(product.id, 1)}
                    className="w-10 h-10 rounded-md bg-[#165B3A] text-white flex items-center justify-center hover:bg-[#10462C] transition-colors cursor-pointer"
                    aria-label="পরিমাণ বাড়ান"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onAddToCart(product.id)}
                  className="w-full h-11 inline-flex items-center justify-center gap-2 bg-[#165B3A] hover:bg-[#10462C] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" strokeWidth={2.5} />
                  <span>বাজার ব্যাগে যোগ করুন</span>
                </button>
              )}
            </div>

            {/* Shop card inside modal */}
            {shop && (
              <div className="pt-4 border-t border-[#E2E6DF] space-y-2 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#171E19]">
                    <Store className="w-4 h-4 text-[#165B3A]" />
                    {shop.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectShop(shop.id);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#165B3A] hover:underline cursor-pointer"
                  >
                    <span>দোকান দেখুন</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="flex items-center gap-1.5 text-xs text-[#56635A]">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  {shop.location}
                </p>
                <p className="flex items-center gap-1.5 text-xs text-[#56635A] tabular-nums">
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  {shop.ownerName} · {shop.phone}
                </p>
              </div>
            )}

            {/* Price comparison across other shops */}
            {comparisons.length > 0 && (
              <div className="mt-5 pt-4 border-t border-[#E2E6DF]">
                <h3 className="font-display text-sm font-bold text-[#171E19] mb-2.5">
                  বাজারের অন্য দোকানে এই পণ্যের দাম
                </h3>
                <div className="divide-y divide-[#E2E6DF] border border-[#E2E6DF] rounded-lg overflow-hidden">
                  {comparisons.map((other) => {
                    const otherShop = shopMap.get(other.shopId);
                    const diff = other.price - product.price;
                    return (
                      <button
                        key={other.id}
                        type="button"
                        onClick={() => onSelectProduct(other.id)}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#F8F9F7] transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#171E19] truncate">
                            {otherShop?.name ?? 'অন্য দোকান'}
                          </p>
                          <p className="text-xs text-[#56635A] truncate">
                            {otherShop?.location}
                          </p>
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <p className="text-sm font-bold text-[#171E19]">
                            {formatTaka(other.price)}{' '}
                            <span className="text-xs font-normal text-[#56635A]">
                              / {other.unit}
                            </span>
                          </p>
                          <p
                            className={`text-xs font-medium ${
                              diff < 0
                                ? 'text-[#165B3A]'
                                : diff > 0
                                ? 'text-[#9E2A2B]'
                                : 'text-[#56635A]'
                            }`}
                          >
                            {diff < 0
                              ? `${formatTaka(Math.abs(diff))} কম`
                              : diff > 0
                              ? `${formatTaka(diff)} বেশি`
                              : 'একই দাম'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
