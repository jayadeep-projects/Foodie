import { useEffect, useRef } from 'react';
import { useDelivery } from '../context/DeliveryContext';
import { useNotifications } from '../context/NotificationsContext';
import { useOrders } from '../context/OrdersContext';
import {
  buildRouteCoordinates,
  isSameDeliveryRoute,
  toRouteDescriptor,
} from '../utils/deliveryAssignment';
import {
  computeExpectedOrderStatus,
  getDueMilestones,
} from '../utils/orderLifecycle';

interface OrderLifecycleManagerProps {
  onNotify?: (message: string) => void;
}

/**
 * Headless real-time order tracker & notification scheduler.
 *
 * 1. Enforces **strictly unique partner assignment**: no delivery partner is
 *    ever assigned to two active orders at different locations at the same time.
 *    If any pre-existing orders share a partner from an earlier run, duplicates
 *    are automatically reassigned to a different available partner.
 * 2. Backfills older active orders missing partner details or live ETA timers.
 * 3. Fires deduplicated milestone notifications to both Customer and Admin:
 *    - 5 min:  Partner reached the restaurant (`preparing`)
 *    - 12 min: Order packed neatly to keep food fresh (`preparing`)
 *    - 15 min: Partner on the way (`out-for-delivery`)
 *    - 25 min: Arriving within 5 minutes (`out-for-delivery`)
 *    - 30 min: Delivered & partner released as `available` (`delivered`)
 */
