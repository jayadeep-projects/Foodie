import { describe, expect, it } from 'vitest';
import type { Order } from '../types';
import type { DeliveryPartner } from '../types/admin.types';
import {
  buildRouteCoordinates,
  getEtaCountdown,
  isSameDeliveryRoute,
  pickAvailableDeliveryPartner,
  pickPartnerForRoute,
} from '../utils/deliveryAssignment';

const partners: DeliveryPartner[] = [
  {
    id: 'p-offline',
    fullName: 'Offline Rider',
    phone: '9000000001',
    vehicle: 'Bike',
    status: 'offline',
    activeOrdersCount: 0,
    completedDeliveries: 50,
    delayedDeliveries: 1,
    averageDeliveryMinutes: 18,
    rating: 5.0,
    totalReviews: 20,
    joinedAt: '2026-01-01',
  },
  {
    id: 'p-busy',
    fullName: 'Busy Rider',
    phone: '9000000002',
    vehicle: 'Scooter',
    status: 'on-delivery',
    activeOrdersCount: 1,
    completedDeliveries: 80,
    delayedDeliveries: 2,
    averageDeliveryMinutes: 22,
    rating: 4.9,
    totalReviews: 30,
    joinedAt: '2026-01-01',
  },
  {
    id: 'p-avail-low',
    fullName: 'Available 4.5',
    phone: '9000000003',
    vehicle: 'EV',
    status: 'available',
    activeOrdersCount: 0,
    completedDeliveries: 40,
    delayedDeliveries: 2,
    averageDeliveryMinutes: 25,
    rating: 4.5,
    totalReviews: 15,
    joinedAt: '2026-01-01',
  },
  {
    id: 'p-avail-high',
    fullName: 'Available 4.9',
    phone: '9000000004',
    vehicle: 'EV',
    status: 'available',
    activeOrdersCount: 0,
    completedDeliveries: 100,
    delayedDeliveries: 1,
    averageDeliveryMinutes: 20,
    rating: 4.9,
    totalReviews: 50,
    joinedAt: '2026-01-01',
  },
];

const activeOrderIndiranagar: Order = {
  id: 'FD-ROUTE-1',
  userId: 'u-1',
  items: [
    {
      quantity: 1,
      food: {
        id: 'f-1',
        restaurantId: 'r-1',
        restaurantName: 'Spice Route Kitchen',
        name: 'Biryani',
        description: '',
        price: 300,
        image: '',
        category: 'Biryani',
        dietary: 'non-veg',
        rating: 4.8,
        reviewCount: 10,
        preparationTime: '20 min',
      },
    },
  ],
  summary: {
    subtotal: 300,
    deliveryFee: 0,
    tax: 15,
    total: 315,
    itemCount: 1,
    freeDeliveryThreshold: 499,
    amountForFreeDelivery: 199,
  },
  deliveryAddress: {
    id: 'a-1',
    label: 'Home',
    street: '100ft Road Indiranagar',
    city: 'Bengaluru',
    state: 'KA',
    zipCode: '560038',
  },
  paymentMethod: 'upi',
  status: 'preparing',
  deliveryPartnerId: 'p-busy',
  deliveryPartnerName: 'Busy Rider',
  restaurantCoords: { lat: 12.9784, lng: 77.6408 },
  customerCoords: { lat: 12.962, lng: 77.652 },
  estimatedDelivery: '25 min',
  createdAt: '30 Dec',
};

describe('Delivery Partner Auto-Assignment, Route Matching & ETA Helpers', () => {
  it('picks the highest-rated available partner with lowest active load', () => {
    const picked = pickAvailableDeliveryPartner(partners);
    expect(picked?.id).toBe('p-avail-high');
  });

  it('never assigns busy or offline partners when selecting a fresh rider', () => {
    expect(pickAvailableDeliveryPartner(partners.slice(0, 2))).toBeNull();
    expect(pickAvailableDeliveryPartner([partners[0]])).toBeNull();

    const second = pickAvailableDeliveryPartner(
      partners,
      new Set(['p-avail-high'])
    );
    expect(second?.id).toBe('p-avail-low');
  });

  it('reuses the same partner for the SAME route and assigns a DIFFERENT partner for DIFFERENT routes', () => {
    const sameWay = {
      restaurantName: 'Spice Route Kitchen',
      restaurantCoords: { lat: 12.9784, lng: 77.6408 },
      customerCoords: { lat: 12.96, lng: 77.654 },
      zipCode: '560038',
    };
    const differentWay = {
      restaurantName: 'Whitefield Cafe',
      restaurantCoords: { lat: 12.9698, lng: 77.7499 },
      customerCoords: { lat: 12.912, lng: 77.644 },
      zipCode: '560102',
    };

    expect(
      isSameDeliveryRoute(
        {
          restaurantName: 'Spice Route Kitchen',
          restaurantCoords: activeOrderIndiranagar.restaurantCoords,
          customerCoords: activeOrderIndiranagar.customerCoords,
          zipCode: '560038',
        },
        sameWay
      )
    ).toBe(true);

    expect(
      isSameDeliveryRoute(
        {
          restaurantName: 'Spice Route Kitchen',
          restaurantCoords: activeOrderIndiranagar.restaurantCoords,
          customerCoords: activeOrderIndiranagar.customerCoords,
          zipCode: '560038',
        },
        differentWay
      )
    ).toBe(false);

    // Same way -> reuse busy rider!
    const batched = pickPartnerForRoute(
      partners,
      [activeOrderIndiranagar],
      sameWay
    );
    expect(batched?.partner.id).toBe('p-busy');
    expect(batched?.reason).toBe('same-route');
    expect(batched?.batchedWithOrderId).toBe('FD-ROUTE-1');

    // Different way -> assign a different available rider!
    const separate = pickPartnerForRoute(
      partners,
      [activeOrderIndiranagar],
      differentWay
    );
    expect(separate?.partner.id).toBe('p-avail-high');
    expect(separate?.reason).toBe('new-route');

    // Different way when NO available rider remains -> null (never double-book across routes!)
    const noneLeft = pickPartnerForRoute(
      partners.slice(0, 2),
      [activeOrderIndiranagar],
      differentWay
    );
    expect(noneLeft).toBeNull();
  });

  it('computes live ETA countdown and delayed states', () => {
    const now = Date.parse('2026-12-30T10:00:00Z');
    const future = new Date(now + 15 * 60000).toISOString();
    const past = new Date(now - 5 * 60000).toISOString();

    const onTime = getEtaCountdown(
      { status: 'preparing', expectedDeliveryAt: future, estimatedDelivery: '20–25 min' },
      now
    );
    expect(onTime.isDelayed).toBe(false);
    expect(onTime.minutesRemaining).toBe(15);

    const delayed = getEtaCountdown(
      { status: 'out-for-delivery', expectedDeliveryAt: past, estimatedDelivery: '20–25 min' },
      now
    );
    expect(delayed.isDelayed).toBe(true);

    const delivered = getEtaCountdown(
      { status: 'delivered', expectedDeliveryAt: past, estimatedDelivery: '20–25 min' },
      now
    );
    expect(delivered.label).toBe('Delivered');
  });

  it('generates deterministic separated coordinates for route tracking', () => {
    const a = buildRouteCoordinates('FD-2026-001');
    const b = buildRouteCoordinates('FD-2026-001');
    expect(a).toEqual(b);
    expect(a.restaurantCoords.lat).not.toBe(a.customerCoords.lat);
    expect(a.restaurantCoords.lng).not.toBe(a.customerCoords.lng);
  });
});
