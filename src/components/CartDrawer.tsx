import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type { CartItem, Order, Product, Shop } from '../types/market';
import {
  createId,
  formatNumberBn,
  formatTaka,
  getCurrentTimeLabel,
  toBengaliDigits,
} from '../utils/format';

interface CartDrawerProps {
  open: boolean;
  cart: CartItem[];
  products: Product[];
  shops: Shop[];
  orders: Order[];
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onPlaceOrder: (order: Order) => void;
}

const FREE_DELIVERY_THRESHOLD = 500;
const BASE_DELIVERY_FEE = 30;

export function CartDrawer({
  open,
  cart,
  products,
  shops,
  orders,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
}: CartDrawerProps) {
  const [drawerTab, setDrawerTab] = useState<'bag' | 'orders'>('bag');
  const [showCheckout, setShowCheckout] = useState(false);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );
  const shopMap = useMemo(() => new Map(shops.map((s) => [s.id, s])), [shops]);

  const detailedItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = productMap.get(item.productId);
        if (!product) return null;
        const shop = shopMap.get(product.shopId);
        return {
          ...item,
          product,
          shopName: shop?.name ?? 'কাপাসিয়া বাজার',
          lineTotal: product.price * item.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart, productMap, shopMap]);

  const subtotal = detailedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const deliveryFee =
    subtotal === 0
      ? 0
      : subtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : BASE_DELIVERY_FEE;
  const total = subtotal + deliveryFee;
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  if (!open) return null;

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setFormError('অনুগ্রহ করে নাম, মোবাইল নম্বর ও ডেলিভারির ঠিকানা লিখুন।');
      return;
    }

    const orderNumber = `KB-${toBengaliDigits(1001 + orders.length)}`;
    const newOrder: Order = {
      id: createId(orderNumber),
      createdAt: getCurrentTimeLabel(),
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      note: note.trim() || undefined,
      items: detailedItems.map((entry) => ({
        productId: entry.productId,
        name: entry.product.name,
        shopName: entry.shopName,
        unit: entry.product.unit,
        price: entry.product.price,
        quantity: entry.quantity,
      })),
      subtotal,
      deliveryFee,
      total,
      status: 'confirmed',
    };

    onPlaceOrder(newOrder);
    setLastOrder(newOrder);
    setShowCheckout(false);
    setCustomerName('');
    setPhone('');
    setAddress('');
    setNote('');
    setFormError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="বাজার ব্যাগ ও অর্ডার"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-[#E2E6DF]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E2E6DF] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#165B3A]" />
            <h2 className="font-display text-lg font-bold text-[#171E19]">
              বাজার ব্যাগ ও অর্ডার
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#56635A] hover:text-[#171E19] hover:bg-[#F1F3EF] transition-colors cursor-pointer"
            aria-label="বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="px-5 pt-3 pb-2 border-b border-[#E2E6DF]">
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#EAECE8] rounded-lg">
            <button
              type="button"
              onClick={() => {
                setDrawerTab('bag');
                setLastOrder(null);
              }}
              className={`py-1.5 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                drawerTab === 'bag'
                  ? 'bg-white text-[#171E19] shadow-sm'
                  : 'text-[#56635A] hover:text-[#171E19]'
              }`}
            >
              ব্যাগ ({formatNumberBn(detailedItems.reduce((s, i) => s + i.quantity, 0))})
            </button>
            <button
              type="button"
              onClick={() => setDrawerTab('orders')}
              className={`py-1.5 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                drawerTab === 'orders'
                  ? 'bg-white text-[#171E19] shadow-sm'
                  : 'text-[#56635A] hover:text-[#171E19]'
              }`}
            >
              আমার অর্ডার ({formatNumberBn(orders.length)})
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {drawerTab === 'orders' ? (
            orders.length === 0 ? (
              <div className="py-16 text-center">
                <p className="font-display text-base font-semibold text-[#171E19] mb-1">
                  এখনো কোনো অর্ডার নেই
                </p>
                <p className="text-sm text-[#56635A]">
                  ব্যাগে পণ্য যোগ করে ক্যাশ অন ডেলিভারিতে অর্ডার নিশ্চিত করুন।
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="border border-[#E2E6DF] rounded-xl p-4 bg-[#F8F9F7]/60"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <p className="font-display text-sm font-bold text-[#171E19] tabular-nums">
                          অর্ডার #{order.id.split('-').slice(0, 2).join('-')}
                        </p>
                        <p className="text-xs text-[#56635A]">{order.createdAt}</p>
                      </div>
                      <span className="text-xs font-semibold text-[#165B3A]">
                        নিশ্চিত হয়েছে
                      </span>
                    </div>

                    <div className="text-xs text-[#56635A] space-y-0.5 mb-3 pb-3 border-b border-[#E2E6DF]">
                      <p className="text-[#171E19] font-medium">
                        {order.customerName} · {order.phone}
                      </p>
                      <p>{order.address}</p>
                    </div>

                    <ul className="space-y-1.5 text-xs mb-3">
                      {order.items.map((item) => (
                        <li
                          key={`${order.id}-${item.productId}`}
                          className="flex justify-between gap-2 text-[#171E19]"
                        >
                          <span className="truncate">
                            {item.name} ({toBengaliDigits(item.quantity)} {item.unit})
                          </span>
                          <span className="tabular-nums font-medium shrink-0">
                            {formatTaka(item.price * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-2 border-t border-[#E2E6DF] flex items-center justify-between text-sm font-bold text-[#171E19] tabular-nums">
                      <span>মোট (ক্যাশ অন ডেলিভারি)</span>
                      <span className="text-[#165B3A]">{formatTaka(order.total)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : lastOrder ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#EBF3EE] text-[#165B3A] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-[#171E19] mb-1">
                  অর্ডার নিশ্চিত হয়েছে
                </h3>
                <p className="text-sm text-[#56635A]">
                  আপনার বাজার তালিকা প্রস্তুত করা হচ্ছে। পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন (ক্যাশ অন ডেলিভারি)।
                </p>
              </div>
              <div className="text-left border border-[#E2E6DF] rounded-xl p-4 bg-[#F8F9F7] text-sm space-y-1.5">
                <p className="tabular-nums">
                  <span className="text-[#56635A]">অর্ডার নম্বর:</span>{' '}
                  <span className="font-bold text-[#171E19]">
                    #{lastOrder.id.split('-').slice(0, 2).join('-')}
                  </span>
                </p>
                <p>
                  <span className="text-[#56635A]">গ্রাহক:</span>{' '}
                  {lastOrder.customerName} ({lastOrder.phone})
                </p>
                <p>
                  <span className="text-[#56635A]">ঠিকানা:</span> {lastOrder.address}
                </p>
                <p className="tabular-nums font-bold text-[#165B3A] pt-1">
                  মোট প্রদেয়: {formatTaka(lastOrder.total)}
                </p>
              </div>
              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDrawerTab('orders')}
                  className="w-full py-2.5 text-sm font-semibold text-white bg-[#165B3A] hover:bg-[#10462C] rounded-lg transition-colors cursor-pointer"
                >
                  আমার অর্ডার তালিকা দেখুন
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLastOrder(null);
                    onClose();
                  }}
                  className="w-full py-2 text-sm font-medium text-[#56635A] hover:text-[#171E19] cursor-pointer"
                >
                  বাজারে ফিরে যান
                </button>
              </div>
            </div>
          ) : detailedItems.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-base font-semibold text-[#171E19] mb-1">
                আপনার বাজার ব্যাগ খালি
              </p>
              <p className="text-sm text-[#56635A]">
                দোকান বা পণ্যের তালিকা থেকে প্রয়োজনীয় পণ্য যোগ করুন।
              </p>
            </div>
          ) : showCheckout ? (
            <form id="cod-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div className="pb-3 border-b border-[#E2E6DF] flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#171E19]">
                  ডেলিভারির তথ্য (ক্যাশ অন ডেলিভারি)
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCheckout(false)}
                  className="text-xs font-semibold text-[#165B3A] hover:underline cursor-pointer"
                >
                  ব্যাগে ফিরুন
                </button>
              </div>

              {formError && (
                <div className="px-3.5 py-2.5 rounded-lg bg-[#9E2A2B]/8 border border-[#9E2A2B]/20 text-xs text-[#9E2A2B]">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-[#171E19] mb-1">
                  আপনার নাম *
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="পূর্ণ নাম লিখুন"
                  className="w-full h-10 px-3.5 border border-[#E2E6DF] rounded-lg text-sm focus:border-[#165B3A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#171E19] mb-1">
                  মোবাইল নম্বর *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="০১৭XX-XXXXXX"
                  className="w-full h-10 px-3.5 border border-[#E2E6DF] rounded-lg text-sm tabular-nums focus:border-[#165B3A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#171E19] mb-1">
                  ঠিকানা (গ্রাম / ওয়ার্ড / রোড) *
                </label>
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="যেমন: কাপাসিয়া সদর, কলেজ রোড, বাড়ি নং..."
                  className="w-full p-3 border border-[#E2E6DF] rounded-lg text-sm focus:border-[#165B3A] focus:outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#171E19] mb-1">
                  বিশেষ নির্দেশনা (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="যেমন: মাছ কেটে পরিষ্কার করে দেবেন"
                  className="w-full h-10 px-3.5 border border-[#E2E6DF] rounded-lg text-sm focus:border-[#165B3A] focus:outline-none"
                />
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              {/* Free delivery hint */}
              <div className="text-xs text-[#56635A] pb-3 border-b border-[#E2E6DF]">
                {remainingForFree === 0 ? (
                  <p className="text-[#165B3A] font-semibold">
                    কাপাসিয়া সদরে আপনি ফ্রি ডেলিভারি পাচ্ছেন।
                  </p>
                ) : (
                  <p className="tabular-nums">
                    আরও{' '}
                    <span className="font-semibold text-[#171E19]">
                      {formatTaka(remainingForFree)}
                    </span>{' '}
                    এর পণ্য যোগ করলে ফ্রি ডেলিভারি পাবেন।
                  </p>
                )}
              </div>

              <ul className="divide-y divide-[#E2E6DF]">
                {detailedItems.map(({ product, quantity, shopName, lineTotal }) => (
                  <li key={product.id} className="py-3.5 flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm text-[#171E19] truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-[#56635A] truncate mt-0.5">
                        {shopName} · {formatTaka(product.price)} / {product.unit}
                      </p>

                      <div className="mt-2.5 flex items-center gap-3">
                        <div className="inline-flex items-center border border-[#E2E6DF] rounded-md overflow-hidden">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, -1)}
                            className="w-7 h-7 flex items-center justify-center text-[#171E19] hover:bg-[#F1F3EF] cursor-pointer"
                            aria-label="পরিমাণ কমান"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold tabular-nums">
                            {toBengaliDigits(quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, 1)}
                            className="w-7 h-7 flex items-center justify-center text-[#171E19] hover:bg-[#F1F3EF] cursor-pointer"
                            aria-label="পরিমাণ বাড়ান"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          className="text-[#78857C] hover:text-[#9E2A2B] transition-colors cursor-pointer"
                          aria-label={`${product.name} মুছে ফেলুন`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="text-right shrink-0 tabular-nums">
                      <p className="font-display font-bold text-sm text-[#171E19]">
                        {formatTaka(lineTotal)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer totals */}
        {drawerTab === 'bag' && !lastOrder && detailedItems.length > 0 && (
          <div className="border-t border-[#E2E6DF] bg-[#F8F9F7] px-5 py-4 space-y-3">
            <div className="space-y-1.5 text-sm tabular-nums">
              <div className="flex justify-between text-[#56635A]">
                <span>পণ্যের মোট দাম</span>
                <span className="text-[#171E19] font-medium">{formatTaka(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#56635A]">
                <span>ডেলিভারি চার্জ (কাপাসিয়া সদর)</span>
                <span className="text-[#171E19] font-medium">
                  {deliveryFee === 0 ? 'ফ্রি' : formatTaka(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E2E6DF] text-base font-bold text-[#171E19]">
                <span>সর্বমোট</span>
                <span className="text-[#165B3A]">{formatTaka(total)}</span>
              </div>
            </div>

            {showCheckout ? (
              <button
                type="submit"
                form="cod-checkout-form"
                className="w-full h-11 bg-[#165B3A] hover:bg-[#10462C] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                অর্ডার নিশ্চিত করুন ({formatTaka(total)})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowCheckout(true)}
                className="w-full h-11 bg-[#165B3A] hover:bg-[#10462C] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                ক্যাশ অন ডেলিভারিতে অর্ডার করুন
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
