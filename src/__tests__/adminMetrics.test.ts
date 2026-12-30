import { describe, expect, it } from 'vitest';
import {
  REVENUE_SERIES_BY_RANGE,
  SEED_ADMIN_ORDERS,
  SEED_COUPONS,
  SEED_CUSTOMERS,
  SEED_DELIVERY_PARTNERS,
  SEED_REVIEWS,
} from '../admin/data/adminMockData';
import { computeDashboardMetrics, formatInr } from '../admin/utils/adminMetrics';
import type { AdminOrderView, DeliveryPartner } from '../types/admin.types';

const fixtureOrders: AdminOrderView[] = [
  {
    id: 'FD-TEST-1',
    customerName: 'Aarav Sharma',
    customerEmail: 'aarav@example.com',
    restaurantName: 'Spice Route Kitchen',
    itemsSummary: 'Hyderabadi Dum Biryani',
    itemCount: 1,
    amount: 500,
    paymentMethod: 'upi',
    paymentStatus: 'paid',
    orderStatus: 'delivered',
    createdAt: '30 Dec 2026',
    isoDate: '2026-12-30',
  },
  {
    id: 'FD-TEST-2',
    customerName: 'Meera Kapoor',
    customerEmail: 'meera@example.com',
    restaurantName: 'Dakshin Spice House',
    itemsSummary: 'Masala Dosa',
    itemCount: 1,
    amount: 300,
    paymentMethod: 'upi',
    paymentStatus: 'refunded',
    orderStatus: 'cancelled',
    createdAt: '30 Dec 2026',
    isoDate: '2026-12-30',
  },
];

const fixturePartners: DeliveryPartner[] = [
  {
    id: 'dp-t1',
    fullName: 'Rohan Verma',
    phone: '+91 98450 00001',
    vehicle: 'EV Scooter',
    status: 'available',
    activeOrdersCount: 0,
    completedDeliveries: 10,
    delayedDeliveries: 0,
    averageDeliveryMinutes: 22,
    rating: 4.8,
    totalReviews: 10,
    joinedAt: '2026-01-01',
  },
  {
    id: 'dp-t2',
    fullName: 'Kiran Gowda',
    phone: '+91 98450 00002',
    vehicle: 'Bike',
    status: 'on-delivery',
    activeOrdersCount: 1,
    completedDeliveries: 8,
    delayedDeliveries: 1,
    averageDeliveryMinutes: 25,
    rating: 4.4,
    totalReviews: 8,
    joinedAt: '2026-01-01',
  },
];

describe('Admin Seed State & Metrics Calculations', () => {
  it('keeps orders/customers/reviews/coupons/revenue empty with 8 seeded delivery partners', () => {
    expect(SEED_ADMIN_ORDERS).toEqual([]);
    expect(SEED_DELIVERY_PARTNERS.length).toBe(8);
    expect(SEED_CUSTOMERS).toEqual([]);
    expect(SEED_REVIEWS).toEqual([]);
    expect(SEED_COUPONS).toEqual([]);
    expect(REVENUE_SERIES_BY_RANGE.daily).toEqual([]);
    expect(REVENUE_SERIES_BY_RANGE.weekly).toEqual([]);
    expect(REVENUE_SERIES_BY_RANGE.monthly).toEqual([]);
    expect(REVENUE_SERIES_BY_RANGE.yearly).toEqual([]);
  });

  it('returns zeroed metrics when admin data is empty', () => {
    const metrics = computeDashboardMetrics([], [], []);
    expect(metrics.totalOrders).toBe(0);
    expect(metrics.grossRevenue).toBe(0);
    expect(metrics.netPlatformRevenue).toBe(0);
    expect(metrics.refundedAmount).toBe(0);
    expect(metrics.averageOrderValue).toBe(0);
    expect(metrics.averageDeliveryRating).toBe(0);
    expect(metrics.totalPartners).toBe(0);
    expect(metrics.availablePartners).toBe(0);
    expect(metrics.topRestaurants).toEqual([]);
  });

  it('excludes cancelled orders from gross revenue and tracks refunds', () => {
    const metrics = computeDashboardMetrics(fixtureOrders, fixturePartners, []);
    expect(metrics.totalOrders).toBe(2);
    expect(metrics.statusCounts.cancelled).toBe(1);
    expect(metrics.grossRevenue).toBe(500);
    expect(metrics.refundedAmount).toBe(300);
    expect(metrics.netPlatformRevenue).toBe(36);
  });

  it('computes delivery partner stats accurately', () => {
    const metrics = computeDashboardMetrics(fixtureOrders, fixturePartners);
    expect(metrics.totalPartners).toBe(2);
    expect(metrics.availablePartners).toBe(1);
    expect(metrics.averageDeliveryRating).toBe(4.6);
  });

  it('formats INR currency cleanly', () => {
    expect(formatInr(245800)).toBe('₹2,45,800');
    expect(formatInr(0)).toBe('₹0');
  });
});
