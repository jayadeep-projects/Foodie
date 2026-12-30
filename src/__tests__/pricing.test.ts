import { describe, expect, it } from 'vitest';
import { FOODS } from '../data/foods';
import {
  FREE_DELIVERY_THRESHOLD,
  STANDARD_DELIVERY_FEE,
  calculateCartSummary,
  calculateCouponDiscount,
} from '../utils/pricing';

describe('Pricing & Cart Calculations', () => {
  const sampleDish = FOODS[0];

  it('returns zeroes for an empty cart', () => {
    const summary = calculateCartSummary([]);
    expect(summary.itemCount).toBe(0);
    expect(summary.subtotal).toBe(0);
    expect(summary.deliveryFee).toBe(0);
    expect(summary.tax).toBe(0);
    expect(summary.total).toBe(0);
    expect(summary.amountForFreeDelivery).toBe(FREE_DELIVERY_THRESHOLD);
  });

  it('charges standard delivery fee below threshold and calculates 5% GST', () => {
    const dishUnderThreshold = { ...sampleDish, price: 200 };
    const summary = calculateCartSummary([{ food: dishUnderThreshold, quantity: 2 }]);
    expect(summary.itemCount).toBe(2);
    expect(summary.subtotal).toBe(400);
    expect(summary.deliveryFee).toBe(STANDARD_DELIVERY_FEE);
    expect(summary.tax).toBe(20);
    expect(summary.total).toBe(400 + STANDARD_DELIVERY_FEE + 20);
    expect(summary.amountForFreeDelivery).toBe(FREE_DELIVERY_THRESHOLD - 400);
  });

  it('unlocks free delivery at or above ₹499', () => {
    const dishOverThreshold = { ...sampleDish, price: 500 };
    const summary = calculateCartSummary([{ food: dishOverThreshold, quantity: 1 }]);
    expect(summary.deliveryFee).toBe(0);
    expect(summary.amountForFreeDelivery).toBe(0);
    expect(summary.tax).toBe(25);
    expect(summary.total).toBe(525);
  });

  it('calculates FOODIE50 discount correctly with ₹249 minimum and ₹100 cap', () => {
    expect(calculateCouponDiscount('FOODIE50', 200)).toBe(0);
    expect(calculateCouponDiscount('foodie50', 250)).toBe(100);
    expect(calculateCouponDiscount('FOODIE50', 600)).toBe(100);
    expect(calculateCouponDiscount('INVALID', 500)).toBe(0);
    expect(calculateCouponDiscount(null, 500)).toBe(0);
  });
});
