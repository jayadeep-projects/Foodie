import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import type { CartContextValue, CartItem, CartSummary, FoodItem } from '../types';
import { calculateCartSummary } from '../utils/pricing';

const CART_STORAGE_KEY = 'foodie_cart_items';

const CartContext = createContext<CartContextValue | undefined>(undefined);

interface CartProviderProps {
  children: ReactNode;
}

function isValidCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.quantity !== 'number' || candidate.quantity < 1) {
    return false;
  }
  if (typeof candidate.food !== 'object' || candidate.food === null) {
    return false;
  }
  const food = candidate.food as Record<string, unknown>;
  return (
    typeof food.id === 'string' &&
    typeof food.name === 'string' &&
    typeof food.price === 'number'
  );
}

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidCartItem);
  } catch {
    return [];
  }
}

/**
 * Global cart state powered by React Context with automatic localStorage persistence.
 */
export function CartProvider({ children }: CartProviderProps) {
  const [items, setItems] = useState<CartItem[]>(loadInitialCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [items]);

  const addItem = useCallback((food: FoodItem) => {
    setItems((prevItems) => {
      const existing = prevItems.find((item) => item.food.id === food.id);
      if (existing) {
        return prevItems.map((item) =>
          item.food.id === food.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevItems, { food, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((foodId: string) => {
    setItems((prevItems) => prevItems.filter((item) => item.food.id !== foodId));
  }, []);

  const updateQuantity = useCallback((foodId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prevItems) => prevItems.filter((item) => item.food.id !== foodId));
      return;
    }
    setItems((prevItems) =>
      prevItems.map((item) =>
        item.food.id === foodId ? { ...item, quantity } : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const getItemQuantity = useCallback(
    (foodId: string): number => {
      const match = items.find((item) => item.food.id === foodId);
      return match ? match.quantity : 0;
    },
    [items]
  );

  const summary = useMemo<CartSummary>(
    () => calculateCartSummary(items),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      summary,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      getItemQuantity,
    }),
    [items, summary, addItem, removeItem, updateQuantity, clearCart, getItemQuantity]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
