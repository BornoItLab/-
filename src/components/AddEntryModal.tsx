import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CATEGORY_IMAGE_MAP,
  CATEGORY_LABEL_MAP,
} from '../data/marketData';
import type {
  CategoryId,
  PriceTrend,
  Product,
  Shop,
  StockStatus,
} from '../types/market';
import { createId, getCurrentTimeLabel, toBengaliDigits } from '../utils/format';

interface AddEntryModalProps {
  open: boolean;
  initialMode: 'product' | 'shop';
  defaultShopId?: string;
  shops: Shop[];
  onClose: () => void;
  onAddProduct: (product: Product) => void;
  onAddShop: (shop: Shop) => void;
}

const PRODUCT_CATEGORIES: Exclude<CategoryId, 'all'>[] = [
  'vegetables',
  'fish',
  'grains',
  'fruits',
  'spices',
];

const COMMON_UNITS = ['কেজি', 'লিটার', 'পিস', 'হালি', 'আঁটি', 'ডজন'];

export function AddEntryModal({
  open,
  initialMode,
  defaultShopId,
  shops,
  onClose,
  onAddProduct,
  onAddShop,
}: AddEntryModalProps) {
  const [mode, setMode] = useState<'product' | 'shop'>(initialMode);

  // Product form
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] =
    useState<Exclude<CategoryId, 'all'>>('vegetables');
  const [prodShopId, setProdShopId] = useState(defaultShopId || shops[0]?.id || '');
  const [prodPrice, setProdPrice] = useState('');
  const [prodUnit, setProdUnit] = useState('কেজি');
  const [prodStock, setProdStock] = useState<StockStatus>('in_stock');
  const [prodTrend, setProdTrend] = useState<PriceTrend>('stable');
  const [prodOrigin, setProdOrigin] = useState('');
  const [prodDesc, setProdDesc] = useState('');

  // Shop form
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [location, setLocation] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [shopCategory, setShopCategory] =
    useState<Exclude<CategoryId, 'all'>>('vegetables');
  const [phone, setPhone] = useState('');
  const [openHours, setOpenHours] = useState('সকাল ৭:০০ – রাত ৯:০০');
  const [deliveryAvailable, setDeliveryAvailable] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setProdShopId(defaultShopId || shops[0]?.id || '');
      setErrorMsg('');
    }
  }, [open, initialMode, defaultShopId, shops]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(prodPrice);
    if (!prodName.trim()) {
      setErrorMsg('অনুগ্রহ করে পণ্যের নাম লিখুন।');
      return;
    }
    if (!prodShopId) {
      setErrorMsg('অনুগ্রহ করে একটি দোকান নির্বাচন করুন।');
      return;
    }
    if (!numericPrice || numericPrice <= 0) {
      setErrorMsg('সঠিক দাম (সংখ্যায়) লিখুন।');
      return;
    }

    const newProduct: Product = {
      id: createId('prod'),
      name: prodName.trim(),
      category: prodCategory,
      shopId: prodShopId,
      price: Math.round(numericPrice),
      unit: prodUnit,
      stock: prodStock,
      trend: prodTrend,
      updatedAt: getCurrentTimeLabel(),
      description:
        prodDesc.trim() || `${prodName.trim()} — কাপাসিয়া বাজার থেকে তাজা সংগৃহীত।`,
      origin: prodOrigin.trim() || undefined,
      imageUrl: CATEGORY_IMAGE_MAP[prodCategory],
      popularity: 75,
    };

    onAddProduct(newProduct);
    setProdName('');
    setProdPrice('');
    setProdOrigin('');
    setProdDesc('');
    setErrorMsg('');
    onClose();
  };

  const handleShopSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim() || !ownerName.trim() || !location.trim()) {
      setErrorMsg('দোকানের নাম, স্বত্বাধিকারীর নাম ও অবস্থান আবশ্যক।');
      return;
    }

    const year = toBengaliDigits(new Date().getFullYear());
    const newShop: Shop = {
      id: createId('shop'),
      name: shopName.trim(),
      ownerName: ownerName.trim(),
      location: location.trim(),
      specialty: specialty.trim() || CATEGORY_LABEL_MAP[shopCategory],
      categories: [shopCategory],
      phone: phone.trim() || 'যোগাযোগে উল্লেখ নেই',
      openHours: openHours.trim() || 'সকাল ৭:০০ – রাত ৯:০০',
      rating: 4.8,
      verified: false,
      deliveryAvailable,
      description: `${shopName.trim()} — কাপাসিয়া বাজারের ${location.trim()}-এ অবস্থিত। ${specialty.trim() || CATEGORY_LABEL_MAP[shopCategory]} সরবরাহ করা হয়।`,
      imageUrl: CATEGORY_IMAGE_MAP[shopCategory],
      establishedYear: year,
    };

    onAddShop(newShop);
    setShopName('');
    setOwnerName('');
    setLocation('');
    setSpecialty('');
    setPhone('');
    setErrorMsg('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-entry-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E2E6DF] rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white border-b border-[#E2E6DF] px-6 py-4 flex items-center justify-between gap-4">
          <h2
            id="add-entry-title"
            className="font-display text-xl font-bold text-[#171E19]"
          >
            বাজারে নতুন তথ্য যোগ করুন
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#56635A] hover:text-[#171E19] hover:bg-[#F1F3EF] transition-colors cursor-pointer"
            aria-label="বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Segmented mode switcher */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#EAECE8] rounded-lg mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('product');
                setErrorMsg('');
              }}
              className={`py-2 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'product'
                  ? 'bg-white text-[#171E19] shadow-sm'
                  : 'text-[#56635A] hover:text-[#171E19]'
              }`}
            >
              নতুন পণ্য ও দাম
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('shop');
                setErrorMsg('');
              }}
              className={`py-2 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'shop'
                  ? 'bg-white text-[#171E19] shadow-sm'
                  : 'text-[#56635A] hover:text-[#171E19]'
              }`}
            >
              নতুন দোকান নিবন্ধন
            </button>
          </div>

          {errorMsg && (
            <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-[#9E2A2B]/8 border border-[#9E2A2B]/20 text-sm text-[#9E2A2B]">
              {errorMsg}
            </div>
          )}

          {mode === 'product' ? (
            <form onSubmit={handleProductSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#171E19] mb-1">
                  পণ্যের নাম *
                </label>
                <input
                  type="text"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="যেমন: দেশি শসা, কাতলা মাছ, আখের গুড়"
                  className="w-full h-10 px-3.5 bg-white border border-[#E2E6DF] rounded-lg text-sm focus:border-[#165B3A] focus:outline-none focus:ring-2 focus:ring-[#165B3A]/15"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#171E19] mb-1">
                    দোকান নির্বাচন করুন *
                  </label>
                  <select
                    value={prodShopId}
                    onChange={(e) => setProdShopId(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-[#E2E6DF] rounded-lg text-sm focus:border-[#165B3A] focus:outline-none"
                  >
                    {shops.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#171E19] mb-1">
                    ক্যাটাগরি
                  </label>
                  <select
                    value={prodCategory}
                    onChange={(e) =>
                      setProdCategory(e.target.value as Exclude<CategoryId, 'all'>)
                    }
                    className="w-full h-10 px-3 bg-white border border-[#E2E6DF] rounded-lg text-sm focus:border-[#165B3A] focus:outline-none"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_LABEL_MAP[cat]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#171E19] mb-1">
                    দাম (টাকায়) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    placeholder="যেমন: 80"
                    className="w-full h-10 px-3.5 bg-white border border-[#E2E6DF] rounded-lg text-sm tabular-nums focus:border-[#165B3A] focus:outline-none focus:ring-2 focus:ring-[#165B3A]/15"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#171E19] mb-1">
                    একক
                  </label>
                  <select
                    value={prodUnit}
                    onChange={(e) => setProdUnit(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-[#E2E6DF] rounded-lg text-sm focus:border-[#165B3A] focus:outline-none"
                  >
                    {COMMON_UNITS.map((u) => (
                      <option key={u} value={u}>
                        প্রতি {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#171E19] mb-1">
                    স্টকের অবস্থা
                  </label>
                  <select
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value as StockStatus)}
                    className="w-full h-10 px-3 bg-white border border-[#E2E6DF] rounded-lg text-sm focus:border-[#165B3A] focus:outline-none"
                  >
                    <option value="in_stock">পাওয়া যাচ্ছে</option>
                    <option value="limited">সীমিত স্টক</option>
                    <option value="out_of_stock">স্টক শেষ</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#171E19] mb-1">
                    দরের পরিবর্তন
                  </label>
                  <select
                    value={prodTrend}
                    onChange={(e) => setProdTrend(e.target.value as PriceTrend)}
                    className="w-full h-10 px-3 bg-white border border-[#E2E6DF] rounded-lg text-sm focus:border-[#165B3A] focus:outline-none"
                  >
                    <option value="stable">স্থিতিশীল</option>
                    <option value="down">কমেছে</option>
                    <option value="up">বেড়েছে</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#171E19] mb-1">
                  উৎস / এলাকা (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={prodOrigin}
                  onChange={(e) => setProdOrigin(e.target.value)}
                  placeholder="যেমন: কাপাসিয়া চর এলাকা"
                  className="w-full h-10 px-3.5 bg-white border border-[#E2E6DF] rounded-lg text-sm focus:border-[#165B3A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#171E19] mb-1">
                  সংক্ষিপ্ত বিবরণ (ঐচ্ছিক)
                </label>
                <textarea
                  rows={2}
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  placeholder="পণ্যের মান বা আকার সম্পর্কে ছোট তথ্য"
                  className="w-full p-3 bg-white border border-[#E2E6DF] rounded-lg text-sm focus:border-[#165B3A] focus:outline-none resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-[#56635A] hover:text-[#171E19] cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#165B3A] hover:bg-[#10462C] rounded-lg transition-colors cursor-pointer"
                >
                  তালিকায় যোগ করুন
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleShopSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#171E19] mb-1">
                  দোকানের নাম *
                </label>
                <input
                  type="text"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="যেমন: জনতা সবজি ভাণ্ডার"
                  className="w-full h-10 px-3.5 bg-white border border-[#E2E6DF] rounded-lg text-sm focus:border-[#165B3A] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#171E19] mb-1">
                    স্বত্বাধিকারীর নাম *
                  </label>
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="যেমন: মোঃ কামাল হোসেন"
                    className="w-full h-10 px-3.5 bg-white border border-[#E2E6DF] rounded-lg text-sm focus:border-[#165B3A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#171E19] mb-1">
                    প্রধান ক্যাটাগরি
                  </label>
                  <select
                    value={shopCategory}
                    onChange={(e) =>
                      setShopCategory(e.target.value as Exclude<CategoryId, 'all'>)
                    }
                    className="w-full h-10 px-3 bg-white border border-[#E2E6DF] rounded-lg text-sm focus:border-[#165B3A] focus:outline-none"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_LABEL_MAP[cat]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#171E19] mb-1">
                  বাজারের অবস্থান ও দোকান নম্বর *
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="যেমন: মেইন রোড, পূর্ব গলি, দোকান ২১"
                  className="w-full h-10 px-3.5 bg-white border border-[#E2E6DF] rounded-lg text-sm focus:border-[#165B3A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#171E19] mb-1">
                  বিশেষত্ব (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="যেমন: তাজা দেশি শাকসবজি ও মৌসুমি ফল"
                  className="w-full h-10 px-3.5 bg-white border border-[#E2E6DF] rounded-lg text-sm focus:border-[#165B3A] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#171E19] mb-1">
                    মোবাইল নম্বর
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="০১৭XX-XXXXXX"
                    className="w-full h-10 px-3.5 bg-white border border-[#E2E6DF] rounded-lg text-sm tabular-nums focus:border-[#165B3A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#171E19] mb-1">
                    খোলার সময়
                  </label>
                  <input
                    type="text"
                    value={openHours}
                    onChange={(e) => setOpenHours(e.target.value)}
                    className="w-full h-10 px-3.5 bg-white border border-[#E2E6DF] rounded-lg text-sm focus:border-[#165B3A] focus:outline-none"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-[#171E19] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={deliveryAvailable}
                  onChange={(e) => setDeliveryAvailable(e.target.checked)}
                  className="w-4 h-4 accent-[#165B3A] rounded"
                />
                <span>কাপাসিয়া সদরে হোম ডেলিভারি সুবিধা আছে</span>
              </label>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-[#56635A] hover:text-[#171E19] cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#165B3A] hover:bg-[#10462C] rounded-lg transition-colors cursor-pointer"
                >
                  দোকান যুক্ত করুন
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
