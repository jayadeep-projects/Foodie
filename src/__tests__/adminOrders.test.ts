import { describe, expect, it } from 'vitest';
import { mapLiveOrderToAdminView } from '../admin/utils/adminMetrics';
import {
  filterAdminOrders,
  paginateItems,
} from '../admin/utils/adminOrderFilters';
import type { Order } from '../types';
import type { AdminOrderView } from '../types/admin.types';

const sampleOrders: AdminOrderView[] = [
  {
    id: 'FD-101',
    customerName: 'Aarav Sharma',
    customerEmail: 'aarav@example.com',
    restaurantName: 'Spice Route Kitchen',
    itemsSummary: 'Hyderabadi Dum Biryani',
    itemCount: 1,
    amount: 450,
    paymentMethod: 'upi',
    paymentStatus: 'paid',
    orderStatus: 'delivered',
    deliveryPartnerName: 'Rohan Verma',
    createdAt: '30 Dec 2026',
    isoDate: '2026-12-30',
  },
  {
    id: 'FD-102',
    customerName: 'Priya Nair',
    customerEmail: 'priya@example.com',
    restaurantName: 'Forno Woodfire Pizza',
    itemsSummary: 'Margherita Pizza',
    itemCount: 1,
    amount: 399,
    paymentMethod: 'cod',
    paymentStatus: 'pending',
    orderStatus: 'preparing',
    createdAt: '27 Dec 2026',
    isoDate: '2026-12-27',
  },
  {
    id: 'FD-103',
    customerName: 'Meera Kapoor',
    customerEmail: 'meera@example.com',
    restaurantName: 'Dakshin Spice House',
    itemsSummary: 'Masala Dosa',
    itemCount: 1,
    amount: 220,
    paymentMethod: 'upi',
    paymentStatus: 'refunded',
    orderStatus: 'cancelled',
    cancellationReason: 'Customer request',
    createdAt: '10 Dec 2026',
    isoDate: '2026-12-10',
  },
];

describe('Admin Orders Filtering & Pagination', () => {
  it('filters orders by search query, status, payment, and date preset', () => {
    const byQuery = filterAdminOrders(sampleOrders, {
      query: 'pizza',
      orderStatus: 'all',
      paymentStatus: 'all',
      datePreset: 'all',
      exactDate: '',
      referenceDateIso: '2026-12-30',
    });
    expect(byQuery.map((o) => o.id)).toEqual(['FD-102']);

    const byStatus = filterAdminOrders(sampleOrders, {
      query: '',
      orderStatus: 'cancelled',
      paymentStatus: 'refunded',
      datePreset: 'all',
      exactDate: '',
      referenceDateIso: '2026-12-30',
    });
    expect(byStatus.map((o) => o.id)).toEqual(['FD-103']);

    const byToday = filterAdminOrders(sampleOrders, {
      query: '',
      orderStatus: 'all',
      paymentStatus: 'all',
      datePreset: 'today',
      exactDate: '',
      referenceDateIso: '2026-12-30',
    });
    expect(byToday.map((o) => o.id)).toEqual(['FD-101']);

    const byLast7 = filterAdminOrders(sampleOrders, {
      query: '',
      orderStatus: 'all',
      paymentStatus: 'all',
      datePreset: 'last-7-days',
      exactDate: '',
      referenceDateIso: '2026-12-30',
    });
    expect(byLast7.map((o) => o.id)).toEqual(['FD-101', 'FD-102']);

    const byExact = filterAdminOrders(sampleOrders, {
      query: '',
      orderStatus: 'all',
      paymentStatus: 'all',
      datePreset: 'all',
      exactDate: '2026-12-10',
      referenceDateIso: '2026-12-30',
    });
    expect(byExact.map((o) => o.id)).toEqual(['FD-103']);
  });

  it('paginates lists safely and handles empty arrays', () => {
    const empty = paginateItems<AdminOrderView>([], 3, 2);
    expect(empty.totalItems).toBe(0);
    expect(empty.startIndex).toBe(0);
    expect(empty.endIndex).toBe(0);
    expect(empty.page).toBe(1);

    const page2 = paginateItems(sampleOrders, 2, 2);
    expect(page2.items.map((o) => o.id)).toEqual(['FD-103']);
    expect(page2.startIndex).toBe(3);
    expect(page2.endIndex).toBe(3);
    expect(page2.totalPages).toBe(2);
  });

  it('maps persisted live Order metadata into AdminOrderView', () => {
    const liveOrder: Order = {
      id: 'FD-LIVE-1',
      userId: 'u-1',
      customerName: 'Kavya Reddy',
      customerEmail: 'kavya@example.com',
      items: [],
      summary: {
        subtotal: 400,
        deliveryFee: 0,
        tax: 20,
        total: 420,
        itemCount: 2,
        freeDeliveryThreshold: 499,
        amountForFreeDelivery: 99,
      },
      deliveryAddress: {
        id: 'a-1',
        label: 'Home',
        street: '100 Feet Road',
        city: 'Bengaluru',
        state: 'KA',
        zipCode: '560038',
      },
      paymentMethod: 'upi',
      paymentStatus: 'refunded',
      status: 'cancelled',
      deliveryPartnerName: 'Imran Khan',
      cancellationReason: 'Delayed kitchen',
      estimatedDelivery: '30 min',
      createdAt: '30 Dec 2026, 08:00 AM',
      isoDate: '2026-12-30',
    };

    const view = mapLiveOrderToAdminView(liveOrder, 'Fallback');
    expect(view.customerName).toBe('Kavya Reddy');
    expect(view.customerEmail).toBe('kavya@example.com');
    expect(view.paymentStatus).toBe('refunded');
    expect(view.deliveryPartnerName).toBe('Imran Khan');
    expect(view.cancellationReason).toBe('Delayed kitchen');
    expect(view.isoDate).toBe('2026-12-30');
  });
});
