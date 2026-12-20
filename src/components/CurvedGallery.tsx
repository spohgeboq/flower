import { useState, useRef, useEffect, useCallback } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, LayoutGrid, Orbit } from 'lucide-react';
import { BOUQUETS, BouquetItem, formatKZT } from '../data/catalog';

interface CurvedGalleryProps {
  onOpenBouquet: (bouquet: BouquetItem, rect?: DOMRect) => void;
}

export function CurvedGallery({ onOpenBouquet }: CurvedGalleryProps) {
  const [viewMode, setViewMode] = useState<'gallery' | 'list'>('gallery');
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null);
  const [displayPos, setDisplayPos] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const targetPosRef = useRef(0);
  const currentPosRef = useRef(0);
  const draggingRef = useRef<{ active: boolean; startX: number; startPos: number; moved: boolean }>({
    active: false,
    startX: 0,
    startPos: 0,
    moved: false,
  });
  const rafRef = useRef<number>(0);

  const count = BOUQUETS.length;

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Smooth inertial lerp loop for walking round the 3D gallery hall
  useEffect(() => {
    if (viewMode !== 'gallery') return;
    let mounted = true;
    const tick = () => {
      if (!mounted) return;
      const diff = targetPosRef.current - currentPosRef.current;
      if (Math.abs(diff) > 0.0008) {
        currentPosRef.current += diff * 0.11;
        setDisplayPos(currentPosRef.current);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      mounted = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, [viewMode]);

  // Escape exits focus mode cleanly
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && focusedIdx !== null) {
        setFocusedIdx(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusedIdx]);

  const stepHall = useCallback(
    (dir: 1 | -1) => {
      if (focusedIdx !== null) {
        const nextIdx = (focusedIdx + dir + count) % count;
        setFocusedIdx(nextIdx);
        targetPosRef.current += dir;
      } else {
        targetPosRef.current = Math.round(targetPosRef.current) + dir;
      }
    },
    [focusedIdx, count]
  );

  // Wrapped shortest signed distance from continuous hall position
  const getRelativeOffset = (index: number, pos: number) => {
    const normPos = ((pos % count) + count) % count;
    let diff = index - normPos;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (viewMode !== 'gallery') return;
    draggingRef.current = {
      active: true,
      startX: e.clientX,
      startPos: targetPosRef.current,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.startX;
    if (Math.abs(dx) > 6) {
      draggingRef.current.moved = true;
      if (focusedIdx !== null) setFocusedIdx(null);
    }
    const sensitivity = isMobile ? 220 : 340;
    targetPosRef.current = draggingRef.current.startPos - dx / sensitivity;
  };

  const handlePointerUp = () => {
    if (!draggingRef.current.active) return;
    const moved = draggingRef.current.moved;
    draggingRef.current.active = false;
    if (moved && focusedIdx === null) {
      // Gently snap toward nearest frame on release
      targetPosRef.current = Math.round(targetPosRef.current * 2) / 2;
    }
  };

  const handleCardClick = (
    idx: number,
    bouquet: BouquetItem,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.stopPropagation();
    if (draggingRef.current.moved) {
      draggingRef.current.moved = false;
      return;
    }

    if (focusedIdx === idx) {
      // Second click: launch seamless FLIP shared-element transition into Product Detail!
      onOpenBouquet(bouquet, e.currentTarget.getBoundingClientRect());
      return;
    }

    // First click: smoothly glide this piece dead-center & flatten gallery into Focus Mode
    const rel = getRelativeOffset(idx, currentPosRef.current);
    targetPosRef.current = currentPosRef.current + rel;
    setFocusedIdx(idx);
  };

  const focusedBouquet = focusedIdx !== null ? BOUQUETS[focusedIdx] : null;

  return (
    <section
      id="gallery"
      aria-label="3D Галерея коллекции NÉROLI"
      className="relative z-40 -mt-10 sm:-mt-14 rounded-t-[36px] sm:rounded-t-[52px] bg-[#191619] text-[#F6F2EC] overflow-x-clip shadow-[0_-24px_60px_rgba(25,22,25,0.28)]"
    >
      {/* Ambient architectural gallery ceiling light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
        style={{
          background:
            'radial-gradient(ellipse 70% 55% at 50% 0%, rgba(235, 218, 196, 0.11) 0%, rgba(235, 218, 196, 0.03) 50%, transparent 78%)',
        }}
      />

      {viewMode === 'gallery' ? (
        <div
          onClick={() => focusedIdx !== null && setFocusedIdx(null)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="relative min-h-[100svh] sm:min-h-[108dvh] w-full flex flex-col justify-between pt-20 sm:pt-24 pb-24 sm:pb-28 select-none cursor-grab active:cursor-grabbing"
        >
          {/* Left Side Circular Walk Arrows (exact Lantern signature) */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="hidden sm:flex flex-col gap-2.5 absolute left-6 lg:left-10 top-1/2 -translate-y-1/2 z-30"
          >
            <button
              type="button"
              onClick={() => stepHall(-1)}
              aria-label="Шаг влево по галерее"
              className="w-11 h-11 rounded-full border border-[#F6F2EC]/22 bg-[#191619]/65 backdrop-blur-md text-[#F6F2EC]/85 hover:bg-[#F6F2EC] hover:text-[#191619] flex items-center justify-center transition-all duration-200 active:scale-95 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              onClick={() => stepHall(1)}
              aria-label="Шаг вправо по галерее"
              className="w-11 h-11 rounded-full border border-[#F6F2EC]/22 bg-[#191619]/65 backdrop-blur-md text-[#F6F2EC]/85 hover:bg-[#F6F2EC] hover:text-[#191619] flex items-center justify-center transition-all duration-200 active:scale-95 cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
            </button>
          </div>

          {/* 3D Curved Exhibition Hall Stage */}
          <div
            className="relative flex-1 w-full flex items-center justify-center overflow-hidden min-h-[430px] sm:min-h-[540px]"
            style={{ perspective: isMobile ? '950px' : '1380px' }}
          >
            <div
              className="relative w-full h-full flex items-center justify-center"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {BOUQUETS.map((bouquet, idx) => {
                const rel = getRelativeOffset(idx, displayPos);
                const abs = Math.abs(rel);
                const isFocused = focusedIdx === idx;
                const inFocusMode = focusedIdx !== null;

                // Hide far-rear pieces smoothly
                if (abs > 3.6) return null;

                let tx = 0;
                let tz = 0;
                let rotY = 0;
                let scale = 1;
                let opacity = 1;

                if (inFocusMode) {
                  // Focus Mode: gallery smoothly flattens so selected piece stands dead-center with flank neighbors
                  const spacing = isMobile ? 290 : 410;
                  tx = rel * spacing;
                  tz = isFocused ? 70 : -110 - abs * 35;
                  rotY = isFocused ? 0 : rel * -8;
                  scale = isFocused ? (isMobile ? 1.04 : 1.1) : 0.84;
                  opacity = isFocused ? 1 : abs <= 1.4 ? 0.56 : 0.14;
                } else {
                  // Curved Concave Hall Mode (standing inside the circular museum corridor!)
                  const angleStep = isMobile ? 0.56 : 0.44;
                  const theta = rel * angleStep;
                  const radius = isMobile ? 460 : 880;
                  tx = Math.sin(theta) * radius;
                  // Concave wrap: pieces at sides curve forward toward viewer while center recedes gracefully
                  tz = (1 - Math.cos(theta)) * (isMobile ? 210 : 420) - (isMobile ? 140 : 210);
                  rotY = (-theta * 180) / Math.PI;
                  scale = isMobile ? 0.86 + Math.min(abs, 2) * 0.05 : 0.9 + Math.min(abs, 2.2) * 0.06;
                  opacity = Math.max(0.18, 1 - abs * 0.17);
                }

                const zIndex = isFocused ? 40 : Math.round(30 - abs * 5);

                return (
                  <div
                    key={bouquet.id}
                    style={{
                      transform: `translate3d(${tx}px, 0px, ${tz}px) rotateY(${rotY}deg) scale(${scale})`,
                      opacity,
                      zIndex,
                      transition: inFocusMode
                        ? 'transform 680ms cubic-bezier(0.22,1,0.36,1), opacity 500ms ease'
                        : 'opacity 300ms ease',
                    }}
                    className="absolute flex flex-col items-center will-change-transform"
                  >
                    {/* Warm overhead museum spotlight cone */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[300px] sm:w-[340px] h-[240px] gallery-spotlight transition-opacity duration-500 ${
                        isFocused ? 'opacity-100' : 'opacity-65'
                      }`}
                    />

                    {/* Framed Floral Piece */}
                    <button
                      type="button"
                      onClick={(e) => handleCardClick(idx, bouquet, e)}
                      aria-label={
                        isFocused
                          ? `Открыть карточку букета «${bouquet.name}»`
                          : `Приблизить букет «${bouquet.name}»`
                      }
                      className="group relative w-[210px] sm:w-[250px] lg:w-[274px] aspect-[3/4] p-[5px] sm:p-[6px] rounded-[4px] bg-gradient-to-b from-[#D7B98A] via-[#B89566] to-[#8C6D46] shadow-[0_28px_60px_rgba(0,0,0,0.65)] cursor-pointer focus:outline-none"
                    >
                      <div className="relative w-full h-full overflow-hidden bg-[#1D191D]">
                        <img
                          src={bouquet.editorialImage}
                          alt={bouquet.name}
                          draggable={false}
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />

                        {/* Subtle gallery glass sheen */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/15 via-transparent to-white/10"
                        />

                        {/* Lantern-style floating pill prompt when focused */}
                        {isFocused && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/22 transition-colors duration-300">
                            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F6F2EC] text-[#191619] text-[10px] sm:text-[11px] font-mono-meta uppercase tracking-[0.16em] shadow-[0_12px_32px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-105">
                              <span>Открыть букет</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        )}
                      </div>
                    </button>

                    {/* Museum Plaque Label below frame */}
                    <div className="mt-4 text-center max-w-[230px]">
                      <p className="font-serif-editorial text-[19px] sm:text-[21px] leading-tight text-[#F6F2EC]">
                        {bouquet.name}
                      </p>
                      <p className="font-serif-editorial italic text-[14px] text-[#EBDAC4]/72 mt-0.5 truncate">
                        {bouquet.subtitle}
                      </p>
                      <p className="font-mono-meta text-[10px] uppercase tracking-[0.18em] text-[#F6F2EC]/45 mt-1">
                        № {bouquet.index} · {formatKZT(bouquet.price)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile Quick Arrows */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex sm:hidden items-center justify-center gap-3 mb-4 z-30"
          >
            <button
              type="button"
              onClick={() => stepHall(-1)}
              aria-label="Предыдущая работа"
              className="w-11 h-11 rounded-full border border-[#F6F2EC]/25 bg-white/5 text-[#F6F2EC] flex items-center justify-center active:scale-95"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="font-mono-meta text-[11px] uppercase tracking-[0.18em] text-[#F6F2EC]/55 px-2">
              {focusedBouquet ? focusedBouquet.name : 'Свайпайте зал'}
            </span>
            <button
              type="button"
              onClick={() => stepHall(1)}
              aria-label="Следующая работа"
              className="w-11 h-11 rounded-full border border-[#F6F2EC]/25 bg-white/5 text-[#F6F2EC] flex items-center justify-center active:scale-95"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Bottom Lantern-Exact Exhibition Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-30 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 flex flex-col md:flex-row md:items-end justify-between gap-5"
          >
            <div>
              <p className="font-mono-meta text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#EBDAC4]/65 mb-2">
                {focusedBouquet
                  ? `В фокусе · № ${focusedBouquet.index}`
                  : 'Вы проходите мимо · 08 авторских работ'}
              </p>
              <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
                <h2
                  className="font-sans-editorial font-extrabold uppercase tracking-[-0.04em] leading-[0.88] text-[#F6F2EC]"
                  style={{ fontSize: 'clamp(2.3rem, 6.2vw, 5.4rem)' }}
                >
                  ЗАЛ СЕЗОНА
                </h2>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className="font-mono-meta text-[11px] uppercase tracking-[0.2em] text-[#EBDAC4]/85 hover:text-[#F6F2EC] border-b border-[#EBDAC4]/45 pb-1 transition-colors cursor-pointer"
                >
                  Вся коллекция →
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end justify-between gap-3">
              <p className="font-mono-meta text-[10px] uppercase tracking-[0.16em] text-[#F6F2EC]/52 md:text-right leading-relaxed max-w-[300px]">
                {focusedIdx !== null
                  ? 'Кликните на букет, чтобы открыть · ESC или клик мимо — назад в зал'
                  : 'Тяните или жмите стрелки для прогулки · Кликните по букету, чтобы подойти ближе'}
              </p>

              {/* GALLERY | LIST Segmented Pill (exact Lantern signature) */}
              <div className="inline-flex items-center p-1 rounded-full bg-white/10 border border-white/14 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setViewMode('gallery')}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F6F2EC] text-[#191619] text-[11px] font-mono-meta uppercase tracking-[0.16em] font-medium cursor-pointer"
                >
                  <Orbit className="w-3.5 h-3.5" />
                  <span>Галерея</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFocusedIdx(null);
                    setViewMode('list');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[#F6F2EC]/70 hover:text-[#F6F2EC] text-[11px] font-mono-meta uppercase tracking-[0.16em] transition-colors cursor-pointer"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Список</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* LIST MODE — Curated Museum Archive Grid */
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20 sm:py-28">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div>
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.24em] text-[#EBDAC4]/65 mb-2">
                Архив сезона · 08 композиций
              </p>
              <h2
                className="font-sans-editorial font-extrabold uppercase tracking-[-0.04em] leading-[0.92] text-[#F6F2EC]"
                style={{ fontSize: 'clamp(2.2rem, 5vw, 4.2rem)' }}
              >
                ЗАЛ СЕЗОНА
              </h2>
            </div>

            <div className="inline-flex items-center p-1 rounded-full bg-white/10 border border-white/14 self-start">
              <button
                type="button"
                onClick={() => setViewMode('gallery')}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[#F6F2EC]/70 hover:text-[#F6F2EC] text-[11px] font-mono-meta uppercase tracking-[0.16em] transition-colors cursor-pointer"
              >
                <Orbit className="w-3.5 h-3.5" />
                <span>Галерея</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F6F2EC] text-[#191619] text-[11px] font-mono-meta uppercase tracking-[0.16em] font-medium cursor-pointer"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Список</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-7">
            {BOUQUETS.map((bouquet) => (
              <button
                key={bouquet.id}
                type="button"
                onClick={(e) =>
                  onOpenBouquet(bouquet, e.currentTarget.getBoundingClientRect())
                }
                className="group text-left cursor-pointer focus:outline-none"
              >
                <div className="relative aspect-[3/4] p-[4px] rounded-[4px] bg-gradient-to-b from-[#D7B98A]/85 via-[#B89566]/70 to-[#8C6D46]/65 overflow-hidden shadow-[0_18px_38px_rgba(0,0,0,0.45)] transition-transform duration-500 group-hover:-translate-y-1">
                  <div className="w-full h-full overflow-hidden bg-[#1D191D]">
                    <img
                      src={bouquet.editorialImage}
                      alt={bouquet.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                </div>
                <div className="mt-3.5 flex items-baseline justify-between gap-2">
                  <div>
                    <p className="font-serif-editorial text-[20px] leading-tight text-[#F6F2EC] group-hover:text-[#EBDAC4] transition-colors">
                      {bouquet.name}
                    </p>
                    <p className="text-[12px] text-[#F6F2EC]/55 mt-0.5 line-clamp-1">
                      {bouquet.subtitle}
                    </p>
                  </div>
                  <span className="font-mono-meta text-[12px] text-[#EBDAC4] shrink-0">
                    {formatKZT(bouquet.price)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
