import { describe, expect, it } from 'vitest';
import { buildCustomerSummaries } from '../admin/utils/customerMetrics';
import type { Order, User } from '../types';

const summaryBase = {
  subtotal: 400,
  deliveryFee: 0,
  tax: 20,
  total: 420,
  itemCount: 1,
  freeDeliveryThreshold: 499,
  amountForFreeDelivery: 99,
};

const addrBase = {
  id: 'a-1',
  label: 'Home',
  street: 'MG Road',
  city: 'Bengaluru',
  state: 'KA',
  zipCode: '560001',
};

describe('Admin Customer Metrics', () => {
  it('returns empty metrics when no customers are registered', () => {
    const result = buildCustomerSummaries([], [], []);
    expect(result.totalCustomers).toBe(0);
    expect(result.activeCustomers).toBe(0);
    expect(result.repeatCustomers).toBe(0);
    expect(result.totalSpending).toBe(0);
  });

  it('aggregates customer orders, excludes admins and cancelled totals, and applies inactive overrides', () => {
    const users: User[] = [
      {
        id: 'u-1',
        fullName: 'Aarav',
        email: 'aarav@example.com',
        phone: '9876543210',
        role: 'customer',
        addresses: [],
      },
      {
        id: 'u-2',
        fullName: 'Owner',
        email: 'admin@foodie.com',
        phone: '9000000000',
        role: 'admin',
        addresses: [],
      },
    ];
    const orders: Order[] = [
      {
        id: 'o-1',
        userId: 'u-1',
        customerEmail: 'aarav@example.com',
        items: [],
        summary: { ...summaryBase, total: 500 },
        deliveryAddress: addrBase,
        paymentMethod: 'upi',
        status: 'delivered',
        estimatedDelivery: '25 min',
        createdAt: '30 Dec',
      },
      {
        id: 'o-2',
        userId: 'u-1',
        customerEmail: 'aarav@example.com',
        items: [],
        summary: { ...summaryBase, total: 300 },
        deliveryAddress: addrBase,
        paymentMethod: 'upi',
        status: 'cancelled',
        estimatedDelivery: '25 min',
        createdAt: '30 Dec',
      },
    ];

    const result = buildCustomerSummaries(users, orders, ['u-1']);
    expect(result.totalCustomers).toBe(1);
    expect(result.activeCustomers).toBe(0);
    expect(result.repeatCustomers).toBe(1);
    expect(result.totalSpending).toBe(500);
    expect(result.customers[0].status).toBe('inactive');
  });
});
