import type { Order } from '../types';
import type { DeliveryPartner } from '../types/admin.types';

export interface RouteDescriptor {
  restaurantName: string;
  restaurantCoords?: { lat: number; lng: number };
  customerCoords?: { lat: number; lng: number };
  zipCode: string;
}

export interface PartnerAssignmentResult {
  partner: DeliveryPartner;
  reason: 'same-route' | 'new-route';
  batchedWithOrderId?: string;
}

const MAX_ORDERS_PER_PARTNER = 2;

export function toRouteDescriptor(order: Order): RouteDescriptor {
  return {
    restaurantName: order.items[0]?.food.restaurantName ?? '',
    restaurantCoords: order.restaurantCoords,
    customerCoords: order.customerCoords,
    zipCode: (order.deliveryAddress.zipCode ?? '').trim(),
  };
}

export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function headingCosineSimilarity(
  aStart: { lat: number; lng: number },
  aEnd: { lat: number; lng: number },
  bStart: { lat: number; lng: number },
  bEnd: { lat: number; lng: number }
): number {
  const ax = aEnd.lng - aStart.lng;
  const ay = aEnd.lat - aStart.lat;
  const bx = bEnd.lng - bStart.lng;
  const by = bEnd.lat - bStart.lat;
  const magA = Math.hypot(ax, ay);
  const magB = Math.hypot(bx, by);
  if (magA === 0 || magB === 0) return 0;
  return (ax * bx + ay * by) / (magA * magB);
}

/**
 * Determines whether two orders travel along the SAME route/corridor so a
 * single delivery partner can safely carry both:
 * - Same restaurant OR pickups within 1.8 km, AND
 * - Same PIN code OR drop-offs within 1.8 km (or within 2.5 km while heading
 *   in the same direction, cosine similarity >= 0.80).
 * Different PIN codes / distant drop-offs / opposite headings -> false.
 */
export function isSameDeliveryRoute(
  a: RouteDescriptor,
  b: RouteDescriptor
): boolean {
  const sameRestaurant =
    Boolean(a.restaurantName) &&
    a.restaurantName.trim().toLowerCase() ===
      b.restaurantName.trim().toLowerCase();
  const samePin =
    Boolean(a.zipCode) && a.zipCode.trim() === b.zipCode.trim();

  if (
    a.restaurantCoords &&
    a.customerCoords &&
    b.restaurantCoords &&
    b.customerCoords
  ) {
    const pickupKm = haversineKm(a.restaurantCoords, b.restaurantCoords);
    const dropKm = haversineKm(a.customerCoords, b.customerCoords);
    const headingMatch = headingCosineSimilarity(
      a.restaurantCoords,
      a.customerCoords,
      b.restaurantCoords,
      b.customerCoords
    );

    const pickupClose = sameRestaurant || pickupKm <= 1.8;
    const dropSameWay =
      (samePin && dropKm <= 2.5) ||
      dropKm <= 1.8 ||
      (dropKm <= 2.5 && headingMatch >= 0.8);

    return pickupClose && dropSameWay && headingMatch >= 0.5;
  }

  return sameRestaurant && samePin;
}

/**
 * Route-aware delivery partner selection:
 * 1. If an online partner is already carrying active order(s) (fewer than
 *    `maxBatchSize`) and EVERY active order they hold is on the SAME route as
 *    `candidateRoute`, reuse that partner (`reason: 'same-route'`).
 * 2. Otherwise, pick a strictly AVAILABLE partner (`status === 'available'`,
 *    `activeOrdersCount === 0`, not in `excludePartnerIds`) (`reason: 'new-route'`).
 * 3. Returns null when no partner is available for a different route.
 */
