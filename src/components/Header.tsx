import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { ViewTab } from '../types/market';
import { toBengaliDigits } from '../utils/format';

interface HeaderProps {
  activeView: ViewTab;
  onNavigate: (view: ViewTab, scrollToId?: string) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export function Header({
  activeView,
  onNavigate,
  cartCount,
  onOpenCart,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; view: ViewTab; targetId: string; isHome?: boolean }[] = [
    { label: 'হোম', view: 'products', targetId: 'top', isHome: true },
    { label: 'দোকানসমূহ', view: 'shops', targetId: 'market-module' },
    { label: 'পণ্য তালিকা', view: 'products', targetId: 'market-module' },
    { label: 'বাজারদর', view: 'prices', targetId: 'market-module' },
  ];

  const handleNavClick = (item: (typeof navItems)[number]) => {
    setMobileMenuOpen(false);
    if (item.isHome) {
      onNavigate('products', 'top');
    } else {
      onNavigate(item.view, item.targetId);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8F9F7]/95 backdrop-blur-sm border-b border-[#E2E6DF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('products', 'top')}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#171E19] hover:text-[#165B3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          কাপাসিয়া বাজার
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="প্রধান নেভিগেশন"
          className="hidden md:flex items-center gap-7 text-[15px] font-medium text-[#56635A]"
        >
          {navItems.map((item) => {
            const isActive = !item.isHome && activeView === item.view;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#165B3A] font-semibold'
                    : 'hover:text-[#171E19]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#165B3A]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#165B3A] hover:bg-[#10462C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" strokeWidth={2} />
            <span>ব্যাগ</span>
            <span className="tabular-nums opacity-95">
              ({toBengaliDigits(cartCount)})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#171E19] hover:bg-[#EBF3EE] transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#E2E6DF] px-4 py-3">
          <nav className="flex flex-col gap-1" aria-label="মোবাইল নেভিগেশন">
            {navItems.map((item) => {
              const isActive = !item.isHome && activeView === item.view;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`text-left px-3 py-2.5 rounded-lg text-[15px] font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#EBF3EE] text-[#165B3A] font-semibold'
                      : 'text-[#171E19] hover:bg-[#F8F9F7]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
