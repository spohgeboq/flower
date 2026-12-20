import { useState, useEffect } from 'react';
import { ShoppingBag, Menu, X, ArrowUpRight } from 'lucide-react';
import { useCart } from '../hooks/useCart';

interface NavbarProps {
  activeSection: string;
  isDarkTheme: boolean;
  onOpenQuickOrder: () => void;
}

const NAV_LINKS = [
  { id: 'hero', label: 'Коллекция' },
  { id: 'story', label: 'Анатомия' },
  { id: 'gallery', label: 'Галерея' },
  { id: 'shop', label: 'Витрина' },
  { id: 'builder', label: 'Конструктор' },
];

export function Navbar({ activeSection, isDarkTheme, onOpenQuickOrder }: NavbarProps) {
  const { totalCount, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  const scrollToSection = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
          scrolled ? 'py-3 md:py-4' : 'py-4 md:py-6'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-3">
          {/* Brand Mark */}
          <button
            type="button"
            onClick={() => scrollToSection('hero')}
            className={`group flex items-center gap-2.5 px-4 py-2 rounded-full transition-all duration-300 cursor-pointer ${
              isDarkTheme
                ? 'glass-pill-dark text-[#F6F2EC]'
                : 'glass-pill text-[#231E1C]'
            }`}
            aria-label="NÉROLI — наверх"
          >
            <span className="w-6 h-6 rounded-full flex items-center justify-center bg-current/10">
              <svg
                viewBox="0 0 24 24"
                className="w-3.5 h-3.5 transition-transform duration-500 group-hover:rotate-45"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 2C13.4 7.4 16.6 10.6 22 12C16.6 13.4 13.4 16.6 12 22C10.6 16.6 7.4 13.4 2 12C7.4 10.6 10.6 7.4 12 2Z" />
              </svg>
            </span>
            <span className="font-serif-editorial text-[19px] tracking-[0.14em] font-medium leading-none">
              NÉROLI
            </span>
          </button>

          {/* Center Floating Pill Nav (Desktop) */}
          <nav
            aria-label="Основная навигация"
            className={`hidden md:flex items-center p-1.5 rounded-full transition-colors duration-500 ${
              isDarkTheme ? 'glass-pill-dark' : 'glass-pill'
            }`}
          >
            {NAV_LINKS.map((link) => {
              const active = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  className={`relative px-4 py-1.5 rounded-full text-[13px] font-medium tracking-[-0.01em] transition-all duration-300 cursor-pointer ${
                    active
                      ? isDarkTheme
                        ? 'bg-[#F6F2EC] text-[#191619] shadow-sm'
                        : 'bg-[#231E1C] text-[#F6F2EC] shadow-sm'
                      : isDarkTheme
                        ? 'text-[#F6F2EC]/75 hover:text-[#F6F2EC]'
                        : 'text-[#231E1C]/72 hover:text-[#231E1C]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openCart}
              aria-label={`Открыть корзину (${totalCount})`}
              className={`relative flex items-center gap-2 h-10 md:h-11 px-3.5 md:px-4 rounded-full text-[13px] font-medium transition-all duration-300 cursor-pointer active:scale-95 ${
                isDarkTheme
                  ? 'glass-pill-dark text-[#F6F2EC] hover:bg-white/15'
                  : 'glass-pill text-[#231E1C] hover:bg-white/65'
              }`}
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={1.75} />
              <span className="hidden sm:inline">Корзина</span>
              <span
                className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-mono-meta flex items-center justify-center transition-transform duration-300 ${
                  totalCount > 0
                    ? isDarkTheme
                      ? 'bg-[#EBDAC4] text-[#191619] scale-100'
                      : 'bg-[#231E1C] text-[#F6F2EC] scale-100'
                    : isDarkTheme
                      ? 'bg-white/10 text-[#F6F2EC]/60'
                      : 'bg-[#231E1C]/10 text-[#231E1C]/65'
                }`}
              >
                {totalCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenQuickOrder}
              className={`hidden sm:inline-flex items-center gap-1.5 h-10 md:h-11 px-4 md:px-5 rounded-full text-[13px] font-medium transition-all duration-300 cursor-pointer active:scale-95 ${
                isDarkTheme
                  ? 'bg-[#F6F2EC] text-[#191619] hover:bg-[#EBDAC4]'
                  : 'bg-[#231E1C] text-[#F6F2EC] hover:bg-[#3A322F]'
              }`}
            >
              <span>Собрать букет</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
            </button>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Закрыть меню' : 'Открыть меню'}
              className={`md:hidden w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer ${
                isDarkTheme
                  ? 'glass-pill-dark text-[#F6F2EC]'
                  : 'glass-pill text-[#231E1C]'
              }`}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fullscreen Editorial Drawer */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-all duration-500 ${
          mobileOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="absolute inset-0 bg-[#191619]/92 backdrop-blur-2xl"
          onClick={() => setMobileOpen(false)}
        />
        <div className="relative h-full flex flex-col justify-between px-6 pt-28 pb-10 text-[#F6F2EC]">
          <div className="space-y-2">
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.22em] text-[#EBDAC4]/70 mb-6">
              Навигация ателье
            </p>
            {NAV_LINKS.map((link, idx) => (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.id)}
                className="w-full flex items-baseline justify-between py-3.5 border-b border-white/10 text-left group cursor-pointer"
              >
                <span className="font-serif-editorial text-[34px] leading-none font-light group-hover:italic transition-all">
                  {link.label}
                </span>
                <span className="font-mono-meta text-[11px] text-white/45">
                  0{idx + 1}
                </span>
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between text-[13px] text-white/65">
              <span>Алматы · Доставка 90 мин</span>
              <span>09:00 — 22:00</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenQuickOrder();
              }}
              className="w-full h-13 rounded-full bg-[#F6F2EC] text-[#191619] text-[15px] font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Собрать авторский букет</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