export function pickPartnerForRoute(
  partners: DeliveryPartner[],
  activeOrders: Order[],
  candidateRoute: RouteDescriptor,
  excludePartnerIds?: ReadonlySet<string>,
  maxBatchSize: number = MAX_ORDERS_PER_PARTNER
): PartnerAssignmentResult | null {
  const activeOnly = activeOrders.filter(
    (ord) => ord.status !== 'delivered' && ord.status !== 'cancelled'
  );

  // 1. Check if an active partner is already heading the exact same way
  for (const partner of partners) {
    if (partner.status === 'offline') continue;
    if (excludePartnerIds && excludePartnerIds.has(partner.id)) continue;

    const heldOrders = activeOnly.filter(
      (ord) => ord.deliveryPartnerId === partner.id
    );
    if (heldOrders.length === 0 || heldOrders.length >= maxBatchSize) continue;

    const allSameWay = heldOrders.every((ord) =>
      isSameDeliveryRoute(toRouteDescriptor(ord), candidateRoute)
    );
    if (allSameWay) {
      return {
        partner,
        reason: 'same-route',
        batchedWithOrderId: heldOrders[0].id,
      };
    }
  }

  // 2. Different route -> assign a strictly available separate partner
  const fresh = pickAvailableDeliveryPartner(partners, excludePartnerIds);
  if (!fresh) return null;
  return { partner: fresh, reason: 'new-route' };
}

/**
 * Selects a strictly AVAILABLE delivery partner for an order.
 * Never assigns 'offline' or already-'on-delivery' partners.
 */
export function pickAvailableDeliveryPartner(
  partners: DeliveryPartner[],
  excludePartnerIds?: ReadonlySet<string>
): DeliveryPartner | null {
  const available = partners.filter(
    (p) =>
      p.status === 'available' &&
      p.activeOrdersCount === 0 &&
      !(excludePartnerIds && excludePartnerIds.has(p.id))
  );

  if (available.length === 0) return null;

  return [...available].sort((a, b) => {
    if (b.rating !== a.rating) {
      return b.rating - a.rating;
    }
    if (a.averageDeliveryMinutes !== b.averageDeliveryMinutes) {
      return a.averageDeliveryMinutes - b.averageDeliveryMinutes;
    }
    return a.completedDeliveries - b.completedDeliveries;
  })[0];
}

export function formatExpectedTime(isoTimestamp?: string): string {
  if (!isoTimestamp) return '';
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export interface EtaCountdown {
  label: string;
  isDelayed: boolean;
  minutesRemaining: number;
}

export function getEtaCountdown(
  order: Pick<Order, 'status' | 'expectedDeliveryAt' | 'estimatedDelivery'>,
  nowMs: number = Date.now()
): EtaCountdown {
  if (order.status === 'delivered') {
    return { label: 'Delivered', isDelayed: false, minutesRemaining: 0 };
  }
  if (order.status === 'cancelled') {
    return { label: 'Order cancelled', isDelayed: false, minutesRemaining: 0 };
  }
  if (!order.expectedDeliveryAt) {
    return {
      label: `ETA: ${order.estimatedDelivery}`,
      isDelayed: false,
      minutesRemaining: 25,
    };
  }
  const targetMs = Date.parse(order.expectedDeliveryAt);
  if (Number.isNaN(targetMs)) {
    return {
      label: `ETA: ${order.estimatedDelivery}`,
      isDelayed: false,
      minutesRemaining: 25,
    };
  }

  const diffMin = Math.ceil((targetMs - nowMs) / 60000);
  if (diffMin <= 0) {
    return {
      label: 'Arriving any moment (slightly behind schedule)',
      isDelayed: true,
      minutesRemaining: 0,
    };
  }
  return {
    label: `Arriving in ${diffMin} min (by ${formatExpectedTime(order.expectedDeliveryAt)})`,
    isDelayed: false,
    minutesRemaining: diffMin,
  };
}

/**
 * Generates realistic Bengaluru route endpoints (~2–4 km apart) so every order
 * displays a crisp live tracking route even when GPS coords weren't pinned.
 */
export function buildRouteCoordinates(seed: string): {
  restaurantCoords: { lat: number; lng: number };
  customerCoords: { lat: number; lng: number };
} {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 10000;
  }
  const restLat = 12.968 + (hash % 18) * 0.0012;
  const restLng = 77.612 + ((hash >> 3) % 18) * 0.0014;
  const custLat = restLat - 0.016 - (hash % 9) * 0.0011;
  const custLng = restLng + 0.014 + ((hash >> 2) % 9) * 0.0012;

  return {
    restaurantCoords: { lat: Number(restLat.toFixed(5)), lng: Number(restLng.toFixed(5)) },
    customerCoords: { lat: Number(custLat.toFixed(5)), lng: Number(custLng.toFixed(5)) },
  };
}
