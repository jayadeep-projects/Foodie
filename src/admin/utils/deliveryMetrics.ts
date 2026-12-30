import type { AdminOrderView, DeliveryPartner } from '../../types/admin.types';

export interface DeliveryMetrics {
  totalPartners: number;
  availablePartners: number;
  activeDeliveries: number;
  completedDeliveries: number;
  delayedDeliveries: number;
  averageDeliveryMinutes: number;
  successRatePercent: number | null;
  averageRating: number | null;
}

export function computeDeliveryMetrics(
  partners: DeliveryPartner[],
  orders: AdminOrderView[]
): DeliveryMetrics {
  const totalPartners = partners.length;
  const availablePartners = partners.filter(
    (partner) => partner.status === 'available'
  ).length;

  const liveActive = orders.filter(
    (order) => order.orderStatus === 'out-for-delivery'
  ).length;
  const liveDelivered = orders.filter(
    (order) => order.orderStatus === 'delivered'
  ).length;

  const partnerActive = partners.reduce(
    (acc, p) => acc + p.activeOrdersCount,
    0
  );
  const partnerCompleted = partners.reduce(
    (acc, p) => acc + p.completedDeliveries,
    0
  );
  const delayedDeliveries = partners.reduce(
    (acc, p) => acc + p.delayedDeliveries,
    0
  );

  const completedDeliveries = partnerCompleted + liveDelivered;
  const activeDeliveries = Math.max(partnerActive, liveActive);

  const timedPartners = partners.filter((p) => p.averageDeliveryMinutes > 0);
  const averageDeliveryMinutes =
    timedPartners.length > 0
      ? Math.round(
          timedPartners.reduce((acc, p) => acc + p.averageDeliveryMinutes, 0) /
            timedPartners.length
        )
      : 0;

  const totalAttempts = completedDeliveries + delayedDeliveries;
  const successRatePercent =
    totalAttempts > 0
      ? Math.round((completedDeliveries / totalAttempts) * 100)
      : null;

  const ratedPartners = partners.filter((p) => p.rating > 0);
  const averageRating =
    ratedPartners.length > 0
      ? Number(
          (
            ratedPartners.reduce((acc, p) => acc + p.rating, 0) /
            ratedPartners.length
          ).toFixed(1)
        )
      : null;

  return {
    totalPartners,
    availablePartners,
    activeDeliveries,
    completedDeliveries,
    delayedDeliveries,
    averageDeliveryMinutes,
    successRatePercent,
    averageRating,
  };
}
