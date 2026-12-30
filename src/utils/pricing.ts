import type { CartItem, CartSummary } from '../types';

export const FREE_DELIVERY_THRESHOLD = 499;
export const STANDARD_DELIVERY_FEE = 39;
export const TAX_RATE = 0.05;

export function calculateCartSummary(items: CartItem[]): CartSummary {
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce(
    (acc, item) => acc + item.food.price * item.quantity,
    0
  );
  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : STANDARD_DELIVERY_FEE;
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + deliveryFee + tax;
  const amountForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  return {
    itemCount,
    subtotal,
    deliveryFee,
    tax,
    total,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    amountForFreeDelivery,
  };
}

export function calculateCouponDiscount(
  couponCode: string | null,
  subtotal: number
): number {
  if (couponCode?.trim().toUpperCase() !== 'FOODIE50') return 0;
  if (subtotal < 249) return 0;
  return Math.min(100, Math.round(subtotal * 0.5));
}
