import type { FoodItem } from './food.types';

export interface CartItem {
  food: FoodItem;
  quantity: number;
}

export interface CartSummary {
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  freeDeliveryThreshold: number;
  amountForFreeDelivery: number;
}

export interface CartContextValue {
  items: CartItem[];
  summary: CartSummary;
  addItem: (food: FoodItem) => void;
  removeItem: (foodId: string) => void;
  updateQuantity: (foodId: string, quantity: number) => void;
  clearCart: () => void;
  getItemQuantity: (foodId: string) => number;
}
