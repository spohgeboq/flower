import { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  ArrowRight,
  ArrowLeft,
  Pause,
  Play,
  ArrowUpRight,
  ChevronDown,
  Sunrise,
  Wind,
  Sparkles,
  Clock,
} from 'lucide-react';
import {
  BouquetItem,
  HERO_BOUQUETS,
  STORY_BEATS,
  formatKZT,
} from '../data/catalog';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface HeroStoryFlowProps {
  activeIndex: number;
  onChangeIndex: (idx: number) => void;
  onOpenBouquet: (bouquet: BouquetItem, rect?: DOMRect) => void;
}

const BOTANICAL_DEPTH_LAYERS = [
  {
    src: '/images/stem-peony-cutout.webp',
    x: '-4%',
    y: '62%',
    size: 220,
    rot: 22,
    dur: '6.2s',
    delay: '-1.2s',
    blur: 6,
    opacity: 0.52,
    depth: 26,
  },
  {
    src: '/images/stem-sweetpea-cutout.webp',
    x: '84%',
    y: '4%',
    size: 210,
    rot: -28,
    dur: '5.8s',
    delay: '-2.6s',
    blur: 6,
    opacity: 0.48,
    depth: -24,
  },
  {
    src: '/images/stem-ranunculus-cutout.webp',
    x: '6%',
    y: '10%',
    size: 125,
    rot: -18,
    dur: '4.9s',
    delay: '-0.8s',
    blur: 2,
    opacity: 0.4,
    depth: 16,
  },
  {
    src: '/images/stem-eucalyptus-cutout.webp',
    x: '86%',
    y: '60%',
    size: 150,
    rot: 30,
    dur: '5.4s',
    delay: '-1.9s',
    blur: 3,
    opacity: 0.42,
    depth: -18,
  },
];

