import { useState, useEffect } from 'react';
import { X, Minus, Plus, Trash2, CheckCircle2, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { formatKZT } from '../data/catalog';

const DELIVERY_SLOTS = [
  { id: '90m', label: 'За 90 минут', note: 'Ближайший курьер' },
  { id: 'evening', label: 'Сегодня 18:00–21:00', note: 'К вечеру' },
  { id: 'tomorrow', label: 'Завтра утром', note: 'Свежая срезка' },
];

export function CartDrawer() {
  const { items, isOpen, subtotal, closeCart, updateQty, removeItem, clearCart } =
    useCart();
  const [slot, setSlot] = useState('90m');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [orderDone, setOrderDone] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, closeCart]);

  const deliveryFee = subtotal >= 35000 || subtotal === 0 ? 0 : 2500;
  const total = subtotal + deliveryFee;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = `NR-${Math.floor(4100 + Math.random() * 4800)}`;
    setOrderDone(num);
    clearCart();
  };

  const handleClose = () => {
    setOrderDone(null);
    closeCart();
  };

  return (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-[75] transition-all duration-400 ${
        isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      {/* Backdrop */}
      <div
        onClick={handleClose}
        className="absolute inset-0 bg-[#191619]/60 backdrop-blur-sm"
      />

      {/* Slide-over Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Корзина NÉROLI"
        className={`absolute top-0 right-0 h-full w-full max-w-[460px] bg-[#F6F2EC] text-[#231E1C] shadow-2xl flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#231E1C]/10 flex items-center justify-between">
          <div>
            <h2 className="font-serif-editorial text-[26px] leading-none">
              Ваша корзина
            </h2>
            <p className="font-mono-meta text-[10px] uppercase tracking-[0.18em] text-[#6E6560] mt-1">
              Бесплатная доставка от 35 000 ₸
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Закрыть корзину"
            className="w-10 h-10 rounded-full bg-[#231E1C]/6 hover:bg-[#231E1C]/12 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {orderDone ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-10">
              <span className="w-14 h-14 rounded-full bg-[#CDD8CA] text-[#231E1C] flex items-center justify-center mb-5">
                <CheckCircle2 className="w-7 h-7" strokeWidth={1.7} />
              </span>
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.22em] text-[#6E6560]">
                Заказ {orderDone} оформлен
              </p>
              <h3 className="mt-2 font-serif-editorial text-[34px] leading-tight">
                Флорист уже отбирает стебли
              </h3>
              <p className="mt-3 text-[14px] text-[#6E6560] max-w-[300px] leading-relaxed">
                Пришлём фото готового букета в дневном свете за 20 минут до выезда курьера.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-8 px-7 py-3 rounded-full bg-[#231E1C] text-[#F6F2EC] text-[13px] font-medium hover:bg-[#3A322F] transition-colors cursor-pointer"
              >
                Вернуться в мастерскую
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-14">
              <span className="w-14 h-14 rounded-full bg-[#231E1C]/6 text-[#6E6560] flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6" strokeWidth={1.6} />
              </span>
              <p className="font-serif-editorial text-[26px]">Корзина пока пуста</p>
              <p className="mt-2 text-[14px] text-[#6E6560] max-w-[260px]">
                Выберите готовый букет в витрине или соберите свой авторский сет со скидкой 10%.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 px-6 py-2.5 rounded-full bg-[#231E1C] text-[#F6F2EC] text-[13px] font-medium cursor-pointer"
              >
                Смотреть коллекцию
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-4 p-3.5 rounded-[20px] bg-white/70 border border-[#231E1C]/8"
                >
                  <div
                    style={{ backgroundColor: item.bgColor }}
                    className="w-20 h-24 rounded-[14px] overflow-hidden shrink-0 flex items-center justify-center"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-[14px] leading-snug truncate">
                          {item.name}
                        </p>
                        {item.sizeLabel && (
                          <p className="text-[11px] text-[#6E6560] mt-0.5 truncate">
                            {item.sizeLabel}
                          </p>
                        )}
                        {item.wrapLabel && (
                          <p className="text-[11px] text-[#6E6560] truncate">
                            {item.wrapLabel}
                          </p>
                        )}
                        {item.cardNote && (
                          <p className="text-[11px] italic text-[#544369] mt-0.5 line-clamp-1">
                            «{item.cardNote}»
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Удалить ${item.name}`}
                        className="text-[#6E6560] hover:text-[#231E1C] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#231E1C]/15 bg-[#F6F2EC]">
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, -1)}
                          aria-label="Меньше"
                          className="w-7 h-7 flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center font-mono-meta text-[12px]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, 1)}
                          aria-label="Больше"
                          className="w-7 h-7 flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-mono-meta text-[13px] font-medium">
                        {formatKZT(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Quick Demo Checkout Form */}
              <form id="checkout-form" onSubmit={handleSubmit} className="pt-4 space-y-4">
                <div>
                  <span className="block font-mono-meta text-[10px] uppercase tracking-[0.18em] text-[#6E6560] mb-2">
                    Когда доставить
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {DELIVERY_SLOTS.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setSlot(d.id)}
                        className={`p-2.5 rounded-[12px] border text-left transition-all cursor-pointer ${
                          slot === d.id
                            ? 'bg-[#231E1C] border-[#231E1C] text-[#F6F2EC]'
                            : 'bg-white/60 border-[#231E1C]/12 text-[#231E1C]'
                        }`}
                      >
                        <div className="text-[11px] font-semibold leading-tight">
                          {d.label}
                        </div>
                        <div
                          className={`text-[10px] mt-0.5 ${
                            slot === d.id ? 'text-[#F6F2EC]/65' : 'text-[#6E6560]'
                          }`}
                        >
                          {d.note}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+7 (700) 000-00-00"
                    className="w-full h-11 px-4 rounded-[12px] bg-white/80 border border-[#231E1C]/14 text-[14px] placeholder:text-[#6E6560]/60 focus:outline-none focus:border-[#231E1C]"
                  />
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Адрес доставки в Алматы (улица, дом)"
                    className="w-full h-11 px-4 rounded-[12px] bg-white/80 border border-[#231E1C]/14 text-[14px] placeholder:text-[#6E6560]/60 focus:outline-none focus:border-[#231E1C]"
                  />
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 && !orderDone && (
          <div className="px-6 py-5 border-t border-[#231E1C]/10 bg-white/65 space-y-3">
            <div className="space-y-1 text-[13px]">
              <div className="flex justify-between text-[#6E6560]">
                <span>Доставка в аквабоксе</span>
                <span className="font-mono-meta">
                  {deliveryFee === 0 ? 'Бесплатно' : formatKZT(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-[16px] font-semibold pt-1">
                <span>Итого</span>
                <span className="font-mono-meta">{formatKZT(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              className="w-full h-13 rounded-full bg-[#231E1C] text-[#F6F2EC] hover:bg-[#3A322F] text-[14px] font-medium flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
            >
              <span>Оформить заказ</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