export function OrderLifecycleManager({ onNotify }: OrderLifecycleManagerProps) {
  const { orders, updateOrder } = useOrders();
  const { partners, assignPartnerForRoute, releasePartner } = useDelivery();
  const { pushNotification } = useNotifications();

  const latestOrdersRef = useRef(orders);
  const latestPartnersRef = useRef(partners);
  const assignRouteRef = useRef(assignPartnerForRoute);
  const firedRef = useRef<Set<string>>(new Set());

  latestOrdersRef.current = orders;
  latestPartnersRef.current = partners;
  assignRouteRef.current = assignPartnerForRoute;

  useEffect(() => {
    const evaluateOrders = () => {
      const nowMs = Date.now();
      const currentOrders = latestOrdersRef.current;

      // Track active orders claimed per partner so same-route batching is allowed
      // while DIFFERENT-route sharing is strictly reassigned to another partner.
      const claimedOrdersByPartner = new Map<string, typeof currentOrders>();
      const workingOrders = [...currentOrders];

      for (const order of currentOrders) {
        if (order.status === 'delivered' || order.status === 'cancelled') {
          continue;
        }

        const partnerId = order.deliveryPartnerId;
        const heldByPartner = partnerId
          ? claimedOrdersByPartner.get(partnerId) ?? []
          : [];
        const isDifferentRouteConflict =
          Boolean(partnerId) &&
          heldByPartner.length > 0 &&
          (heldByPartner.length >= 2 ||
            !heldByPartner.every((other) =>
              isSameDeliveryRoute(
                toRouteDescriptor(other),
                toRouteDescriptor(order)
              )
            ));

        if (partnerId && !isDifferentRouteConflict) {
          claimedOrdersByPartner.set(partnerId, [...heldByPartner, order]);
        }

        // 1. Backfill missing partner/ETA OR reassign conflicting different-route partner
        const missingPartner =
          !order.deliveryPartnerName || isDifferentRouteConflict;
        const missingEta = !order.expectedDeliveryAt || !order.etaMinutes;
        const missingCoords = !order.restaurantCoords || !order.customerCoords;

        if (missingPartner || missingEta || missingCoords) {
          const actionKey = isDifferentRouteConflict
            ? `reassign:${order.id}:${order.deliveryPartnerId}`
            : `backfill:${order.id}`;

          if (!firedRef.current.has(actionKey)) {
            firedRef.current.add(actionKey);

            const coords =
              order.restaurantCoords && order.customerCoords
                ? {
                    restaurantCoords: order.restaurantCoords,
                    customerCoords: order.customerCoords,
                  }
                : buildRouteCoordinates(order.id);

            const excludeSet = new Set<string>(
              isDifferentRouteConflict && partnerId ? [partnerId] : []
            );

            const assignment = missingPartner
              ? assignRouteRef.current(
                  workingOrders.filter((w) => w.id !== order.id),
                  {
                    restaurantName: order.items[0]?.food.restaurantName ?? '',
                    restaurantCoords: coords.restaurantCoords,
                    customerCoords: coords.customerCoords,
                    zipCode: order.deliveryAddress.zipCode,
                  },
                  excludeSet
                )
              : null;
            const assigned = assignment?.partner ?? null;

            if (assigned) {
              const existingList =
                claimedOrdersByPartner.get(assigned.id) ?? [];
              claimedOrdersByPartner.set(assigned.id, [...existingList, order]);
            }

            const etaMinutes =
              order.etaMinutes ?? assigned?.averageDeliveryMinutes ?? 30;
            const normalizedEta = Math.max(15, etaMinutes);
            const expectedDeliveryAt =
              order.expectedDeliveryAt ??
              new Date(nowMs + normalizedEta * 60000).toISOString();
            const estimatedDelivery =
              order.estimatedDelivery ||
              `${Math.max(15, normalizedEta - 3)}–${normalizedEta + 2} min`;

            const nextPartnerId = assigned
              ? assigned.id
              : isDifferentRouteConflict
              ? undefined
              : order.deliveryPartnerId;
            const nextPartnerName = assigned
              ? assigned.fullName
              : isDifferentRouteConflict
              ? undefined
              : order.deliveryPartnerName;
            const nextPartnerPhone = assigned
              ? assigned.phone
              : isDifferentRouteConflict
              ? undefined
              : order.deliveryPartnerPhone;
            const nextPartnerVehicle = assigned
              ? assigned.vehicle
              : isDifferentRouteConflict
              ? undefined
              : order.deliveryPartnerVehicle;
            const nextPartnerRating = assigned
              ? assigned.rating
              : isDifferentRouteConflict
              ? undefined
              : order.deliveryPartnerRating;

            updateOrder(order.id, {
              deliveryPartnerId: nextPartnerId,
              deliveryPartnerName: nextPartnerName,
              deliveryPartnerPhone: nextPartnerPhone,
              deliveryPartnerVehicle: nextPartnerVehicle,
              deliveryPartnerRating: nextPartnerRating,
              etaMinutes: normalizedEta,
              expectedDeliveryAt,
              estimatedDelivery,
              restaurantCoords: coords.restaurantCoords,
              customerCoords: coords.customerCoords,
            });

            if (assigned) {
              const remainingAvail = latestPartnersRef.current.filter(
                (p) =>
                  p.status === 'available' &&
                  !claimedOrdersByPartner.has(p.id)
              ).length;

              pushNotification({
                audience: 'customer',
                kind: 'delivery',
                orderId: order.id,
                recipientUserId: order.userId,
                recipientEmail: order.customerEmail,
                title: isDifferentRouteConflict
                  ? `Delivery Partner Reassigned · ${order.id}`
                  : `Partner Assigned · ${order.id}`,
                message:
                  assignment?.reason === 'same-route'
                    ? `${assigned.fullName} (${assigned.phone}) is already heading your way and will deliver your order within ${normalizedEta} mins.`
                    : `${assigned.fullName} (${assigned.phone}) is assigned to your route and will deliver within ${normalizedEta} mins.`,
              });
              pushNotification({
                audience: 'admin',
                kind: 'delivery',
                orderId: order.id,
                title: isDifferentRouteConflict
                  ? `Reassigned Different Route · ${order.id}`
                  : assignment?.reason === 'same-route'
                  ? `Same-Route Batch · ${order.id}`
                  : `Partner Assigned · ${order.id}`,
                message:
                  assignment?.reason === 'same-route'
                    ? `${assigned.fullName} batched with ${assignment.batchedWithOrderId} (same route).`
                    : `${assigned.fullName} assigned to ${order.id} (${remainingAvail} partners still available).`,
              });
              if (onNotify) {
                onNotify(`${assigned.fullName} assigned to order ${order.id}!`);
              }
            }
          }
          continue;
        }

        // 2. Evaluate all elapsed milestones (5m, 12m, 15m, 25m, 30m)
        const due = getDueMilestones(order, nowMs).filter(
          (m) => !firedRef.current.has(`${order.id}:${m.id}`)
        );
        if (due.length === 0) continue;

        const nextStatus = computeExpectedOrderStatus(order, nowMs);
        const newSentList = [
          ...(order.notifiedMilestones ?? []),
          ...due.map((m) => m.id),
        ];

        const partnerLabel = order.deliveryPartnerName ?? 'your delivery partner';
        const partnerPhoneText = order.deliveryPartnerPhone
          ? ` (${order.deliveryPartnerPhone})`
          : '';
        const restaurantName =
          order.items[0]?.food.restaurantName ?? 'the restaurant';

        let deliveredNow = false;

        for (const milestone of due) {
          firedRef.current.add(`${order.id}:${milestone.id}`);

          if (milestone.id === 'reached-restaurant') {
            pushNotification({
              audience: 'customer',
              kind: 'delivery',
              orderId: order.id,
              recipientUserId: order.userId,
              recipientEmail: order.customerEmail,
              title: `Partner Reached Restaurant`,
              message: `${partnerLabel}${partnerPhoneText} has reached ${restaurantName} to pick up order ${order.id}.`,
            });
            pushNotification({
              audience: 'admin',
              kind: 'order',
              orderId: order.id,
              title: `Order ${order.id} · At Restaurant`,
              message: `${partnerLabel} reached ${restaurantName}. Order moving to Preparing.`,
            });
            continue;
          }

          if (milestone.id === 'packed-fresh') {
            pushNotification({
              audience: 'customer',
              kind: 'order',
              orderId: order.id,
              recipientUserId: order.userId,
              recipientEmail: order.customerEmail,
              title: `Order Packed & Kept Fresh`,
              message: `Order ${order.id} is packed with extra care to keep your food fresh and hot! It will be delivered by ${partnerLabel}${partnerPhoneText}.`,
            });
            pushNotification({
              audience: 'admin',
              kind: 'order',
              orderId: order.id,
              title: `Order ${order.id} Packed`,
              message: `Freshly packed at ${restaurantName}, awaiting handoff to ${partnerLabel}.`,
            });
            continue;
          }

          if (milestone.id === 'on-the-way') {
            pushNotification({
              audience: 'customer',
              kind: 'delivery',
              orderId: order.id,
              recipientUserId: order.userId,
              recipientEmail: order.customerEmail,
              title: `Partner On the Way!`,
              message: `${partnerLabel}${partnerPhoneText} is on the way with your freshly packed order ${order.id}. Track live on the map.`,
            });
            pushNotification({
              audience: 'admin',
              kind: 'delivery',
              orderId: order.id,
              title: `Order ${order.id} Out for Delivery`,
              message: `${partnerLabel} is en route to customer location.`,
            });
            if (onNotify) {
              onNotify(`Order ${order.id} is on the way with ${partnerLabel}!`);
            }
            continue;
          }

          if (milestone.id === 'arriving-soon') {
            pushNotification({
              audience: 'customer',
              kind: 'eta',
              orderId: order.id,
              recipientUserId: order.userId,
              recipientEmail: order.customerEmail,
              title: `Arriving Within 5 Minutes!`,
              message: `Your food will be delivered by ${partnerLabel}${partnerPhoneText} to your location within 5 minutes.`,
            });
            pushNotification({
              audience: 'admin',
              kind: 'eta',
              orderId: order.id,
              title: `Order ${order.id} Almost Delivered`,
              message: `${partnerLabel} is less than 5 minutes from drop-off.`,
            });
            if (onNotify) {
              onNotify(`Order ${order.id} arriving within 5 minutes!`);
            }
            continue;
          }

          if (milestone.id === 'delivered') {
            deliveredNow = true;
            const otherAvailable = latestPartnersRef.current.filter(
              (p) => p.status === 'available' && p.id !== order.deliveryPartnerId
            ).length;
            const availableAfter = order.deliveryPartnerId
              ? otherAvailable + 1
              : otherAvailable;

            pushNotification({
              audience: 'customer',
              kind: 'delivery',
              orderId: order.id,
              recipientUserId: order.userId,
              recipientEmail: order.customerEmail,
              title: `Order ${order.id} Delivered!`,
              message: `Your fresh food has been delivered by ${partnerLabel}${partnerPhoneText}. Enjoy your meal!`,
            });
            pushNotification({
              audience: 'admin',
              kind: 'delivery',
              orderId: order.id,
              title: `Delivered · ${partnerLabel} Now Available`,
              message: `Order ${order.id} delivered! ${partnerLabel} is now available (${availableAfter} partners available).`,
            });
            if (onNotify) {
              onNotify(
                `Order ${order.id} delivered by ${partnerLabel}! Partner is now available.`
              );
            }
          }
        }

        if (deliveredNow) {
          releasePartner(order.deliveryPartnerId, true);
        }

        updateOrder(order.id, {
          status: nextStatus,
          notifiedMilestones: newSentList,
          paymentStatus:
            deliveredNow &&
            order.paymentMethod === 'cod' &&
            order.paymentStatus === 'pending'
              ? 'paid'
              : order.paymentStatus,
        });
      }
    };

    evaluateOrders();
    const interval = window.setInterval(evaluateOrders, 1000);
    return () => window.clearInterval(interval);
  }, [updateOrder, releasePartner, pushNotification, onNotify]);

  return null;
}
