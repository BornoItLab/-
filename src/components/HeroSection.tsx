import { ArrowRight, Search } from 'lucide-react';
import { MARKET_IMAGES } from '../data/marketData';
import type { ViewTab } from '../types/market';
import { formatNumberBn } from '../utils/format';
import { MarketImage } from './MarketImage';

interface HeroSectionProps {
  totalShops: number;
  totalProducts: number;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onSearchSubmit: () => void;
  onSelectView: (view: ViewTab) => void;
}

export function HeroSection({
  totalShops,
  totalProducts,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onSelectView,
}: HeroSectionProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  return (
    <section id="top" className="border-b border-[#E2E6DF] bg-[#F8F9F7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 lg:pt-12 lg:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left column: Focal editorial copy + search + CTA */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-[#165B3A] mb-3">
              কাপাসিয়া, গাজীপুর · দৈনিক সকাল ৬টা থেকে হালনাগাদ
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.18] tracking-tight text-[#171E19] mb-4 max-w-xl">
              কাপাসিয়া বাজারের দোকান, তাজা পণ্য ও আজকের ন্যায্য বাজারদর
            </h1>
            <p className="text-[16px] leading-relaxed text-[#56635A] mb-7 max-w-xl">
              বাজারে আসার আগেই দেখে নিন কোন দোকানে কোন পণ্য কত দামে পাওয়া যাচ্ছে। শাকসবজি, নদীর মাছ, চাল-ডাল, কাপাসিয়ার কাঁঠাল ও মসলার দর তুলনা করুন সহজেই।
            </p>

            <form onSubmit={handleSubmit} className="max-w-xl mb-6">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[#56635A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={2}
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="পণ্য বা দোকানের নাম লিখুন (যেমন: ইলিশ, কাঁঠাল, করিম)..."
                    className="w-full h-11 pl-10 pr-4 bg-white border border-[#E2E6DF] rounded-lg text-[15px] text-[#171E19] placeholder:text-[#78857C] focus:border-[#165B3A] focus:outline-none focus:ring-2 focus:ring-[#165B3A]/15 transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  className="h-11 px-5 bg-[#165B3A] hover:bg-[#10462C] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  খুঁজে দেখুন
                </button>
              </div>
            </form>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onSelectView('prices')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#165B3A] hover:text-[#10462C] transition-colors whitespace-nowrap shrink-0 cursor-pointer group"
              >
                <span>আজকের বাজারদর তুলনা করুন</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <span className="text-[#CBD2C9]" aria-hidden="true">
                |
              </span>
              <button
                type="button"
                onClick={() => onSelectView('shops')}
                className="text-sm font-medium text-[#56635A] hover:text-[#171E19] underline underline-offset-4 decoration-[#CBD2C9] hover:decoration-[#171E19] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                সব দোকান দেখুন
              </button>
            </div>
          </div>

          {/* Right column: Full-height matched editorial photography */}
          <div className="lg:col-span-6">
            <div className="relative w-full aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[340px] rounded-xl overflow-hidden bg-[#EBF3EE] border border-[#E2E6DF]">
              <MarketImage
                src={MARKET_IMAGES.hero}
                alt="কাপাসিয়া বাজারের সকালের তাজা শাকসবজি, কাঁঠাল ও পণ্যের দৃশ্য"
                className="w-full h-full object-cover"
                fallbackLabel="কাপাসিয়া বাজার"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-5 py-4">
                <p className="text-sm font-medium text-white">
                  স্থানীয় কৃষক ও নিবন্ধিত ব্যবসায়ীদের সরাসরি সংগ্রহ
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column summary strip below hero split */}
        <div className="mt-10 pt-7 border-t border-[#E2E6DF] grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          <div>
            <p className="text-2xl sm:text-3xl font-display font-bold text-[#171E19] tabular-nums">
              {formatNumberBn(totalShops)}টি
            </p>
            <p className="text-sm text-[#56635A] mt-0.5">নিবন্ধিত দোকান</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-display font-bold text-[#171E19] tabular-nums">
              {formatNumberBn(totalProducts)}টি
            </p>
            <p className="text-sm text-[#56635A] mt-0.5">তালিকাভুক্ত পণ্য ও দর</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-display font-bold text-[#171E19] tabular-nums">
              সকাল ৮:০০
            </p>
            <p className="text-sm text-[#56635A] mt-0.5">সর্বশেষ দর হালনাগাদ</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-display font-bold text-[#171E19] tabular-nums">
              ৳৫০০+
            </p>
            <p className="text-sm text-[#56635A] mt-0.5">সদরে ফ্রি ডেলিভারি</p>
          </div>
        </div>
      </div>
    </section>
  );
}
