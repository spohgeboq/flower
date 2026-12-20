import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

export function Footer() {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Almaty',
      }).format(now);
      setTimeStr(formatted);
    };
    update();
    const id = window.setInterval(update, 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <footer className="relative z-40 bg-[#F6F2EC] text-[#231E1C] border-t border-[#231E1C]/10 pt-14 sm:pt-20 pb-8 overflow-x-clip">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-[#231E1C]/10">
          <div className="md:col-span-5">
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.22em] text-[#6E6560] mb-3">
              Ателье живых букетов
            </p>
            <p className="font-serif-editorial text-[28px] sm:text-[34px] leading-[1.15] text-[#231E1C] max-w-[380px]">
              Собираем воздух, шёлк и утренние пионы — без шума и лишней упаковки.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 text-[12px] font-mono-meta text-[#6E6560]">
              <span className="w-2 h-2 rounded-full bg-[#4E7A52]" />
              <span>Открыты сейчас · {timeStr || '15:30'} в Алматы</span>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-[14px]">
            <p className="font-mono-meta text-[10px] uppercase tracking-[0.22em] text-[#6E6560] mb-3">
              Разделы
            </p>
            {[
              { href: '#hero', label: 'Коллекция сезона' },
              { href: '#story', label: 'Анатомия букета' },
              { href: '#gallery', label: '3D-галерея' },
              { href: '#shop', label: 'Витрина сегодня' },
              { href: '#builder', label: 'Конструктор сета' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="block text-[#231E1C]/78 hover:text-[#231E1C] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="md:col-span-4 space-y-2.5 text-[14px]">
            <p className="font-mono-meta text-[10px] uppercase tracking-[0.22em] text-[#6E6560] mb-3">
              Мастерская
            </p>
            <p className="text-[#231E1C]">Алматы, пр. Достык, 97Б · Вход со двора</p>
            <p className="text-[#6E6560]">Ежедневно с 09:00 до 22:00 · Доставка за 90 минут</p>
            <div className="pt-3 flex flex-wrap gap-2">
              <a
                href="#builder"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#231E1C] text-[#F6F2EC] text-[12px] font-medium hover:bg-[#3A322F] transition-colors"
              >
                <span>Собрать букет</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href="#gallery"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#231E1C]/18 text-[#231E1C] text-[12px] font-medium hover:bg-[#231E1C]/6 transition-colors"
              >
                <span>Войти в зал</span>
              </a>
            </div>
          </div>
        </div>

        {/* Giant Editorial Wordmark */}
        <div className="pt-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <p
            aria-hidden="true"
            className="font-serif-editorial font-light tracking-[0.06em] leading-[0.82] text-[#231E1C]/90 select-none"
            style={{ fontSize: 'clamp(3.6rem, 13vw, 11.5rem)' }}
          >
            NÉROLI
          </p>
          <p className="font-mono-meta text-[11px] text-[#6E6560] pb-2">
            © {new Date().getFullYear()} NÉROLI Atelier
          </p>
        </div>
      </div>
    </footer>
  );
}
