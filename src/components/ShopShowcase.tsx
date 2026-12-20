import { useState } from 'react';
import { Plus, Check, ArrowUpRight } from 'lucide-react';
import { BOUQUETS, BouquetCategory, BouquetItem, formatKZT } from '../data/catalog';
import { useCart } from '../hooks/useCart';

interface ShopShowcaseProps {
  onOpenBouquet: (bouquet: BouquetItem, rect?: DOMRect) => void;
}

const FILTERS: { id: BouquetCategory; label: string }[] = [
  { id: 'all', label: 'Все букеты' },
  { id: 'peony', label: 'Пионы и розы' },
  { id: 'pastel', label: 'Нежная пастель' },
  { id: 'mono', label: 'Монохром' },
  { id: 'vase', label: 'В вазах' },
];

export function ShopShowcase({ onOpenBouquet }: ShopShowcaseProps) {
  const { addItem } = useCart();
  const [filter, setFilter] = useState<BouquetCategory>('all');
  const [addedId, setAddedId] = useState<string | null>(null);

  const visible =
    filter === 'all' ? BOUQUETS : BOUQUETS.filter((b) => b.category === filter);

  const handleQuickAdd = (e: React.MouseEvent, bouquet: BouquetItem) => {
    e.stopPropagation();
    addItem({
      key: `${bouquet.id}-M-vellum-nocard`,
      id: bouquet.id,
      name: bouquet.name,
      subtitle: bouquet.subtitle,
      image: bouquet.editorialImage,
      bgColor: bouquet.cardBg,
      unitPrice: bouquet.price,
      sizeLabel: `M · Авторский (${bouquet.stemsCount} стеблей)`,
      wrapLabel: bouquet.category === 'vase' ? 'Керамическая ваза' : 'Матовая калька',
    });
    setAddedId(bouquet.id);
    window.setTimeout(() => {
      setAddedId((prev) => (prev === bouquet.id ? null : prev));
    }, 1500);
  };

  return (
    <section
      id="shop"
      aria-label="Витрина готовых букетов сегодня"
      className="relative z-40 -mt-10 sm:-mt-14 rounded-t-[36px] sm:rounded-t-[52px] bg-[#F6F2EC] text-[#231E1C] pt-16 sm:pt-24 pb-16 sm:pb-24"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* STRIDE "GRAB A BAG" Header Split */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.22em] text-[#6E6560] mb-3">
              Витрина мастерской · В наличии сегодня
            </p>
            <h2
              className="font-sans-editorial font-extrabold uppercase tracking-[-0.04em] leading-[0.9] text-[#231E1C]"
              style={{ fontSize: 'clamp(2.4rem, 5.8vw, 4.9rem)' }}
            >
              БУКЕТЫ
              <br />
              СЕГОДНЯ
            </h2>
          </div>

          <div className="max-w-[360px]">
            <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#6E6560]">
              Восемь авторских композиций в мягкой палитре. Соберём за 25 минут и
              пришлём фото букета до отправки курьера.
            </p>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-8 sm:mb-10">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-4 py-2 rounded-full text-[13px] font-medium whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-[#231E1C] text-[#F6F2EC]'
                    : 'bg-[#231E1C]/[0.06] text-[#231E1C]/75 hover:bg-[#231E1C]/[0.12]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Cards: Horizontal scroll-snap rail on mobile, 4-col pastel grid on desktop */}
        <div className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 pb-2">
          {visible.map((bouquet) => {
            const isAdded = addedId === bouquet.id;
            const useCutout = Boolean(bouquet.heroSlide);

            return (
              <article
                key={bouquet.id}
                onClick={(e) =>
                  onOpenBouquet(bouquet, e.currentTarget.getBoundingClientRect())
                }
                style={{ backgroundColor: bouquet.cardBg }}
                className="group relative snap-start shrink-0 w-[78vw] sm:w-[320px] md:w-auto rounded-[28px] p-5 sm:p-6 flex flex-col justify-between min-h-[430px] sm:min-h-[470px] cursor-pointer transition-transform duration-500 ease-out hover:-translate-y-1.5 overflow-hidden"
              >
                {/* Top Card Label */}
                <div className="relative z-10 flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-sans-editorial font-extrabold uppercase tracking-[-0.03em] leading-[1.02] text-[20px] sm:text-[22px] text-[#231E1C]">
                      {bouquet.name}
                    </h3>
                    <p className="text-[12px] text-[#231E1C]/62 mt-1 line-clamp-1">
                      {bouquet.subtitle}
                    </p>
                  </div>
                  <span className="w-8 h-8 rounded-full bg-white/55 text-[#231E1C] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 shrink-0">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>

                {/* Center Bouquet Visual */}
                <div className="relative flex-1 flex items-center justify-center my-4">
                  {useCutout ? (
                    <img
                      src={bouquet.cutoutImage}
                      alt={bouquet.name}
                      loading="lazy"
                      draggable={false}
                      className="w-[82%] max-h-[265px] object-contain drop-shadow-[0_18px_24px_rgba(35,30,28,0.14)] transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    />
                  ) : (
                    <div className="w-[84%] aspect-[3/4] max-h-[260px] rounded-[18px] overflow-hidden shadow-[0_16px_30px_rgba(25,22,25,0.18)]">
                      <img
                        src={bouquet.editorialImage}
                        alt={bouquet.name}
                        loading="lazy"
                        draggable={false}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                      />
                    </div>
                  )}
                </div>

                {/* Bottom Price & STRIDE Quick-Add "+" Circle */}
                <div className="relative z-10 flex items-center justify-between pt-2">
                  <div>
                    <p className="font-mono-meta text-[15px] font-medium text-[#231E1C]">
                      {formatKZT(bouquet.price)}
                    </p>
                    <p className="font-mono-meta text-[10px] uppercase tracking-[0.15em] text-[#231E1C]/52">
                      {bouquet.stemsCount} стеблей · {bouquet.heightCm} см
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleQuickAdd(e, bouquet)}
                    aria-label={`Быстро добавить «${bouquet.name}» в корзину`}
                    className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 active:scale-90 cursor-pointer shadow-sm ${
                      isAdded
                        ? 'bg-[#3E5540] text-[#F6F2EC] scale-105'
                        : 'bg-[#231E1C] text-[#F6F2EC] hover:scale-108'
                    }`}
                  >
                    {isAdded ? (
                      <Check className="w-4 h-4" strokeWidth={2.4} />
                    ) : (
                      <Plus className="w-5 h-5" strokeWidth={2} />
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
