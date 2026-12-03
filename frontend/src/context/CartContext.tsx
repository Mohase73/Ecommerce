import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import type { Product, Variant } from '../types';

export interface CartItem {
  key: string;
  productid: string;
  variantid?: string | null;
  variant?: string | null;
  slug: string;
  name: string;
  image: string;
  price: number;
  qty: number;
  max: number;
}

interface CartValue {
  items: CartItem[];
  count: number;
  total: number;
  add: (p: Product, variant?: Variant | null, qty?: number, buyNow?: boolean) => void;
  step: 'cart' | 'checkout';
  setStep: (s: 'cart' | 'checkout') => void;
  startCheckout: () => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  toast: string | null;
  open: boolean;
  setOpen: (v: boolean) => void;
  coupon: string;
  setCoupon: (code: string) => void;
}

const CartContext = createContext<CartValue | null>(null);
const KEY = 'ds_cart_v3';

export function variantLabel(v?: Variant | null) {
  return v ? [v.size, v.color].filter(Boolean).join(' / ') : '';
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
  });
  const [toast, setToast] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [coupon, setCouponState] = useState(() => localStorage.getItem('ds_coupon') || '');
  const setCoupon = (code: string) => {
    setCouponState(code);
    if (code) localStorage.setItem('ds_coupon', code); else localStorage.removeItem('ds_coupon');
  };

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(items)); }, [items]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const value = useMemo<CartValue>(() => ({
    items,
    count: items.reduce((s, i) => s + i.qty, 0),
    total: items.reduce((s, i) => s + i.qty * i.price, 0),
    add: (p, variant, qty = 1, buyNow = false) => {
      const key = p.id + (variant?.id ? ':' + variant.id : '');
      const max = variant ? variant.stock : p.stock;
      const price = variant?.price ?? p.price;
      setItems((prev) => {
        const found = prev.find((i) => i.key === key);
        if (found) return prev.map((i) => (i.key === key ? { ...i, qty: Math.min(max, i.qty + qty) } : i));
        return [...prev, { key, productid: p.id, variantid: variant?.id || null, variant: variantLabel(variant) || null, slug: p.slug, name: p.name, image: p.image, price, qty: Math.min(max, qty), max }];
      });
      setToast(`${p.name}${variant ? ' (' + variantLabel(variant) + ')' : ''} ajouté au panier`);
      setStep(buyNow ? 'checkout' : 'cart');
      setOpen(true);
    },
    setQty: (key, qty) => setItems((prev) => prev.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(i.max || 99, qty)) } : i))),
    remove: (key) => setItems((prev) => prev.filter((i) => i.key !== key)),
    clear: () => { setItems([]); setCoupon(''); },
    toast,
    open,
    setOpen,
    step,
    setStep,
    startCheckout: () => { setStep('checkout'); setOpen(true); },
    coupon,
    setCoupon,
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [items, toast, open, coupon, step]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
