import { useEffect, useState } from 'react';

export function IntroCurtain() {
  const [stage, setStage] = useState<'visible' | 'exiting' | 'done'>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return 'done';
    }
    return 'visible';
  });

  useEffect(() => {
    if (stage === 'done') return;
    const t1 = window.setTimeout(() => setStage('exiting'), 920);
    const t2 = window.setTimeout(() => setStage('done'), 1620);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [stage]);

  if (stage === 'done') return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[80] flex items-center justify-center bg-[#F6F2EC] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        stage === 'exiting'
          ? 'opacity-0 -translate-y-4 pointer-events-none'
          : 'opacity-100 translate-y-0'
      }`}
    >
      <button
        type="button"
        onClick={() => setStage('done')}
        className="absolute top-5 right-5 px-4 py-1.5 rounded-full bg-[#231E1C]/8 text-[#231E1C]/70 text-[11px] font-mono-meta uppercase tracking-[0.16em] hover:bg-[#231E1C]/14 transition-colors cursor-pointer"
      >
        Пропустить
      </button>

      <div className="flex flex-col items-center gap-4 text-[#231E1C]">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-full bg-[#231E1C] text-[#F6F2EC] flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
              <path d="M12 2C13.4 7.4 16.6 10.6 22 12C16.6 13.4 13.4 16.6 12 22C10.6 16.6 7.4 13.4 2 12C7.4 10.6 10.6 7.4 12 2Z" />
            </svg>
          </span>
          <span className="font-serif-editorial text-[42px] sm:text-[52px] tracking-[0.16em] font-normal leading-none">
            NÉROLI
          </span>
        </div>
        <p className="font-mono-meta text-[11px] uppercase tracking-[0.26em] text-[#6E6560]">
          Цветочная мастерская · Весна / Лето
        </p>
      </div>
    </div>
  );
}
