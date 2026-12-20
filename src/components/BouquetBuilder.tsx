import { useState, useMemo } from 'react';
import { Check, X, Sparkles, RotateCcw } from 'lucide-react';
import { BUILDER_STEMS, formatKZT } from '../data/catalog';
import { useCart } from '../hooks/useCart';

const DEFAULT_SELECTED = ['peony', 'hydrangea', 'ranunculus'];

export function BouquetBuilder() {
  const { addItem } = useCart();
  const [selectedIds, setSelectedIds] = useState<string[]>(DEFAULT_SELECTED);
  const [added, setAdded] = useState(false);

  const toggleStem = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 5) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const selectedStems = useMemo(
    () =>
      selectedIds
        .map((id) => BUILDER_STEMS.find((s) => s.id === id))
        .filter((s): s is NonNullable<typeof s> => Boolean(s)),
    [selectedIds]
  );

  const baseSum = selectedStems.reduce((sum, s) => sum + s.price, 0);
  const hasDiscount = selectedStems.length >= 3;
  const discountAmount = hasDiscount ? Math.round(baseSum * 0.1) : 0;
  const finalPrice = baseSum - discountAmount;
  const totalStems = selectedStems.reduce((sum, s) => sum + s.stemsPerUnit, 0);

  const moodLabel = useMemo(() => {
    if (selectedStems.length === 0) return 'Выберите от 2 до 5 сортов';
    return selectedStems
      .slice(0, 2)
      .map((s) => s.moodWord)
      .join(' + ');
  }, [selectedStems]);

  const handleAddCustom = () => {
    if (selectedStems.length < 2) return;
    const names = selectedStems.map((s) => s.name).join(', ');
    addItem({
      key: `custom-${[...selectedIds].sort().join('-')}`,
      id: 'custom-bouquet',
      name: 'Авторский сет по выбору',
      subtitle: names,
      image: selectedStems[0].image,
      bgColor: selectedStems[0].swatchBg,
      unitPrice: finalPrice,
      sizeLabel: `${totalStems} стеблей · ${selectedStems.length} сорта`,
      wrapLabel: 'Матовая калька и шёлковая лента',
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <section
      id="builder"
      aria-label="Интерактивный конструктор авторского букета"
      className="relative z-40 bg-[#F6F2EC] pt-4 sm:pt-6 pb-16 sm:pb-24 px-3 sm:px-6 lg:px-10"
    >
      <div className="max-w-[1440px] mx-auto rounded-[32px] sm:rounded-[48px] bg-[#191619] text-[#F6F2EC] overflow-hidden relative px-5 sm:px-10 lg:px-14 pt-20 pb-12 sm:py-16 lg:py-20 shadow-[0_32px_80px_rgba(25,22,25,0.22)]">
        {/* Soft studio top ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[360px]"
          style={{
            background:
              'radial-gradient(ellipse 60% 50% at 72% 42%, rgba(232, 212, 216, 0.16) 0%, rgba(214, 204, 226, 0.06) 45%, transparent 74%)',
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-10 lg:gap-12 items-center">
          {/* LEFT: STRIDE "BUILD YOUR PACK" Selector */}
          <div>
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.22em] text-[#EBDAC4]/70 mb-4">
              Живой конструктор · Выберите 3–5 сортов
            </p>

            <h2
              className="font-sans-editorial font-extrabold uppercase tracking-[-0.04em] leading-[0.94] text-[#F6F2EC]"
              style={{ fontSize: 'clamp(2.1rem, 4.7vw, 4.1rem)' }}
            >
              СОБЕРИ СВОЙ
              <br />
              <span className="inline-flex items-center justify-center align-middle px-3 py-0.5 mr-2.5 rounded-[10px] bg-[#F6F2EC] text-[#191619] text-[0.72em] leading-none">
                {selectedStems.length}
              </span>
              СЕТ И ПОЛУЧИ
              <br />
              <span className="text-[#EBDAC4]">−10% ВЫГОДУ</span>
            </h2>

            <p className="mt-4 text-[14px] sm:text-[15px] text-[#F6F2EC]/66 max-w-[460px] leading-relaxed">
              Нажмите на сорта ниже — справа сразу сложится живая композиция. Флорист
              соберёт выбранные цветы по спирали в единой пастельной палитре.
            </p>

            {/* 6 Interactive Pastel Flower Swatches */}
            <div className="mt-8 grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-3">
              {BUILDER_STEMS.map((stem) => {
                const isSelected = selectedIds.includes(stem.id);
                return (
                  <button
                    key={stem.id}
                    type="button"
                    onClick={() => toggleStem(stem.id)}
                    aria-pressed={isSelected}
                    className="group flex flex-col items-center text-center cursor-pointer focus:outline-none"
                  >
                    <div
                      style={{ backgroundColor: stem.swatchBg }}
                      className={`relative w-full aspect-[3/4] rounded-[16px] p-2 flex items-center justify-center overflow-hidden transition-all duration-300 ${
                        isSelected
                          ? 'ring-2 ring-[#F6F2EC] ring-offset-2 ring-offset-[#191619] scale-[1.02]'
                          : 'opacity-72 hover:opacity-100 hover:-translate-y-0.5'
                      }`}
                    >
                      <img
                        src={stem.image}
                        alt={stem.name}
                        loading="lazy"
                        draggable={false}
                        className="w-full h-full object-contain drop-shadow-[0_8px_12px_rgba(35,30,28,0.16)] transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    <span className="mt-2 text-[11px] font-medium leading-tight text-[#F6F2EC]/88 line-clamp-2 min-h-[28px]">
                      {stem.name}
                    </span>
                    <span className="font-mono-meta text-[10px] text-[#F6F2EC]/48 mt-0.5">
                      {formatKZT(stem.price)}
                    </span>

                    {/* STRIDE Spring Circle Checkbox */}
                    <span
                      className={`mt-2 w-6 h-6 rounded-full flex items-center justify-center border transition-all duration-300 ${
                        isSelected
                          ? 'bg-[#F6F2EC] border-[#F6F2EC] text-[#191619] scale-105'
                          : 'border-white/25 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" strokeWidth={2.6} />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Action Bar */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={selectedStems.length < 2}
                onClick={handleAddCustom}
                className={`h-13 px-7 rounded-full text-[14px] font-semibold flex items-center gap-2.5 transition-all cursor-pointer active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${
                  added
                    ? 'bg-[#CDD8CA] text-[#191619]'
                    : 'bg-[#F6F2EC] text-[#191619] hover:bg-[#EBDAC4]'
                }`}
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Сборка добавлена</span>
                  </>
                ) : (
                  <>
                    <span>
                      {selectedStems.length < 2
                        ? 'Выберите минимум 2 сорта'
                        : `В корзину · ${formatKZT(finalPrice)}`}
                    </span>
                  </>
                )}
              </button>

              {hasDiscount && (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#EBDAC4]/12 border border-[#EBDAC4]/25 text-[12px] font-mono-meta text-[#EBDAC4]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Экономия {formatKZT(discountAmount)}</span>
                </span>
              )}

              {selectedStems.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  aria-label="Сбросить сборку"
                  className="w-11 h-11 rounded-full border border-white/15 text-[#F6F2EC]/65 hover:text-[#F6F2EC] hover:border-white/35 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* RIGHT: Live Visual Bouquet Composition Stage */}
          <div className="relative flex flex-col items-center justify-center min-h-[380px] sm:min-h-[460px]">
            {/* Radial light behind bouquet */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-[320px] sm:w-[400px] h-[320px] sm:h-[400px] rounded-full blur-3xl opacity-40 transition-colors duration-700"
              style={{
                background:
                  selectedStems.length > 0
                    ? `radial-gradient(circle, ${selectedStems[0].swatchBg}55 0%, transparent 72%)`
                    : 'radial-gradient(circle, rgba(235,218,196,0.18) 0%, transparent 72%)',
              }}
            />

            {/* Layered Live Floral Silhouette */}
            <div className="relative w-full max-w-[400px] h-[340px] sm:h-[400px] flex items-center justify-center">
              {selectedStems.length === 0 ? (
                <div className="text-center px-6 py-10 rounded-[28px] border border-dashed border-white/16">
                  <p className="font-serif-editorial italic text-[24px] text-[#F6F2EC]/70">
                    Ваша ваза пока пуста
                  </p>
                  <p className="mt-2 text-[13px] text-[#F6F2EC]/45">
                    Нажмите на любые цветы слева, чтобы увидеть живую сборку
                  </p>
                </div>
              ) : (
                <>
                  {selectedStems.map((stem, index) => {
                    // Fan out selected stems gracefully around center
                    const spread =
                      selectedStems.length === 1
                        ? 0
                        : (index / (selectedStems.length - 1) - 0.5) * 2;
                    const tx = spread * 78;
                    const ty = Math.abs(spread) * 18 - 10;
                    const rot = spread * 18;
                    const scale = 1.04 - Math.abs(spread) * 0.1;

                    return (
                      <div
                        key={stem.id}
                        style={{
                          transform: `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg) scale(${scale})`,
                          zIndex: 20 - Math.round(Math.abs(spread) * 8),
                        }}
                        className="absolute w-[170px] sm:w-[215px] aspect-[3/4] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-center justify-center"
                      >
                        <img
                          src={stem.image}
                          alt={stem.name}
                          draggable={false}
                          className="w-full h-full object-contain drop-shadow-[0_24px_34px_rgba(0,0,0,0.55)]"
                        />

                        {/* STRIDE floating "×" remove badge */}
                        <button
                          type="button"
                          onClick={() => toggleStem(stem.id)}
                          aria-label={`Убрать ${stem.name}`}
                          className="absolute -top-1 right-3 w-7 h-7 rounded-full bg-[#191619]/85 border border-white/25 text-[#F6F2EC] hover:bg-[#F6F2EC] hover:text-[#191619] flex items-center justify-center transition-all shadow-lg cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}

                  {/* Delicate silk ribbon cuff visual tying stems cleanly at base */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-14 sm:bottom-16 left-1/2 -translate-x-1/2 z-30 w-24 h-7 rounded-full bg-gradient-to-r from-[#DFD2C3] via-[#F6F2EC] to-[#D9C7B6] opacity-95 shadow-[0_10px_24px_rgba(0,0,0,0.45)] flex items-center justify-center"
                  >
                    <span className="font-serif-editorial text-[10px] tracking-[0.22em] text-[#231E1C]">
                      NÉROLI
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Live Bouquet Mood Metadata Pill */}
            <div className="mt-2 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 rounded-full bg-white/[0.06] border border-white/12 text-[12px]">
              <span className="font-mono-meta text-[10px] uppercase tracking-[0.18em] text-[#EBDAC4]">
                Палитра:
              </span>
              <span className="text-[#F6F2EC]/88">{moodLabel}</span>
              {totalStems > 0 && (
                <span className="font-mono-meta text-[11px] text-[#F6F2EC]/50">
                  · {totalStems} стеблей
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
