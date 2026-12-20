import { useState, useEffect, useCallback } from 'react';
import { Check } from 'lucide-react';
import { BouquetItem } from './data/catalog';
import { CartProvider, useCart } from './hooks/useCart';
import { Navbar } from './components/Navbar';
import { IntroCurtain } from './components/IntroCurtain';
import { HeroStoryFlow } from './components/HeroStoryFlow';
import { CurvedGallery } from './components/CurvedGallery';
import { ShopShowcase } from './components/ShopShowcase';
import { BouquetBuilder } from './components/BouquetBuilder';
import { BouquetModal } from './components/BouquetModal';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';

function NeroliAppShell() {
  const { toast } = useCart();
  const [heroIndex, setHeroIndex] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');
  const [selectedBouquet, setSelectedBouquet] = useState<BouquetItem | null>(null);
  const [originRect, setOriginRect] = useState<DOMRect | null>(null);

  // Track active section via viewport probe so tall sticky runways highlight accurately
  useEffect(() => {
    const ids = ['hero', 'story', 'gallery', 'shop', 'builder'];
    const updateActive = () => {
      const probeY = window.innerHeight * 0.34;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          setActiveSection((prev) => (prev === id ? prev : id));
          return;
        }
      }
    };
    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, []);

  const openBouquet = useCallback((bouquet: BouquetItem, rect?: DOMRect) => {
    setOriginRect(rect ?? null);
    setSelectedBouquet(bouquet);
  }, []);

  const closeBouquet = useCallback(() => {
    setSelectedBouquet(null);
    setOriginRect(null);
  }, []);

  const handleOpenQuickOrder = useCallback(() => {
    const el = document.getElementById('builder');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const isDarkNavbar = activeSection === 'gallery' || activeSection === 'builder';

  return (
    <div className="relative min-h-screen w-full overflow-x-clip">
      <div className="film-grain" aria-hidden="true" />
      <IntroCurtain />

      <Navbar
        activeSection={activeSection}
        isDarkTheme={isDarkNavbar}
        onOpenQuickOrder={handleOpenQuickOrder}
      />

      <main>
        <HeroStoryFlow
          activeIndex={heroIndex}
          onChangeIndex={setHeroIndex}
          onOpenBouquet={openBouquet}
        />

        <CurvedGallery onOpenBouquet={openBouquet} />

        <ShopShowcase onOpenBouquet={openBouquet} />

        <BouquetBuilder />
      </main>

      <Footer />

      <BouquetModal
        bouquet={selectedBouquet}
        originRect={originRect}
        onClose={closeBouquet}
        onSelectAnother={(next) => {
          setOriginRect(null);
          setSelectedBouquet(next);
        }}
      />

      <CartDrawer />

      {/* Subtle Floating Cart Toast */}
      <div
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[85] transition-all duration-400 ${
          toast
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        {toast && (
          <div className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-[#231E1C] text-[#F6F2EC] text-[13px] font-medium shadow-[0_16px_40px_rgba(25,22,25,0.32)] whitespace-nowrap">
            <span className="w-5 h-5 rounded-full bg-[#CDD8CA] text-[#191619] flex items-center justify-center">
              <Check className="w-3 h-3" strokeWidth={2.6} />
            </span>
            <span>{toast}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <NeroliAppShell />
    </CartProvider>
  );
}
