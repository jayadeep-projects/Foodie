import type { Order, OrderStatus } from '../../types';
import type {
  AdminOrderView,
  DeliveryPartner,
  Review,
} from '../../types/admin.types';
import { PLATFORM_COMMISSION_RATE } from '../data/adminMockData';

export interface DashboardMetrics {
  grossRevenue: number;
  netPlatformRevenue: number;
  refundedAmount: number;
  totalOrders: number;
  averageOrderValue: number;
  averageDeliveryRating: number;
  availablePartners: number;
  totalPartners: number;
  statusCounts: Record<OrderStatus, number>;
  topRestaurants: { name: string; orders: number; revenue: number }[];
}

export function mapLiveOrderToAdminView(
  order: Order,
  fallbackCustomerName = 'Customer'
): AdminOrderView {
  const firstRestaurant = order.items[0]?.food.restaurantName ?? 'Foodie Kitchen';
  const itemsSummary = order.items
    .map((item) =>
      item.quantity > 1 ? `${item.food.name} ×${item.quantity}` : item.food.name
    )
    .join(', ');

  return {
    id: order.id,
    customerName: order.customerName ?? fallbackCustomerName,
    customerEmail:
      order.customerEmail ??
      (order.userId === 'guest-demo' ? 'guest@foodie.local' : order.userId),
    restaurantName: firstRestaurant,
    itemsSummary: itemsSummary || 'Assorted items',
    itemCount: order.summary.itemCount,
    amount: order.summary.total,
    paymentMethod: order.paymentMethod,
    paymentStatus:
      order.paymentStatus ?? (order.paymentMethod === 'cod' ? 'pending' : 'paid'),
    orderStatus: order.status,
    deliveryPartnerName: order.deliveryPartnerName,
    cancellationReason: order.cancellationReason,
    createdAt: order.createdAt,
    isoDate: order.isoDate ?? new Date().toISOString().slice(0, 10),
  };
}

export function computeDashboardMetrics(
  orders: AdminOrderView[],
  partners: DeliveryPartner[],
  _reviews?: Review[]
): DashboardMetrics {
  const statusCounts: Record<OrderStatus, number> = {
    confirmed: 0,
    preparing: 0,
    'out-for-delivery': 0,
    delivered: 0,
    cancelled: 0,
  };

  let grossRevenue = 0;
  let refundedAmount = 0;
  let paidOrdersCount = 0;
  const restaurantTotals = new Map<string, { orders: number; revenue: number }>();

  for (const order of orders) {
    statusCounts[order.orderStatus] += 1;

    if (order.orderStatus === 'cancelled') {
      if (order.paymentStatus === 'refunded') {
        refundedAmount += order.amount;
      }
      continue;
    }

    grossRevenue += order.amount;
    paidOrdersCount += 1;

    const existing = restaurantTotals.get(order.restaurantName) ?? {
      orders: 0,
      revenue: 0,
    };
    restaurantTotals.set(order.restaurantName, {
      orders: existing.orders + 1,
      revenue: existing.revenue + order.amount,
    });
  }

  const netPlatformRevenue = Math.round(
    grossRevenue * PLATFORM_COMMISSION_RATE - refundedAmount * PLATFORM_COMMISSION_RATE
  );
  const averageOrderValue =
    paidOrdersCount > 0 ? Math.round(grossRevenue / paidOrdersCount) : 0;

  const avgDeliveryRating =
    partners.length > 0
      ? Number(
          (
            partners.reduce((acc, p) => acc + p.rating, 0) / partners.length
          ).toFixed(1)
        )
      : 0;

  const availablePartners = partners.filter((p) => p.status === 'available').length;

  const topRestaurants = Array.from(restaurantTotals.entries())
    .map(([name, info]) => ({ name, orders: info.orders, revenue: info.revenue }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return {
    grossRevenue,
    netPlatformRevenue: Math.max(0, netPlatformRevenue),
    refundedAmount,
    totalOrders: orders.length,
    averageOrderValue,
    averageDeliveryRating: avgDeliveryRating,
    availablePartners,
    totalPartners: partners.length,
    statusCounts,
    topRestaurants,
  };
}

export function formatInr(value: number): string {
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}
