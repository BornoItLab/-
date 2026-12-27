import type { ViewTab } from '../types/market';

interface FooterProps {
  onNavigate: (view: ViewTab, scrollToId?: string) => void;
  onOpenAddModal: (mode: 'product' | 'shop') => void;
}

export function Footer({ onNavigate, onOpenAddModal }: FooterProps) {
  return (
    <footer className="bg-white border-t border-[#E2E6DF] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <p className="font-display text-xl font-bold text-[#171E19] mb-2">
              কাপাসিয়া বাজার
            </p>
            <p className="text-sm text-[#56635A] leading-relaxed max-w-sm">
              কাপাসিয়া উপজেলা, গাজীপুর-১৭৩০। বাজারের নিবন্ধিত দোকান, তাজা পণ্য ও আজকের খুচরা বাজারদর জানার সহজ মাধ্যম।
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-[#171E19] mb-3">
              দ্রুত লিংক
            </h3>
            <ul className="space-y-2 text-sm text-[#56635A]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('products', 'market-module')}
                  className="hover:text-[#165B3A] transition-colors cursor-pointer"
                >
                  পণ্যের তালিকা
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shops', 'market-module')}
                  className="hover:text-[#165B3A] transition-colors cursor-pointer"
                >
                  দোকানসমূহ
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('prices', 'market-module')}
                  className="hover:text-[#165B3A] transition-colors cursor-pointer"
                >
                  আজকের বাজারদর
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-[#171E19] mb-3">
              ব্যবসায়ীদের জন্য
            </h3>
            <ul className="space-y-2 text-sm text-[#56635A]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenAddModal('shop')}
                  className="hover:text-[#165B3A] transition-colors cursor-pointer"
                >
                  নতুন দোকান নিবন্ধন করুন
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenAddModal('product')}
                  className="hover:text-[#165B3A] transition-colors cursor-pointer"
                >
                  নতুন পণ্য ও দাম যুক্ত করুন
                </button>
              </li>
              <li className="text-xs text-[#78857C] pt-1">
                বাজার সময়: প্রতিদিন সকাল ৫:৩০ – রাত ১০:০০
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#E2E6DF] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#78857C]">
          <p>© ২০২৬ কাপাসিয়া বাজার · সর্বস্বত্ব সংরক্ষিত</p>
          <p>কাপাসিয়া, গাজীপুর · স্থানীয় বাজার ও ন্যায্য দরের তথ্য</p>
        </div>
      </div>
    </footer>
  );
}
