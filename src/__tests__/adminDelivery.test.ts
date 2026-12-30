import { describe, expect, it } from 'vitest';
import { computeDeliveryMetrics } from '../admin/utils/deliveryMetrics';
import type { AdminOrderView, DeliveryPartner } from '../types/admin.types';

describe('Admin Delivery Metrics', () => {
  it('returns empty/null summary values when no partners or orders exist', () => {
    const metrics = computeDeliveryMetrics([], []);
    expect(metrics.totalPartners).toBe(0);
    expect(metrics.availablePartners).toBe(0);
    expect(metrics.activeDeliveries).toBe(0);
    expect(metrics.completedDeliveries).toBe(0);
    expect(metrics.delayedDeliveries).toBe(0);
    expect(metrics.averageDeliveryMinutes).toBe(0);
    expect(metrics.successRatePercent).toBeNull();
    expect(metrics.averageRating).toBeNull();
  });

  it('computes delivery success rate, average ETA, and rating accurately', () => {
    const partners: DeliveryPartner[] = [
      {
        id: 'dp-1',
        fullName: 'Rohan',
        phone: '9999999991',
        vehicle: 'EV',
        status: 'available',
        activeOrdersCount: 0,
        completedDeliveries: 9,
        delayedDeliveries: 1,
        averageDeliveryMinutes: 20,
        rating: 4.8,
        totalReviews: 9,
        joinedAt: '2026-01-01',
      },
      {
        id: 'dp-2',
        fullName: 'Kiran',
        phone: '9999999992',
        vehicle: 'Bike',
        status: 'on-delivery',
        activeOrdersCount: 1,
        completedDeliveries: 0,
        delayedDeliveries: 0,
        averageDeliveryMinutes: 30,
        rating: 4.2,
        totalReviews: 4,
        joinedAt: '2026-01-01',
      },
    ];
    const orders: AdminOrderView[] = [
      {
        id: 'FD-1',
        customerName: 'A',
        customerEmail: 'a@example.com',
        restaurantName: 'Spice',
        itemsSummary: 'Biryani',
        itemCount: 1,
        amount: 300,
        paymentMethod: 'upi',
        paymentStatus: 'paid',
        orderStatus: 'delivered',
        createdAt: '30 Dec',
        isoDate: '2026-12-30',
      },
    ];

    const metrics = computeDeliveryMetrics(partners, orders);
    expect(metrics.totalPartners).toBe(2);
    expect(metrics.availablePartners).toBe(1);
    expect(metrics.completedDeliveries).toBe(10);
    expect(metrics.delayedDeliveries).toBe(1);
    expect(metrics.averageDeliveryMinutes).toBe(25);
    expect(metrics.successRatePercent).toBe(91);
    expect(metrics.averageRating).toBe(4.5);
  });
});
