import { describe, expect, it } from 'vitest';
import { filterOrdersForUser } from '../context/OrdersContext';
import type { Order, User } from '../types';

const summary = {
  subtotal: 300,
  deliveryFee: 39,
  tax: 15,
  total: 354,
  itemCount: 1,
  freeDeliveryThreshold: 499,
  amountForFreeDelivery: 199,
};

const addr = {
  id: 'a-1',
  label: 'Home',
  street: 'Indiranagar',
  city: 'Bengaluru',
  state: 'KA',
  zipCode: '560038',
};

const userA: User = {
  id: 'u-a',
  fullName: 'Aarav',
  email: 'aarav@example.com',
  phone: '9876543210',
  role: 'customer',
  addresses: [],
};

const userB: User = {
  id: 'u-b',
  fullName: 'Priya',
  email: 'priya@example.com',
  phone: '9876543211',
  role: 'customer',
  addresses: [],
};

const orders: Order[] = [
  {
    id: 'FD-1',
    userId: 'u-a',
    customerEmail: 'aarav@example.com',
    items: [],
    summary,
    deliveryAddress: addr,
    paymentMethod: 'upi',
    status: 'confirmed',
    estimatedDelivery: '25 min',
    createdAt: '30 Dec',
  },
  {
    id: 'FD-2',
    userId: 'u-b',
    customerEmail: 'priya@example.com',
    items: [],
    summary,
    deliveryAddress: addr,
    paymentMethod: 'card',
    status: 'delivered',
    estimatedDelivery: '25 min',
    createdAt: '30 Dec',
  },
  {
    id: 'FD-3',
    userId: 'guest-demo',
    customerEmail: 'AARAV@example.com',
    items: [],
    summary,
    deliveryAddress: addr,
    paymentMethod: 'cod',
    status: 'preparing',
    estimatedDelivery: '30 min',
    createdAt: '30 Dec',
  },
];

describe('Per-Customer Order History Isolation', () => {
  it('returns no orders when logged out', () => {
    expect(filterOrdersForUser(orders, null)).toEqual([]);
  });

  it('shows only the logged-in customer orders (by userId or case-insensitive email)', () => {
    expect(filterOrdersForUser(orders, userA).map((o) => o.id)).toEqual([
      'FD-1',
      'FD-3',
    ]);
    expect(filterOrdersForUser(orders, userB).map((o) => o.id)).toEqual([
      'FD-2',
    ]);
  });
});
