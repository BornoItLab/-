import { useEffect, useMemo, useState } from 'react';
import { Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  INITIAL_PRODUCTS,
  INITIAL_SHOPS,
  MARKET_CATEGORIES,
} from './data/marketData';
import type {
  CartItem,
  CategoryId,
  Order,
  Product,
  Shop,
  ViewTab,
} from './types/market';
import { formatNumberBn } from './utils/format';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ShopDirectory } from './components/ShopDirectory';
import { ShopDetailView } from './components/ShopDetailView';
import { ProductCatalog } from './components/ProductCatalog';
import { PriceComparisonTable } from './components/PriceComparisonTable';
import { ProductDetailModal } from './components/ProductDetailModal';
import { AddEntryModal } from './components/AddEntryModal';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';

type SortOption = 'popular' | 'price_asc' | 'price_desc' | 'name';

const STORAGE_KEYS = {
  shops: 'kapasia_bazar_shops_v1',
  products: 'kapasia_bazar_products_v1',
  cart: 'kapasia_bazar_cart_v1',
  orders: 'kapasia_bazar_orders_v1',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [shops, setShops] = useState<Shop[]>(() =>
    readStorage(STORAGE_KEYS.shops, INITIAL_SHOPS)
  );
  const [products, setProducts] = useState<Product[]>(() =>
    readStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS)
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage(STORAGE_KEYS.cart, [])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage(STORAGE_KEYS.orders, [])
  );

  const [activeView, setActiveView] = useState<ViewTab>('products');
  const [selectedShopId, setSelectedShopId] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('popular');

  const [cartOpen, setCartOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addModalMode, setAddModalMode] = useState<'product' | 'shop'>('product');
  const [addModalShopId, setAddModalShopId] = useState<string | undefined>(undefined);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.shops, JSON.stringify(shops));
    } catch {
      // Ignore storage quota errors
    }
  }, [shops]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    } catch {
      // Ignore storage quota errors
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const showToast = (msg: string) => setToastMsg(msg);

  const scrollToElement = (id: string) => {
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavigate = (view: ViewTab, scrollToId?: string) => {
    setActiveView(view);
    setSelectedShopId(null);
    if (scrollToId) {
      window.requestAnimationFrame(() => scrollToElement(scrollToId));
    }
  };

  const handleSelectShop = (shopId: string) => {
    setSelectedShopId(shopId);
    setActiveView('shops');
    window.requestAnimationFrame(() => scrollToElement('market-module'));
  };

  const handleAddToCart = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { productId, quantity: 1 }];
    });
    if (product) {
      showToast(`"${product.name}" ব্যাগে যোগ হয়েছে`);
    }
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handlePlaceOrder = (order: Order) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    showToast('আপনার অর্ডার সফলভাবে নিশ্চিত হয়েছে');
  };

  const handleAddProduct = (newProduct: Product) => {
    setProducts((prev) => [newProduct, ...prev]);
    showToast(`"${newProduct.name}" পণ্যের তালিকায় যোগ হয়েছে`);
  };

  const handleAddShop = (newShop: Shop) => {
    setShops((prev) => [newShop, ...prev]);
    setActiveView('shops');
    setSelectedShopId(newShop.id);
    showToast(`"${newShop.name}" দোকানটি যুক্ত হয়েছে`);
  };

  const openAddModal = (mode: 'product' | 'shop', shopId?: string) => {
    setAddModalMode(mode);
    setAddModalShopId(shopId);
    setAddModalOpen(true);
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSortBy('popular');
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const shopNameMap = useMemo(
    () => new Map(shops.map((s) => [s.id, s.name.toLowerCase()])),
    [shops]
  );

  const filteredProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      if (selectedCategory !== 'all' && product.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      const shopName = shopNameMap.get(product.shopId) ?? '';
      return (
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.description.toLowerCase().includes(normalizedQuery) ||
        (product.origin?.toLowerCase().includes(normalizedQuery) ?? false) ||
        shopName.includes(normalizedQuery)
      );
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case 'price_asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        sorted.sort((a, b) => a.name.localeCompare(b.name, 'bn'));
        break;
      case 'popular':
      default:
        sorted.sort((a, b) => b.popularity - a.popularity);
        break;
    }
    return sorted;
  }, [products, selectedCategory, normalizedQuery, shopNameMap, sortBy]);

  const filteredShops = useMemo(() => {
    return shops.filter((shop) => {
      if (
        selectedCategory !== 'all' &&
        !shop.categories.includes(selectedCategory)
      ) {
        return false;
      }
      if (!normalizedQuery) return true;
      return (
        shop.name.toLowerCase().includes(normalizedQuery) ||
        shop.ownerName.toLowerCase().includes(normalizedQuery) ||
        shop.location.toLowerCase().includes(normalizedQuery) ||
        shop.specialty.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [shops, selectedCategory, normalizedQuery]);

  const activeShop = selectedShopId
    ? shops.find((s) => s.id === selectedShopId) ?? null
    : null;

  const activeProduct = selectedProductId
    ? products.find((p) => p.id === selectedProductId) ?? null
    : null;

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9F7] text-[#171E19]">
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        cartCount={totalCartItems}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          totalShops={shops.length}
          totalProducts={products.length}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={() => scrollToElement('market-module')}
          onSelectView={(view) => handleNavigate(view, 'market-module')}
        />

        {/* Core Shop & Product Listing Module */}
        <section
          id="market-module"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12 scroll-mt-16"
        >
          {activeShop ? (
            <ShopDetailView
              shop={activeShop}
              products={products}
              cart={cart}
              onBack={() => setSelectedShopId(null)}
              onAddToCart={handleAddToCart}
              onUpdateCartQty={handleUpdateCartQty}
              onSelectProduct={(id) => setSelectedProductId(id)}
              onOpenAddProduct={(shopId) => openAddModal('product', shopId)}
            />
          ) : (
            <div className="space-y-6">
              {/* Module heading + primary merchant add button */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E2E6DF]">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171E19]">
                    দোকান ও পণ্যের তালিকা
                  </h2>
                  <p className="text-[15px] text-[#56635A] mt-1">
                    কাপাসিয়া বাজারের দোকান ঘুরে দেখুন, পণ্যের দাম তুলনা করুন এবং প্রয়োজনীয় বাজার ব্যাগে যোগ করুন।
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      openAddModal(activeView === 'shops' ? 'shop' : 'product')
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#165B3A] bg-white border border-[#165B3A]/40 hover:bg-[#EBF3EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>
                      {activeView === 'shops'
                        ? 'নতুন দোকান যোগ করুন'
                        : 'নতুন পণ্য ও দাম যোগ'}
                    </span>
                  </button>
                </div>
              </div>

              {/* View Switcher + Search + Sort toolbar */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div
                  role="tablist"
                  aria-label="বাজার দেখার ধরন"
                  className="inline-flex items-center gap-1 p-1 bg-[#EAECE8] rounded-lg self-start overflow-x-auto max-w-full"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeView === 'products'}
                    onClick={() => setActiveView('products')}
                    className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeView === 'products'
                        ? 'bg-white text-[#171E19] shadow-sm'
                        : 'text-[#56635A] hover:text-[#171E19]'
                    }`}
                  >
                    সব পণ্য ({formatNumberBn(filteredProducts.length)})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeView === 'shops'}
                    onClick={() => setActiveView('shops')}
                    className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeView === 'shops'
                        ? 'bg-white text-[#171E19] shadow-sm'
                        : 'text-[#56635A] hover:text-[#171E19]'
                    }`}
                  >
                    দোকানসমূহ ({formatNumberBn(filteredShops.length)})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeView === 'prices'}
                    onClick={() => setActiveView('prices')}
                    className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeView === 'prices'
                        ? 'bg-white text-[#171E19] shadow-sm'
                        : 'text-[#56635A] hover:text-[#171E19]'
                    }`}
                  >
                    আজকের বাজারদর
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="relative sm:w-64">
                    <Search className="w-4 h-4 text-[#56635A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ফিল্টার করুন..."
                      className="w-full h-10 pl-9 pr-8 bg-white border border-[#E2E6DF] rounded-lg text-sm text-[#171E19] placeholder:text-[#78857C] focus:border-[#165B3A] focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78857C] hover:text-[#171E19] cursor-pointer"
                        aria-label="সার্চ মুছুন"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {activeView === 'products' && (
                    <div className="relative flex items-center">
                      <SlidersHorizontal className="w-4 h-4 text-[#56635A] absolute left-3 pointer-events-none" />
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as SortOption)}
                        aria-label="সাজানোর ক্রম"
                        className="h-10 pl-9 pr-8 bg-white border border-[#E2E6DF] rounded-lg text-sm text-[#171E19] focus:border-[#165B3A] focus:outline-none cursor-pointer w-full sm:w-auto"
                      >
                        <option value="popular">জনপ্রিয়তা অনুযায়ী</option>
                        <option value="price_asc">দাম: কম থেকে বেশি</option>
                        <option value="price_desc">দাম: বেশি থেকে কম</option>
                        <option value="name">নাম অনুযায়ী</option>
                      </select>
                    </div>
                  )}
                </div>
              </div>

              {/* Category filter bar */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {MARKET_CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setSelectedCategory(category.id)}
                      className={`px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#165B3A] border-[#165B3A] text-white'
                          : 'bg-white border-[#E2E6DF] text-[#56635A] hover:text-[#171E19] hover:border-[#cfd6cb]'
                      }`}
                    >
                      {category.shortLabel}
                    </button>
                  );
                })}
                {(selectedCategory !== 'all' || searchQuery) && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-3 py-2 text-sm font-medium text-[#9E2A2B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    সব মুছুন
                  </button>
                )}
              </div>

              {/* Active module view */}
              <div className="pt-2">
                {activeView === 'products' && (
                  <ProductCatalog
                    products={filteredProducts}
                    allProducts={products}
                    shops={shops}
                    cart={cart}
                    onAddToCart={handleAddToCart}
                    onUpdateCartQty={handleUpdateCartQty}
                    onSelectProduct={(id) => setSelectedProductId(id)}
                    onSelectShop={handleSelectShop}
                    onResetFilters={resetFilters}
                  />
                )}

                {activeView === 'shops' && (
                  <ShopDirectory
                    shops={filteredShops}
                    products={products}
                    onSelectShop={handleSelectShop}
                    onResetFilters={resetFilters}
                  />
                )}

                {activeView === 'prices' && (
                  <PriceComparisonTable
                    products={filteredProducts}
                    shops={shops}
                    onSelectShop={handleSelectShop}
                    onSelectProduct={(id) => setSelectedProductId(id)}
                    onResetFilters={resetFilters}
                  />
                )}
              </div>
            </div>
          )}
        </section>
      </main>

      <Footer
        onNavigate={handleNavigate}
        onOpenAddModal={(mode) => openAddModal(mode)}
      />

      <ProductDetailModal
        product={activeProduct}
        allProducts={products}
        shops={shops}
        cart={cart}
        onClose={() => setSelectedProductId(null)}
        onAddToCart={handleAddToCart}
        onUpdateCartQty={handleUpdateCartQty}
        onSelectShop={handleSelectShop}
        onSelectProduct={(id) => setSelectedProductId(id)}
      />

      <AddEntryModal
        open={addModalOpen}
        initialMode={addModalMode}
        defaultShopId={addModalShopId}
        shops={shops}
        onClose={() => setAddModalOpen(false)}
        onAddProduct={handleAddProduct}
        onAddShop={handleAddShop}
      />

      <CartDrawer
        open={cartOpen}
        cart={cart}
        products={products}
        shops={shops}
        orders={orders}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
      />

      {/* Quiet toast notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 bg-[#171E19] text-white text-sm font-medium rounded-lg shadow-lg whitespace-nowrap max-w-[92vw] truncate"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