const ICONS = {
  sunrise: Sunrise,
  wind: Wind,
  ribbon: Sparkles,
  clock: Clock,
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const mod = (n: number, m: number) => ((n % m) + m) % m;

export function HeroStoryFlow({
  activeIndex,
  onChangeIndex,
  onOpenBouquet,
}: HeroStoryFlowProps) {
  const flowRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const storyRef = useRef<HTMLElement | null>(null);

  // Refs driven smoothly by GSAP Timeline + ScrollTrigger
  const sharedBouquetRef = useRef<HTMLDivElement | null>(null);
  const sharedShadowRef = useRef<HTMLDivElement | null>(null);
  const sideFanRef = useRef<HTMLDivElement | null>(null);
  const depthSprigsRef = useRef<HTMLDivElement | null>(null);

  // Unbounded continuous track index so bouquets ALWAYS glide smoothly along the 3D arc
  // without EVER teleporting or flying backward across the center!
  const [trackIndex, setTrackIndex] = useState(activeIndex);
  const [autoplay, setAutoplay] = useState(true);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(false);
  const [beatIndex, setBeatIndex] = useState(0);
  const [scrollEngaged, setScrollEngaged] = useState(false);

  const lastInteractRef = useRef(0);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const count = HERO_BOUQUETS.length;
  const currentModulo = mod(trackIndex, count);
  const active = HERO_BOUQUETS[currentModulo] ?? HERO_BOUQUETS[0];
  const currentBeat = STORY_BEATS[beatIndex] ?? STORY_BEATS[0];

  // Keep parent activeIndex synced cleanly
  useEffect(() => {
    if (activeIndex !== currentModulo) {
      onChangeIndex(currentModulo);
    }
  }, [currentModulo, activeIndex, onChangeIndex]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const step = useCallback((dir: 1 | -1) => {
    lastInteractRef.current = Date.now();
    setTrackIndex((t) => t + dir);
  }, []);

  const jumpByOffset = useCallback((offset: number) => {
    if (offset === 0) return;
    lastInteractRef.current = Date.now();
    setTrackIndex((t) => t + offset);
  }, []);

  const jumpToDot = useCallback(
    (targetIdx: number) => {
      lastInteractRef.current = Date.now();
      setTrackIndex((t) => {
        const cur = mod(t, count);
        let diff = targetIdx - cur;
        if (diff > Math.floor(count / 2)) diff -= count;
        if (diff < -Math.floor(count / 2)) diff += count;
        return t + diff;
      });
    },
    [count]
  );

  // Autoplay gently cycles every 5.2s when resting at top of Hero
  useEffect(() => {
    if (!autoplay || scrollEngaged) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      if (Date.now() - lastInteractRef.current < 6000) return;
      setTrackIndex((t) => t + 1);
    }, 5200);
    return () => window.clearInterval(id);
  }, [autoplay, scrollEngaged]);

  // Keyboard arrows while resting in Hero
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (scrollEngaged) return;
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [scrollEngaged, step]);

  // CORE STRIDE CONTINUOUS SCROLL-DROP CHOREOGRAPHY
  // Real GSAP Timeline attached to ScrollTrigger({ scrub: 0.9 }) for buttery physical inertia.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (!flowRef.current || !sharedBouquetRef.current) return;

        const mobile = window.innerWidth < 768;
        const heroRestY = mobile ? -42 : -46;
        const storyCenterY = mobile ? -18 : 6;

        // Exact subpixel match with the Hero carousel's center (offset === 0) slot!
        gsap.set(sharedBouquetRef.current, {
          x: 0,
          y: heroRestY,
          scale: mobile ? 0.96 : 1.0,
          rotateZ: 0,
          force3D: true,
        });
        if (sharedShadowRef.current) {
          gsap.set(sharedShadowRef.current, {
            scaleX: 0.88,
            opacity: 0.82,
            force3D: true,
          });
        }

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: flowRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.9,
            onUpdate: (self) => {
              const p = self.progress;
              // Seamless 1:1 subpixel handoff right at first movement of scroll!
              const engaged = p > 0.002;
              setScrollEngaged((prev) => (prev === engaged ? prev : engaged));

              const tStory = clamp01((p - 0.24) / 0.68);
              const nextBeat = Math.min(3, Math.floor(tStory * 4));
              setBeatIndex((prev) => (prev === nextBeat ? prev : nextBeat));
            },
          },
        });

        // 1) Hero fan side bouquets glide upward cleanly while center bouquet drops
        if (sideFanRef.current) {
          tl.to(
            sideFanRef.current,
            {
              y: mobile ? -110 : -175,
              scale: 0.88,
              opacity: 0,
              duration: 1.5,
              ease: 'power2.inOut',
              force3D: true,
            },
            0
          );
        }

        if (depthSprigsRef.current) {
          tl.to(
            depthSprigsRef.current,
            {
              y: -90,
              opacity: 0.25,
              duration: 2.0,
              ease: 'power1.inOut',
              force3D: true,
            },
            0
          );
        }

        // 2) Organic continuous bouquet journey across Hero -> 01 -> 02 -> 03 -> 04
        tl.to(
          sharedBouquetRef.current,
          {
            y: storyCenterY,
            scale: mobile ? 1.1 : 1.17,
            rotateZ: mobile ? 4.5 : 5.5,
            duration: 2.4,
            ease: 'power2.inOut',
            force3D: true,
          },
          0
        )
          .to(
            sharedBouquetRef.current,
            {
              y: storyCenterY - (mobile ? 6 : 10),
              scale: mobile ? 1.15 : 1.23,
              rotateZ: mobile ? -2.2 : -3.0,
              duration: 2.5,
              ease: 'sine.inOut',
              force3D: true,
            },
            2.4
          )
          .to(
            sharedBouquetRef.current,
            {
              y: storyCenterY + (mobile ? 4 : 6),
              scale: mobile ? 1.18 : 1.26,
              rotateZ: mobile ? 2.0 : 2.5,
              duration: 2.4,
              ease: 'sine.inOut',
              force3D: true,
            },
            4.9
          )
          .to(
            sharedBouquetRef.current,
            {
              y: storyCenterY,
              scale: mobile ? 1.1 : 1.18,
              rotateZ: 0,
              duration: 1.9,
              ease: 'power2.out',
              force3D: true,
            },
            7.3
          )
          // Hold calm & locked on Beat 04 so it scrolls up naturally with the section
          .to(sharedBouquetRef.current, { duration: 0.8 }, 9.2);

        if (sharedShadowRef.current) {
          tl.to(
            sharedShadowRef.current,
            { scaleX: 1.06, opacity: 0.68, duration: 2.4, ease: 'power2.inOut' },
            0
          ).to(
            sharedShadowRef.current,
            { scaleX: 1.0, opacity: 0.72, duration: 6.8, ease: 'sine.inOut' },
            2.4
          );
        }
      });

      return () => mm.revert();
    },
    { scope: flowRef }
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || scrollEngaged) return;
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    setPointer({ x: nx, y: ny });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      step(dx < 0 ? 1 : -1);
    }
  };

  const jumpToBeat = (idx: number) => {
    setBeatIndex(idx);
    if (!flowRef.current) return;
    const topAbs = window.scrollY + flowRef.current.getBoundingClientRect().top;
    const scrollable = Math.max(0, flowRef.current.offsetHeight - window.innerHeight);
    const frac = 0.28 + (idx / 3) * 0.54;
    window.scrollTo({ top: topAbs + frac * scrollable, behavior: 'smooth' });
  };

  // 7-slot infinite sliding window: k = trackIndex - 3 .. trackIndex + 3
  // Slots at -3 and +3 sit invisibly off-stage so entering/leaving bouquets glide smoothly in/out!
  const slidingSlots = [-3, -2, -1, 0, 1, 2, 3].map((offset) => {
    const slotKey = trackIndex + offset;
    const bouquet = HERO_BOUQUETS[mod(slotKey, count)];
    return { slotKey, offset, bouquet };
  });

  const heroRestY = isMobile ? -42 : -46;

  return (
    <div
      ref={flowRef}
      onPointerMove={handlePointerMove}
      style={{ backgroundColor: active.pastelBg }}
      className="relative w-full overflow-x-clip transition-colors duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
    >
      {/* =====================================================================
          SHARED STICKY DROP BOUQUET (Seamless subpixel handoff when scrolling!)
          Hidden (opacity-0) while resting at scroll=0 so the infinite 7-slot 3D
          carousel smoothly glides bouquets into center with zero teleporting;
          takes over instantaneously at the exact same pixel once scroll starts!
          ===================================================================== */}
      <div
        className={`pointer-events-none absolute inset-0 z-30 ${
          scrollEngaged ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="sticky top-0 h-[100dvh] flex items-center justify-center">
          <div
            ref={sharedBouquetRef}
            className="relative w-[245px] sm:w-[325px] lg:w-[385px] aspect-[3/4] will-change-transform flex items-center justify-center"
          >
            <div
              ref={sharedShadowRef}
              aria-hidden="true"
              className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-[56%] h-7 rounded-full blur-md"
              style={{
                background:
                  'radial-gradient(closest-side, rgba(35,30,28,0.24), transparent)',
              }}
            />

            <img
              src={active.cutoutImage}
              alt={active.name}
              draggable={false}
              className="w-full h-full object-contain drop-shadow-[0_28px_42px_rgba(35,30,28,0.18)]"
            />
          </div>
        </div>
      </div>

      {/* =====================================================================
          SECTION 1: HERO PASTEL 3D INFINITE ARC CAROUSEL
          ===================================================================== */}
      <section
        id="hero"
        ref={heroRef}
        aria-label="Коллекция авторских букетов NÉROLI"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className="relative min-h-[100svh] h-[100dvh] w-full select-none flex flex-col justify-between pt-20 sm:pt-24 pb-6 sm:pb-9"
      >
        {/* Soft center studio light halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 56% 52% at 50% 44%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.1) 46%, transparent 74%)',
          }}
        />

        {/* Giant atmospheric watermark behind bouquets */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[41%] -translate-y-1/2 flex items-center justify-center overflow-hidden"
        >
          <span
            className="font-serif-editorial italic font-light text-white/30 whitespace-nowrap leading-none tracking-[-0.04em] transition-transform duration-700 ease-out"
            style={{
              fontSize: 'clamp(7rem, 23vw, 22rem)',
              transform: `translate3d(${pointer.x * -18}px, ${pointer.y * -8}px, 0)`,
            }}
          >
            NÉROLI
          </span>
        </div>

        {/* Real botanical soft-focus depth sprigs */}
        <div
          ref={depthSprigsRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden will-change-transform"
        >
          {BOTANICAL_DEPTH_LAYERS.map((p, i) => (
            <div
              key={i}
              className="hidden sm:block absolute transition-transform duration-700 ease-out"
              style={{
                left: p.x,
                top: p.y,
                width: p.size,
                height: p.size * 1.25,
                opacity: p.opacity,
                filter: `blur(${p.blur}px)`,
                transform: `translate3d(${pointer.x * p.depth}px, ${pointer.y * p.depth * 0.45}px, 0)`,
              }}
            >
              <img
                src={p.src}
                alt=""
                draggable={false}
                className="w-full h-full object-contain petal-drift"
                style={
                  {
                    '--rot': `${p.rot}deg`,
                    '--dur': p.dur,
                    '--delay': p.delay,
                  } as React.CSSProperties
                }
              />
            </div>
          ))}
        </div>

        {/* Top Eyebrow */}
        <div className="relative z-20 flex items-center justify-center px-4">
          <div
            key={active.id}
            className="animate-exhale inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/38 backdrop-blur-md text-[11px] font-mono-meta uppercase tracking-[0.2em] text-[#231E1C]/80"
          >
            <span
              className="w-1.5 h-1.5 rounded-full transition-colors duration-700"
              style={{ backgroundColor: active.accent }}
            />
            <span>{active.seasonNote}</span>
          </div>
        </div>

        {/* Infinite 7-Slot 3D Arc Stage — positioned inset-0 so center (offset=0) matches sticky stage pixel-for-pixel! */}
        <div
          ref={sideFanRef}
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center will-change-transform"
          style={{ perspective: '1350px' }}
        >
          {slidingSlots.map(({ slotKey, offset, bouquet }) => {
            const abs = Math.abs(offset);
            const isCenter = offset === 0;
            const isOffstage = abs >= 3;

            // Exact arc geometry: center sits at (0, heroRestY, scale 1.0/0.96) matching sticky bouquet 1:1!
            const xVW = isMobile
              ? offset * 48
              : abs === 0
                ? 0
                : abs === 1
                  ? offset * 24.5
                  : abs === 2
                    ? offset * 21.8
                    : offset * 20;
            const yPX =
              abs === 0
                ? heroRestY
                : abs === 1
                  ? heroRestY + (isMobile ? 28 : 34)
                  : abs === 2
                    ? heroRestY + (isMobile ? 74 : 88)
                    : heroRestY + 130;
            const zPX = abs === 0 ? 0 : abs === 1 ? -90 : abs === 2 ? -210 : -320;
            const rotY = offset * (isMobile ? -10 : -13);
            const rotZ = offset * (isMobile ? 5 : 6.2);
            const scale = isCenter
              ? isMobile
                ? 0.96
                : 1.0
              : abs === 1
                ? 0.74
                : abs === 2
                  ? 0.54
                  : 0.38;

            // Hide center item instantaneously when sticky bouquet takes over during scroll
            let opacity = isOffstage
              ? 0
              : isMobile && abs > 1
                ? 0
                : isCenter
                  ? scrollEngaged
                    ? 0
                    : 1
                  : abs === 1
                    ? 0.92
                    : 0.68;

            const blur = abs === 0 ? 0 : abs === 1 ? 0.6 : abs === 2 ? 2.2 : 5;
            const zIndex = 30 - abs * 7;

            const px = scrollEngaged ? 0 : isCenter ? pointer.x * 10 : pointer.x * 5;
            const py = scrollEngaged ? 0 : isCenter ? pointer.y * 6 : pointer.y * 3;

            const interactive = !isOffstage && (!isMobile || abs <= 1) && !scrollEngaged;

            return (
              <button
                key={slotKey}
                type="button"
                aria-hidden={isOffstage || (isMobile && abs > 1)}
                tabIndex={interactive ? 0 : -1}
                aria-label={
                  isCenter
                    ? `Открыть букет «${bouquet.name}»`
                    : `Выбрать букет «${bouquet.name}»`
                }
                onClick={(e) => {
                  if (!interactive) return;
                  if (isCenter) {
                    onOpenBouquet(bouquet, e.currentTarget.getBoundingClientRect());
                  } else {
                    jumpByOffset(offset);
                  }
                }}
                style={{
                  transform: `translate3d(calc(${xVW}vw + ${px}px), calc(${yPX}px + ${py}px), ${zPX}px) rotateY(${rotY}deg) rotateZ(${rotZ}deg) scale(${scale})`,
                  opacity,
                  zIndex,
                  filter: blur ? `blur(${blur}px)` : 'none',
                  pointerEvents: interactive ? 'auto' : 'none',
                  transition: scrollEngaged
                    ? 'opacity 0ms linear'
                    : 'transform 900ms cubic-bezier(0.22, 1, 0.36, 1), opacity 750ms cubic-bezier(0.22, 1, 0.36, 1), filter 800ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="group absolute w-[245px] sm:w-[325px] lg:w-[385px] aspect-[3/4] flex items-center justify-center cursor-pointer focus:outline-none will-change-transform"
              >
                <span
                  aria-hidden="true"
                  className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-[56%] h-7 rounded-full blur-md transition-opacity duration-700"
                  style={{
                    background:
                      'radial-gradient(closest-side, rgba(35,30,28,0.24), transparent)',
                    opacity: isCenter ? 0.82 : 0.42,
                  }}
                />
                <img
                  src={bouquet.cutoutImage}
                  alt={bouquet.name}
                  draggable={false}
                  className={`relative w-full h-full object-contain transition-transform duration-500 ${
                    isCenter
                      ? 'drop-shadow-[0_28px_42px_rgba(35,30,28,0.18)] group-hover:scale-[1.03]'
                      : 'drop-shadow-[0_14px_24px_rgba(35,30,28,0.12)] group-hover:scale-[1.05]'
                  }`}
                />

                {isCenter && !scrollEngaged && (
                  <span className="hidden md:inline-flex items-center gap-1.5 absolute bottom-8 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[#231E1C]/90 text-[#F6F2EC] text-[11px] font-mono-meta uppercase tracking-[0.16em] opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 shadow-lg whitespace-nowrap">
                    <span>Открыть букет</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Flex spacer keeping eyebrow at top & dock at bottom */}
        <div className="flex-1" />

        {/* Bottom STRIDE Control Dock */}
        <div className="relative z-20 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-center justify-center gap-3 mb-2 sm:mb-3">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Предыдущий букет"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/55 hover:bg-white/90 text-[#231E1C] backdrop-blur-md flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 shadow-sm cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.85} />
            </button>

            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Следующий букет"
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white text-[#231E1C] hover:scale-108 active:scale-95 flex items-center justify-center transition-all duration-300 shadow-[0_8px_24px_rgba(35,30,28,0.12)] cursor-pointer"
            >
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={2} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-end gap-3 md:gap-6">
            {/* Left: Price, subtitle & CTA */}
            <div className="order-2 md:order-1 flex flex-row md:flex-col items-center md:items-start justify-between gap-2">
              <div key={active.id} className="animate-exhale text-left">
                <p className="text-[13px] sm:text-[14px] text-[#231E1C]/75 font-normal">
                  {active.subtitle}
                </p>
                <p className="font-mono-meta text-[15px] sm:text-[16px] font-medium text-[#231E1C] mt-0.5">
                  {formatKZT(active.price)}{' '}
                  <span className="text-[11px] text-[#231E1C]/55 font-normal">
                    · {active.stemsCount} стеблей
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onOpenBouquet(
                    active,
                    sharedBouquetRef.current?.getBoundingClientRect()
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#231E1C] text-[#F6F2EC] text-[12px] sm:text-[13px] font-medium hover:bg-[#3A322F] transition-all active:scale-95 cursor-pointer shrink-0"
              >
                <span>Выбрать букет</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Center: Monumental Title with Smooth Editorial Blur-Rise */}
            <div className="order-1 md:order-2 text-center">
              <h1
                key={active.id}
                className="animate-exhale font-sans-editorial font-extrabold uppercase tracking-[-0.04em] leading-[0.94] text-[#231E1C]"
                style={{ fontSize: 'clamp(1.85rem, 4.9vw, 4.35rem)' }}
              >
                {active.name}
              </h1>
              <div className="flex items-center justify-center gap-1.5 mt-2.5">
                {HERO_BOUQUETS.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => jumpToDot(i)}
                    aria-label={`Букет ${item.name}`}
                    className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                      i === currentModulo
                        ? 'w-7 bg-[#231E1C]'
                        : 'w-1.5 bg-[#231E1C]/25 hover:bg-[#231E1C]/50'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Right: Outline Index + Autoplay */}
            <div className="order-3 hidden md:flex flex-col items-end justify-end">
              <button
                type="button"
                onClick={() => setAutoplay((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/35 hover:bg-white/60 backdrop-blur-md text-[10px] font-mono-meta uppercase tracking-[0.18em] text-[#231E1C]/75 transition-colors mb-1 cursor-pointer"
              >
                {autoplay ? (
                  <Pause className="w-3 h-3" />
                ) : (
                  <Play className="w-3 h-3" />
                )}
                <span>{autoplay ? 'Автопоказ' : 'Пауза'}</span>
              </button>
              <div className="flex items-end gap-3">
                <span
                  key={active.index}
                  className="animate-exhale outline-numeral font-sans-editorial font-bold leading-[0.8] tracking-[-0.05em]"
                  style={{ fontSize: 'clamp(4.2rem, 7.5vw, 6.8rem)' }}
                >
                  {active.index}
                </span>
                <a
                  href="#story"
                  aria-label="Листать ниже"
                  className="w-9 h-9 rounded-full border border-[#231E1C]/20 flex items-center justify-center text-[#231E1C]/65 hover:bg-white/40 transition-colors mb-1"
                >
                  <ChevronDown className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: PINNED STORY STAGE (01 -> 04 Behind the Dropped Bouquet!)
          ===================================================================== */}
      <section
        id="story"
        ref={storyRef}
        aria-label="Анатомия букета NÉROLI"
        className="relative h-[250vh] md:h-[320vh] w-full"
      >
        <div className="sticky top-0 h-[100dvh] w-full flex flex-col justify-between md:justify-center overflow-x-clip pt-20 pb-8 md:py-0">
          {/* Giant Hollow Outline Numeral BEHIND the shared center bouquet */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center z-10"
          >
            <span
              key={currentBeat.num}
              className="animate-exhale outline-numeral font-sans-editorial font-bold leading-none tracking-[-0.06em]"
              style={{ fontSize: 'clamp(11rem, 27vw, 25rem)' }}
            >
              {currentBeat.num}
            </span>
          </div>

          {/* DESKTOP 3-COLUMN STAGE */}
          <div className="hidden md:grid relative z-20 max-w-[1440px] w-full mx-auto px-6 lg:px-10 grid-cols-[1fr_minmax(320px,460px)_1fr] items-center gap-6">
            <div key={currentBeat.num} className="animate-exhale pr-4">
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.22em] text-[#231E1C]/62 mb-4">
                {currentBeat.num} / 04 · {currentBeat.short}
              </p>
              <h2
                className="font-sans-editorial font-extrabold uppercase tracking-[-0.035em] leading-[1.04] text-[#231E1C]"
                style={{ fontSize: 'clamp(2.15rem, 3.8vw, 3.7rem)' }}
              >
                {currentBeat.title}
              </h2>
              <p className="mt-5 font-serif-editorial italic text-[22px] text-[#231E1C]/72 leading-snug max-w-[340px]">
                Букет «{active.name}» — {active.heightCm} см живого воздуха
              </p>
            </div>

            <div aria-hidden="true" className="h-[420px]" />

            <div className="flex flex-col items-end text-right pl-4">
              <div className="flex flex-col items-center gap-2.5 p-2 rounded-full bg-white/38 backdrop-blur-md border border-white/48 shadow-sm mb-7">
                {STORY_BEATS.map((beat, idx) => {
                  const Icon = ICONS[beat.icon];
                  const isActive = idx === beatIndex;
                  return (
                    <button
                      key={beat.num}
                      type="button"
                      onClick={() => jumpToBeat(idx)}
                      aria-label={beat.title}
                      className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer ${
                        isActive
                          ? 'bg-[#F6F2EC] text-[#231E1C] scale-105 shadow-md'
                          : 'text-[#231E1C]/55 hover:text-[#231E1C] hover:bg-white/40'
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.85} />
                    </button>
                  );
                })}
              </div>

              <p
                key={currentBeat.body}
                className="animate-exhale text-[15px] lg:text-[16px] leading-[1.6] text-[#231E1C]/82 max-w-[320px] font-normal"
              >
                {currentBeat.body}
              </p>
              <span className="mt-4 font-mono-meta text-[11px] uppercase tracking-[0.2em] text-[#231E1C]/50">
                Свежесть 7–10 дней · Аквабокс
              </span>
            </div>
          </div>

          {/* MOBILE PINNED DROP-THROUGH STORY */}
          <div className="md:hidden relative z-20 flex-1 flex flex-col justify-between px-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-meta text-[10px] uppercase tracking-[0.2em] text-[#231E1C]/65">
                {currentBeat.num} / 04 · {currentBeat.short}
              </span>
              <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/40 backdrop-blur-md border border-white/50">
                {STORY_BEATS.map((beat, idx) => {
                  const Icon = ICONS[beat.icon];
                  const isActive = idx === beatIndex;
                  return (
                    <button
                      key={beat.num}
                      type="button"
                      onClick={() => jumpToBeat(idx)}
                      aria-label={beat.title}
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                        isActive
                          ? 'bg-[#231E1C] text-[#F6F2EC]'
                          : 'text-[#231E1C]/55'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              key={currentBeat.num}
              className="animate-exhale rounded-[24px] bg-white/56 backdrop-blur-xl border border-white/65 p-5 shadow-[0_14px_36px_rgba(35,30,28,0.08)]"
            >
              <h2 className="font-sans-editorial font-extrabold uppercase tracking-[-0.03em] leading-[1.02] text-[22px] text-[#231E1C]">
                {currentBeat.title}
              </h2>
              <p className="mt-2 text-[13.5px] leading-[1.55] text-[#231E1C]/80">
                {currentBeat.body}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
