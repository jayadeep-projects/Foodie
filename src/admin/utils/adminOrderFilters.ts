import type { OrderStatus } from '../../types';
import type { AdminOrderView, PaymentStatus } from '../../types/admin.types';

export type OrderStatusFilter = 'all' | OrderStatus;
export type PaymentStatusFilter = 'all' | PaymentStatus;
export type OrderDatePreset = 'all' | 'today' | 'last-7-days' | 'last-30-days';

export interface OrderFilterCriteria {
  query: string;
  orderStatus: OrderStatusFilter;
  paymentStatus: PaymentStatusFilter;
  datePreset: OrderDatePreset;
  exactDate: string;
  referenceDateIso?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
}

function daysBetweenIso(laterIso: string, earlierIso: string): number {
  const later = Date.parse(`${laterIso}T00:00:00Z`);
  const earlier = Date.parse(`${earlierIso}T00:00:00Z`);
  if (Number.isNaN(later) || Number.isNaN(earlier)) return Number.POSITIVE_INFINITY;
  return Math.floor((later - earlier) / 86400000);
}

export function filterAdminOrders(
  orders: AdminOrderView[],
  criteria: OrderFilterCriteria
): AdminOrderView[] {
  const q = criteria.query.trim().toLowerCase();
  const refIso = criteria.referenceDateIso ?? new Date().toISOString().slice(0, 10);

  return orders.filter((order) => {
    if (criteria.orderStatus !== 'all' && order.orderStatus !== criteria.orderStatus) {
      return false;
    }
    if (
      criteria.paymentStatus !== 'all' &&
      order.paymentStatus !== criteria.paymentStatus
    ) {
      return false;
    }
    if (criteria.exactDate && order.isoDate !== criteria.exactDate) {
      return false;
    }
    if (!criteria.exactDate && criteria.datePreset !== 'all') {
      const diffDays = daysBetweenIso(refIso, order.isoDate);
      if (criteria.datePreset === 'today' && diffDays !== 0) return false;
      if (criteria.datePreset === 'last-7-days' && (diffDays < 0 || diffDays > 6)) {
        return false;
      }
      if (criteria.datePreset === 'last-30-days' && (diffDays < 0 || diffDays > 29)) {
        return false;
      }
    }
    if (q) {
      const haystack = [
        order.id,
        order.customerName,
        order.customerEmail,
        order.restaurantName,
        order.itemsSummary,
        order.deliveryPartnerName ?? '',
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function paginateItems<T>(
  items: T[],
  requestedPage: number,
  pageSize: number
): PaginatedResult<T> {
  const safePageSize = Math.max(1, pageSize);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const page = Math.min(Math.max(1, requestedPage), totalPages);
  const start = (page - 1) * safePageSize;
  const sliced = items.slice(start, start + safePageSize);

  return {
    items: sliced,
    page,
    pageSize: safePageSize,
    totalItems,
    totalPages,
    startIndex: totalItems === 0 ? 0 : start + 1,
    endIndex: Math.min(start + safePageSize, totalItems),
  };
}
