import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { cartApi } from '../api/client';
import type { Cart } from '../types';
import { errorMessage } from '../utils/format';

interface Toast { text: string; type: 'success' | 'error' }

interface CartContextValue {
  cart: Cart;
  toast: Toast | null;
  addToCart: (productId: string) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const EMPTY: Cart = { items: [], total: 0, count: 0 };
const CartContext = createContext<CartContextValue | null>(null);

/** Fournit l'état du panier (synchronisé avec l'API) à toute l'application via React Context. */
export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart>(EMPTY);
  const [toast, setToast] = useState<Toast | null>(null);

  const notify = useCallback((text: string, type: Toast['type'] = 'success') => {
    setToast({ text, type });
    window.setTimeout(() => setToast(null), 3000);
  }, []);

  const refresh = useCallback(async () => {
    try { setCart(await cartApi.get()); } catch { setCart(EMPTY); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  // Enveloppe commune : exécute l'appel API, met à jour le panier, affiche un retour utilisateur
  const run = async (action: () => Promise<Cart>, okMessage?: string) => {
    try {
      setCart(await action());
      if (okMessage) notify(okMessage);
    } catch (e) {
      notify(errorMessage(e), 'error');
    }
  };

  const value: CartContextValue = {
    cart,
    toast,
    refresh,
    addToCart: (id) => run(() => cartApi.add(id), 'Article ajouté au panier'),
    updateQuantity: (id, q) => run(() => cartApi.update(id, q)),
    removeItem: (id) => run(() => cartApi.remove(id), 'Article retiré du panier'),
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart doit être utilisé dans <CartProvider>');
  return ctx;
}
