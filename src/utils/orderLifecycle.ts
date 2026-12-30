import type { Order, OrderStatus } from '../types';

const STATUS_RANK: Record<OrderStatus, number> = {
  confirmed: 0,
  preparing: 1,
  'out-for-delivery': 2,
  delivered: 3,
  cancelled: 4,
};

export type DeliveryMilestoneId =
  | 'reached-restaurant'
  | 'packed-fresh'
  | 'on-the-way'
  | 'arriving-soon'
  | 'delivered';

export interface DeliveryMilestone {
  id: DeliveryMilestoneId;
  /** Fraction of total delivery window (based on a 30-min reference schedule). */
  atFraction: number;
  status: OrderStatus;
}

/**
 * 30-minute reference delivery timeline (scales proportionally for any ETA):
 * - 0 min  (0.00): Partner assigned at order placement
 * - 5 min  (5/30): Partner reached the restaurant -> status: preparing
 * - 12 min (12/30): Order packed to keep food fresh -> status: preparing
 * - 15 min (15/30): Partner on the way -> status: out-for-delivery
 * - 25 min (25/30): Arriving within 5 minutes -> status: out-for-delivery
 * - 30 min (1.00): Delivered & partner released -> status: delivered
 */
export const DELIVERY_MILESTONES: DeliveryMilestone[] = [
  { id: 'reached-restaurant', atFraction: 5 / 30, status: 'preparing' },
  { id: 'packed-fresh', atFraction: 12 / 30, status: 'preparing' },
  { id: 'on-the-way', atFraction: 15 / 30, status: 'out-for-delivery' },
  { id: 'arriving-soon', atFraction: 25 / 30, status: 'out-for-delivery' },
  { id: 'delivered', atFraction: 1, status: 'delivered' },
];

export function getOrderTiming(
  order: Pick<Order, 'expectedDeliveryAt' | 'etaMinutes'>,
  nowMs: number = Date.now()
): {
  startMs: number;
  endMs: number;
  totalDurationMs: number;
  remainingMs: number;
  elapsedFraction: number;
} | null {
  if (!order.expectedDeliveryAt) return null;
  const endMs = Date.parse(order.expectedDeliveryAt);
  if (Number.isNaN(endMs)) return null;

  const totalDurationMs = Math.max(60000, (order.etaMinutes ?? 30) * 60000);
  const startMs = endMs - totalDurationMs;
  const remainingMs = Math.max(0, endMs - nowMs);
  const elapsedFraction = Math.min(
    1,
    Math.max(0, (nowMs - startMs) / totalDurationMs)
  );

  return { startMs, endMs, totalDurationMs, remainingMs, elapsedFraction };
}

export function getDueMilestones(
  order: Pick<Order, 'status' | 'expectedDeliveryAt' | 'etaMinutes' | 'notifiedMilestones'>,
  nowMs: number = Date.now()
): DeliveryMilestone[] {
  if (order.status === 'delivered' || order.status === 'cancelled') {
    return [];
  }
  const timing = getOrderTiming(order, nowMs);
  if (!timing) return [];

  const alreadySent = new Set(order.notifiedMilestones ?? []);
  return DELIVERY_MILESTONES.filter(
    (milestone) =>
      timing.elapsedFraction >= milestone.atFraction &&
      !alreadySent.has(milestone.id)
  );
}

/**
 * Computes the expected monotonic delivery status for an active order based on
 * its elapsed time window. Never regresses manually advanced or terminal orders.
 */
export function computeExpectedOrderStatus(
  order: Pick<Order, 'status' | 'expectedDeliveryAt' | 'etaMinutes'>,
  nowMs: number = Date.now()
): OrderStatus {
  if (order.status === 'delivered' || order.status === 'cancelled') {
    return order.status;
  }
  const timing = getOrderTiming(order, nowMs);
  if (!timing) return order.status;

  let target: OrderStatus = 'confirmed';
  for (const milestone of DELIVERY_MILESTONES) {
    if (timing.elapsedFraction >= milestone.atFraction) {
      if (STATUS_RANK[milestone.status] > STATUS_RANK[target]) {
        target = milestone.status;
      }
    }
  }

  return STATUS_RANK[target] > STATUS_RANK[order.status]
    ? target
    : order.status;
}

export function formatCountdownClock(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}
