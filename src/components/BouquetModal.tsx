import { useEffect, useState, useRef } from 'react';
import {
  ArrowLeft,
  Eye,
  Heart,
  Minus,
  Plus,
  ChevronDown,
  ShoppingBag,
  Check,
  Sparkles,
} from 'lucide-react';
import {
  BOUQUETS,
  BouquetItem,
  ROOM_PREVIEW_IMAGE,
  SIZE_OPTIONS,
  WRAP_OPTIONS,
  formatKZT,
} from '../data/catalog';
import { useCart } from '../hooks/useCart';

interface BouquetModalProps {
  bouquet: BouquetItem | null;
  originRect?: DOMRect | null;
  onClose: () => void;
  onSelectAnother: (bouquet: BouquetItem) => void;
}

export function BouquetModal({
  bouquet,
  originRect,
  onClose,
  onSelectAnother,
}: BouquetModalProps) {
  const { addItem, totalCount, openCart } = useCart();
  const [sizeId, setSizeId] = useState<'S' | 'M' | 'L' | 'XL'>('M');
  const [wrapId, setWrapId] = useState<'vellum' | 'ribbon' | 'vase'>('vellum');
  const [withCard, setWithCard] = useState(false);
  const [cardNote, setCardNote] = useState('');
  const [qty, setQty] = useState(1);
  const [roomMode, setRoomMode] = useState(false);
  const [saved, setSaved] = useState(false);
  const [openAcc, setOpenAcc] = useState<string | null>('composition');
  const [justAdded, setJustAdded] = useState(false);
  const [entered, setEntered] = useState(false);

  const imageBoxRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Reset per bouquet + trigger smooth shared-element FLIP entrance
  useEffect(() => {
    if (!bouquet) {
      setEntered(false);
      return;
    }

    setSizeId('M');
    setWrapId(bouquet.category === 'vase' ? 'vase' : 'vellum');
    setWithCard(false);
    setCardNote('');
    setQty(1);
    setRoomMode(false);
    setJustAdded(false);
    scrollContainerRef.current?.scrollTo({ top: 0 });

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Run FLIP animation from clicked gallery frame to left showcase frame
    const imgBox = imageBoxRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (imgBox && originRect && !reduced) {
      const targetRect = imgBox.getBoundingClientRect();
      if (targetRect.width > 0 && originRect.width > 0) {
        const dx = originRect.left + originRect.width / 2 - (targetRect.left + targetRect.width / 2);
        const dy = originRect.top + originRect.height / 2 - (targetRect.top + targetRect.height / 2);
        const sx = Math.max(0.45, Math.min(1.4, originRect.width / targetRect.width));
        const sy = Math.max(0.45, Math.min(1.4, originRect.height / targetRect.height));

        imgBox.animate(
          [
            { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`, opacity: 0.92 },
            { transform: 'translate3d(0, 0, 0) scale(1, 1)', opacity: 1 },
          ],
          {
            duration: 620,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }
        );
      }
    }

    const frame = requestAnimationFrame(() => setEntered(true));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [bouquet, originRect, onClose]);

  if (!bouquet) return null;

  const selectedSize = SIZE_OPTIONS.find((s) => s.id === sizeId) ?? SIZE_OPTIONS[1];
  const selectedWrap = WRAP_OPTIONS.find((w) => w.id === wrapId) ?? WRAP_OPTIONS[0];
  // If vase is already included on gallery vase pieces, don't double-charge for ceramic vase
  const wrapDelta =
    bouquet.category === 'vase' && wrapId === 'vase' ? 0 : selectedWrap.priceDelta;
  const unitPrice = Math.max(18000, bouquet.price + selectedSize.priceDelta + wrapDelta);
  const related = BOUQUETS.filter((b) => b.id !== bouquet.id).slice(0, 4);

  const handleAdd = () => {
    const key = `${bouquet.id}-${sizeId}-${wrapId}-${withCard ? cardNote.trim() : 'nocard'}`;
    addItem(
      {
        key,
        id: bouquet.id,
        name: bouquet.name,
        subtitle: bouquet.subtitle,
        image: bouquet.editorialImage,
        bgColor: bouquet.cardBg,
        unitPrice,
        sizeLabel: `${selectedSize.label} (${selectedSize.stems})`,
        wrapLabel: selectedWrap.label,
        cardNote: withCard && cardNote.trim() ? cardNote.trim() : undefined,
      },
      qty
    );
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Карточка букета ${bouquet.name}`}
      className={`fixed inset-0 z-[70] bg-[#191619] text-[#F6F2EC] transition-opacity duration-400 ${
        entered ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Top Modal Header (Lantern-style dark minimal strip) */}
      <div className="sticky top-0 z-30 h-16 sm:h-18 px-4 sm:px-8 lg:px-12 border-b border-white/10 bg-[#191619]/90 backdrop-blur-xl flex items-center justify-between">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 text-[13px] font-medium text-[#F6F2EC]/80 hover:text-[#F6F2EC] transition-colors cursor-pointer py-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Назад в галерею</span>
        </button>

        <span className="font-serif-editorial text-[20px] tracking-[0.16em] text-[#F6F2EC] hidden sm:inline">
          NÉROLI
        </span>

        <button
          type="button"
          onClick={() => {
            onClose();
            openCart();
          }}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/8 hover:bg-white/15 text-[12px] font-mono-meta text-[#F6F2EC] transition-colors cursor-pointer"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Корзина ({totalCount})</span>
        </button>
      </div>

      {/* Scrollable Body */}
      <div
        ref={scrollContainerRef}
        className="h-[calc(100dvh-4rem)] sm:h-[calc(100dvh-4.5rem)] overflow-y-auto"
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(320px,520px)_1fr] gap-8 lg:gap-16 items-start">
            {/* LEFT COLUMN: Sticky Framed Portrait + "В интерьере" Toggle */}
            <div className="lg:sticky lg:top-8">
              <div
                ref={imageBoxRef}
                className="relative aspect-[3/4] p-[6px] rounded-[4px] bg-gradient-to-b from-[#D7B98A] via-[#B89566] to-[#8C6D46] shadow-[0_30px_70px_rgba(0,0,0,0.65)]"
              >
                <div className="relative w-full h-full overflow-hidden bg-[#1D191D]">
                  <img
                    src={roomMode ? ROOM_PREVIEW_IMAGE : bouquet.editorialImage}
                    alt={roomMode ? `${bouquet.name} в интерьере` : bouquet.name}
                    className="w-full h-full object-cover transition-all duration-500"
                  />
                  {roomMode && (
                    <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#191619]/75 backdrop-blur-md text-[10px] font-mono-meta uppercase tracking-[0.18em] text-[#EBDAC4]">
                      Пример в дневном интерьере
                    </span>
                  )}
                </div>
              </div>

              {/* Lantern Bottom Image Action Row */}
              <div className="mt-4 flex items-center justify-between text-[12px] text-[#F6F2EC]/65">
                <span className="font-mono-meta">{roomMode ? '2 / 2' : '1 / 2'}</span>

                <button
                  type="button"
                  onClick={() => setRoomMode((v) => !v)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border transition-all cursor-pointer ${
                    roomMode
                      ? 'bg-[#EBDAC4] text-[#191619] border-[#EBDAC4]'
                      : 'border-white/15 text-[#F6F2EC]/85 hover:bg-white/10'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{roomMode ? 'Показать букет крупно' : 'Посмотреть в интерьере'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSaved((v) => !v)}
                  aria-label="Сохранить в избранное"
                  className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                    saved
                      ? 'border-[#E8D4D8] text-[#E8D4D8] bg-[#E8D4D8]/12'
                      : 'border-white/15 text-[#F6F2EC]/65 hover:text-[#F6F2EC]'
                  }`}
                >
                  <Heart className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>

            {/* RIGHT COLUMN: Lantern-Inspired Product Configurator */}
            <div
              className={`transition-all duration-500 delay-100 ${
                entered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
              }`}
            >
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.22em] text-[#EBDAC4]/70">
                Коллекция NÉROLI · № {bouquet.index} · {bouquet.seasonNote}
              </p>

              <h1 className="mt-2 font-sans-editorial font-extrabold uppercase tracking-[-0.035em] leading-[0.95] text-[34px] sm:text-[48px] text-[#F6F2EC]">
                {bouquet.name}
              </h1>

              <p className="mt-2 font-serif-editorial italic text-[22px] text-[#EBDAC4]/88">
                {bouquet.subtitle}
              </p>

              <p className="mt-4 text-[15px] leading-[1.65] text-[#F6F2EC]/74 max-w-[540px]">
                {bouquet.description}
              </p>

              <div className="mt-6 pb-6 border-b border-white/10 flex flex-wrap items-baseline justify-between gap-3">
                <p className="font-mono-meta text-[26px] sm:text-[30px] font-medium text-[#F6F2EC]">
                  {formatKZT(unitPrice)}
                </p>
                <p className="text-[12px] text-[#F6F2EC]/55">
                  Аквабокс, подкормка и фото перед выездом включены
                </p>
              </div>

              {/* SIZE SELECTOR */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="font-mono-meta text-[11px] uppercase tracking-[0.2em] text-[#F6F2EC]/60">
                    Размер{' '}
                    <span className="text-[#F6F2EC] normal-case tracking-normal ml-1">
                      {selectedSize.stems}
                    </span>
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SIZE_OPTIONS.map((opt) => {
                    const active = sizeId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSizeId(opt.id)}
                        className={`px-3 py-2.5 rounded-[6px] border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[#D7B98A] border-[#D7B98A] text-[#191619]'
                            : 'bg-white/[0.03] border-white/15 text-[#F6F2EC]/80 hover:border-white/35'
                        }`}
                      >
                        <div className="text-[13px] font-semibold leading-tight">
                          {opt.label}
                        </div>
                        <div
                          className={`text-[11px] mt-0.5 ${
                            active ? 'text-[#191619]/75' : 'text-[#F6F2EC]/48'
                          }`}
                        >
                          {opt.stems}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* WRAP / VESSEL VISUAL SELECTOR (homage to Lantern's Frame thumbnails) */}
              <div className="mt-6">
                <span className="block font-mono-meta text-[11px] uppercase tracking-[0.2em] text-[#F6F2EC]/60 mb-2.5">
                  Оформление{' '}
                  <span className="text-[#F6F2EC] normal-case tracking-normal ml-1">
                    {selectedWrap.label}
                  </span>
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {WRAP_OPTIONS.map((opt) => {
                    const active = wrapId === opt.id;
                    const priceNote =
                      bouquet.category === 'vase' && opt.id === 'vase'
                        ? 'Включено'
                        : opt.priceDelta > 0
                          ? `+${formatKZT(opt.priceDelta)}`
                          : 'Бесплатно';

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setWrapId(opt.id)}
                        className={`p-2.5 rounded-[8px] border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[#D7B98A]/18 border-[#D7B98A] text-[#F6F2EC]'
                            : 'bg-white/[0.03] border-white/14 text-[#F6F2EC]/75 hover:border-white/35'
                        }`}
                      >
                        <div className="aspect-[4/3] w-full rounded-[4px] overflow-hidden mb-2 bg-[#262127] relative flex items-center justify-center">
                          <img
                            src={bouquet.editorialImage}
                            alt=""
                            className={`w-full h-full object-cover transition-transform duration-300 ${
                              opt.id === 'vase'
                                ? 'scale-95 border-2 border-[#EBDAC4]/50'
                                : opt.id === 'ribbon'
                                  ? 'scale-110'
                                  : 'scale-100'
                            }`}
                          />
                          <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-[#191619]/80 text-[9px] font-mono-meta text-[#EBDAC4]">
                            {priceNote}
                          </span>
                        </div>
                        <div className="text-[12px] font-semibold leading-tight">
                          {opt.label}
                        </div>
                        <div className="text-[10px] text-[#F6F2EC]/52 mt-0.5 line-clamp-1">
                          {opt.note}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* HANDWRITTEN CARD TOGGLE */}
              <div className="mt-6">
                <span className="block font-mono-meta text-[11px] uppercase tracking-[0.2em] text-[#F6F2EC]/60 mb-2.5">
                  Открытка от руки
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setWithCard(false)}
                    className={`px-4 py-2 rounded-[6px] border text-[13px] transition-all cursor-pointer ${
                      !withCard
                        ? 'bg-[#D7B98A] border-[#D7B98A] text-[#191619] font-medium'
                        : 'border-white/15 text-[#F6F2EC]/75 hover:border-white/35'
                    }`}
                  >
                    Без открытки
                  </button>
                  <button
                    type="button"
                    onClick={() => setWithCard(true)}
                    className={`px-4 py-2 rounded-[6px] border text-[13px] transition-all cursor-pointer ${
                      withCard
                        ? 'bg-[#D7B98A] border-[#D7B98A] text-[#191619] font-medium'
                        : 'border-white/15 text-[#F6F2EC]/75 hover:border-white/35'
                    }`}
                  >
                    Подписать от руки · Бесплатно
                  </button>
                </div>

                {withCard && (
                  <textarea
                    value={cardNote}
                    onChange={(e) => setCardNote(e.target.value)}
                    rows={2}
                    placeholder="Напишите текст, и каллиграф перенесёт его на хлопковую карточку..."
                    className="mt-3 w-full rounded-[8px] bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-[14px] text-[#F6F2EC] placeholder:text-[#F6F2EC]/38 focus:outline-none focus:border-[#D7B98A]"
                  />
                )}
              </div>

              {/* QUANTITY + ADD TO BAG CTA (exact Lantern wide CTA rhythm) */}
              <div className="mt-7 flex items-stretch gap-3">
                <div className="flex items-center border border-white/18 rounded-[6px] bg-white/[0.03]">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Уменьшить количество"
                    className="w-11 h-13 flex items-center justify-center text-[#F6F2EC]/80 hover:text-[#F6F2EC] cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center font-mono-meta text-[15px]">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(10, q + 1))}
                    aria-label="Увеличить количество"
                    className="w-11 h-13 flex items-center justify-center text-[#F6F2EC]/80 hover:text-[#F6F2EC] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className={`flex-1 h-13 rounded-[6px] font-mono-meta uppercase tracking-[0.16em] text-[12px] sm:text-[13px] font-medium flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer ${
                    justAdded
                      ? 'bg-[#CDD8CA] text-[#191619]'
                      : 'bg-[#F6F2EC] text-[#191619] hover:bg-[#EBDAC4]'
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Добавлено в корзину</span>
                    </>
                  ) : (
                    <>
                      <span>В корзину · {formatKZT(unitPrice * qty)}</span>
                    </>
                  )}
                </button>
              </div>

              {/* ACCORDIONS */}
              <div className="mt-8 border-t border-white/12 divide-y divide-white/12">
                {[
                  {
                    id: 'composition',
                    title: 'Состав и размеры',
                    content: (
                      <ul className="space-y-1.5 text-[14px] text-[#F6F2EC]/74">
                        {bouquet.composition.map((line) => (
                          <li key={line} className="flex items-center gap-2">
                            <Sparkles className="w-3 h-3 text-[#D7B98A] shrink-0" />
                            <span>{line}</span>
                          </li>
                        ))}
                        <li className="pt-2 text-[12px] font-mono-meta text-[#F6F2EC]/50">
                          Высота композиции ≈ {bouquet.heightCm} см
                        </li>
                      </ul>
                    ),
                  },
                  {
                    id: 'delivery',
                    title: 'Доставка и аквабокс',
                    content: (
                      <p className="text-[14px] leading-relaxed text-[#F6F2EC]/74">
                        Бережная курьерская доставка по городу за 90 минут в специальном
                        аквабоксе с водой и защитной бумаге по сезону. Перед выездом
                        присылаем живое фото в WhatsApp или Telegram.
                      </p>
                    ),
                  },
                  {
                    id: 'care',
                    title: 'Стойкость и уход',
                    content: (
                      <p className="text-[14px] leading-relaxed text-[#F6F2EC]/74">
                        {bouquet.longevity}. Подрежьте стебли острым ножом под углом 45° и
                        ставьте букет вдали от прямого солнца и фруктов.
                      </p>
                    ),
                  },
                ].map((acc) => {
                  const isOpen = openAcc === acc.id;
                  return (
                    <div key={acc.id} className="py-4">
                      <button
                        type="button"
                        onClick={() => setOpenAcc(isOpen ? null : acc.id)}
                        className="w-full flex items-center justify-between text-left text-[14px] font-medium text-[#F6F2EC] cursor-pointer"
                      >
                        <span>{acc.title}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#F6F2EC]/60 transition-transform duration-300 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && <div className="pt-3">{acc.content}</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* BOTTOM RELATED STRIP (exact Lantern "GET THE COLLECTION") */}
          <div className="mt-16 sm:mt-24 pt-10 border-t border-white/10">
            <h2 className="font-sans-editorial font-extrabold uppercase tracking-[-0.03em] text-[24px] sm:text-[32px] text-[#F6F2EC] mb-7">
              ДРУГИЕ БУКЕТЫ КОЛЛЕКЦИИ
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {related.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectAnother(item)}
                  className="group text-left cursor-pointer"
                >
                  <div className="aspect-[3/4] p-[4px] rounded-[4px] bg-gradient-to-b from-[#D7B98A]/75 to-[#8C6D46]/55 overflow-hidden">
                    <div className="w-full h-full overflow-hidden bg-[#1D191D]">
                      <img
                        src={item.editorialImage}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  </div>
                  <p className="mt-3 font-serif-editorial text-[19px] text-[#F6F2EC] group-hover:text-[#EBDAC4] transition-colors">
                    {item.name}
                  </p>
                  <p className="font-mono-meta text-[12px] text-[#F6F2EC]/55 mt-0.5">
                    {formatKZT(item.price)}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
