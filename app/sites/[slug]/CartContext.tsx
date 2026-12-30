'use client';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';

export type CartItem = {
  productId: string;
  name:      string;
  price:     number; // paise
  imageUrl:  string | null;
  qty:       number;
};

type CartCtx = {
  items:      CartItem[];
  count:      number;
  total:      number;
  addItem:    (item: Omit<CartItem, 'qty'>) => void;
  removeItem: (productId: string) => void;
  updateQty:  (productId: string, qty: number) => void;
  clearCart:  () => void;
  isOpen:     boolean;
  openCart:   () => void;
  closeCart:  () => void;
};

const CartContext = createContext<CartCtx | null>(null);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart outside CartProvider');
  return ctx;
}

function storageKey(slug: string) { return `cart_${slug}`; }

export function CartProvider({ children, slug }: { children: React.ReactNode; slug: string }) {
  const [items, setItems]   = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(storageKey(slug));
      if (saved) setItems(JSON.parse(saved));
    } catch {}
  }, [slug]);

  useEffect(() => {
    if (!mounted) return;
    try { localStorage.setItem(storageKey(slug), JSON.stringify(items)); } catch {}
  }, [items, slug, mounted]);

  const addItem = useCallback((item: Omit<CartItem, 'qty'>) => {
    setItems(prev => {
      const existing = prev.find(i => i.productId === item.productId);
      if (existing) return prev.map(i => i.productId === item.productId ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...item, qty: 1 }];
    });
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems(prev => prev.filter(i => i.productId !== productId));
  }, []);

  const updateQty = useCallback((productId: string, qty: number) => {
    if (qty < 1) { removeItem(productId); return; }
    setItems(prev => prev.map(i => i.productId === productId ? { ...i, qty } : i));
  }, [removeItem]);

  const clearCart = useCallback(() => setItems([]), []);

  const count = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <CartContext.Provider value={{
      items, count, total, addItem, removeItem, updateQty, clearCart,
      isOpen, openCart: () => setIsOpen(true), closeCart: () => setIsOpen(false),
    }}>
      {children}
    </CartContext.Provider>
  );
}
