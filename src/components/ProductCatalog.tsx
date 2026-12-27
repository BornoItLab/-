import { ArrowDownRight, ArrowUpRight, Minus, Plus } from 'lucide-react';
import { CATEGORY_LABEL_MAP } from '../data/marketData';
import type { CartItem, Product, Shop } from '../types/market';
import {
  formatNumberBn,
  formatTaka,
  getStockLabel,
  getTrendLabel,
  toBengaliDigits,
} from '../utils/format';
import { MarketImage } from './MarketImage';

interface ProductCatalogProps {
  products: Product[];
  allProducts: Product[];
  shops: Shop[];
  cart: CartItem[];
  onAddToCart: (productId: string) => void;
  onUpdateCartQty: (productId: string, delta: number) => void;
  onSelectProduct: (productId: string) => void;
  onSelectShop: (shopId: string) => void;
  onResetFilters: () => void;
}

export function ProductCatalog({
  products,
  allProducts,
  shops,
  cart,
  onAddToCart,
  onUpdateCartQty,
  onSelectProduct,
  onSelectShop,
  onResetFilters,
}: ProductCatalogProps) {
  const shopMap = new Map(shops.map((s) => [s.id, s]));

  const getQtyInCart = (productId: string) =>
    cart.find((item) => item.productId === productId)?.quantity ?? 0;

  const getSameProductCount = (name: string) =>
    allProducts.filter((p) => p.name.trim() === name.trim()).length;

  if (products.length === 0) {
    return (
      <div className="py-16 text-center bg-white border border-[#E2E6DF] rounded-xl">
        <p className="font-display text-lg font-semibold text-[#171E19] mb-1">
          কোনো পণ্য খুঁজে পাওয়া যায়নি
        </p>
        <p className="text-sm text-[#56635A] mb-5">
          অন্য নাম লিখে খুঁজুন অথবা সব ক্যাটাগরি নির্বাচন করুন।
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="px-4 py-2 text-sm font-semibold text-[#165B3A] bg-[#EBF3EE] hover:bg-[#dceae1] rounded-lg transition-colors cursor-pointer"
        >
          ফিল্টার মুছে ফেলুন
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product) => {
        const shop = shopMap.get(product.shopId);
        const qty = getQtyInCart(product.id);
        const isOut = product.stock === 'out_of_stock';
        const compareCount = getSameProductCount(product.name);

        return (
          <article
            key={product.id}
            className="group bg-white border border-[#E2E6DF] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-[#cfd6cb]"
          >
            <button
              type="button"
              onClick={() => onSelectProduct(product.id)}
              className="block text-left cursor-pointer"
            >
              <div className="aspect-[4/3] bg-[#F1F3EF] overflow-hidden">
                <MarketImage
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  fallbackLabel={product.name}
                />
              </div>
            </button>

            <div className="p-5 flex-1 flex flex-col">
              {/* Clean unboxed metadata */}
              <div className="flex items-center gap-1.5 text-xs text-[#56635A] mb-1.5 min-w-0">
                <span className="shrink-0">{CATEGORY_LABEL_MAP[product.category]}</span>
                {shop && (
                  <>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => onSelectShop(shop.id)}
                      className="truncate hover:text-[#165B3A] hover:underline cursor-pointer"
                    >
                      {shop.name}
                    </button>
                  </>
                )}
              </div>

              <h3 className="font-display text-[17px] font-bold text-[#171E19] leading-snug mb-1">
                <button
                  type="button"
                  onClick={() => onSelectProduct(product.id)}
                  className="text-left hover:text-[#165B3A] transition-colors cursor-pointer"
                >
                  {product.name}
                </button>
              </h3>

              {/* Quiet availability and multi-shop comparison text */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs mb-4">
                <span
                  className={
                    product.stock === 'in_stock'
                      ? 'text-[#165B3A] font-medium'
                      : product.stock === 'limited'
                      ? 'text-[#A15207] font-medium'
                      : 'text-[#9E2A2B] font-medium'
                  }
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
                  {product.trend === 'down' && <ArrowDownRight className="w-3 h-3" />}
                  {product.trend === 'up' && <ArrowUpRight className="w-3 h-3" />}
                  {product.trend === 'stable' && <Minus className="w-3 h-3" />}
                  <span>দর {getTrendLabel(product.trend)}</span>
                </span>
                {compareCount > 1 && (
                  <>
                    <span className="text-[#CBD2C9]" aria-hidden="true">
                      ·
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product.id)}
                      className="text-[#56635A] hover:text-[#165B3A] underline underline-offset-2 cursor-pointer"
                    >
                      {formatNumberBn(compareCount)} দোকানে তুলনা
                    </button>
                  </>
                )}
              </div>

              <div className="mt-auto pt-3.5 border-t border-[#E2E6DF] flex items-center justify-between gap-3">
                <div className="tabular-nums leading-tight">
                  <span className="text-lg font-display font-bold text-[#171E19]">
                    {formatTaka(product.price)}
                  </span>
                  <span className="text-xs text-[#56635A]"> / {product.unit}</span>
                  {product.previousPrice && product.previousPrice !== product.price && (
                    <span className="block text-xs text-[#78857C] line-through">
                      আগে {formatTaka(product.previousPrice)}
                    </span>
                  )}
                </div>

                {isOut ? (
                  <span className="text-xs font-medium text-[#78857C] whitespace-nowrap">
                    স্টক নেই
                  </span>
                ) : qty > 0 ? (
                  <div className="inline-flex items-center border border-[#165B3A] rounded-lg overflow-hidden bg-white shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateCartQty(product.id, -1)}
                      className="w-9 h-9 flex items-center justify-center text-[#165B3A] hover:bg-[#EBF3EE] transition-colors cursor-pointer"
                      aria-label="পরিমাণ কমান"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-2.5 text-sm font-semibold text-[#171E19] tabular-nums">
                      {toBengaliDigits(qty)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateCartQty(product.id, 1)}
                      className="w-9 h-9 flex items-center justify-center text-[#165B3A] hover:bg-[#EBF3EE] transition-colors cursor-pointer"
                      aria-label="পরিমাণ বাড়ান"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onAddToCart(product.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#165B3A] bg-[#EBF3EE] hover:bg-[#165B3A] hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                    <span>ব্যাগে যোগ</span>
                  </button>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
