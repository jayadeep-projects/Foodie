import {
  ChevronLeft,
  ChevronRight,
  Eye,
  PencilLine,
  XCircle,
} from 'lucide-react';
import type { AdminOrderView } from '../../types/admin.types';
import { formatInr } from '../utils/adminMetrics';
import type { PaginatedResult } from '../utils/adminOrderFilters';
import './OrderTable.css';

interface OrderTableProps {
  pagination: PaginatedResult<AdminOrderView>;
  onPageChange: (page: number) => void;
  onView: (order: AdminOrderView) => void;
  onUpdate: (order: AdminOrderView) => void;
  onCancel: (order: AdminOrderView) => void;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function OrderTable({
  pagination,
  onPageChange,
  onView,
  onUpdate,
  onCancel,
  emptyTitle = 'No orders found',
  emptyDescription = 'Orders placed by customers will appear here.',
}: OrderTableProps) {
  const { items, page, totalPages, totalItems, startIndex, endIndex } = pagination;

  if (totalItems === 0) {
    return (
      <div className="admin-empty-state admin-empty-state--tall">
        <strong>{emptyTitle}</strong>
        <span>{emptyDescription}</span>
      </div>
    );
  }

  return (
    <div className="order-table-shell">
      <div className="admin-table-wrap">
        <table className="admin-table order-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Restaurant</th>
              <th>Food Items</th>
              <th>Amount</th>
              <th>Payment</th>
              <th>Status</th>
              <th>Date</th>
              <th>Delivery Partner</th>
              <th className="order-table__actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((order) => (
              <tr key={order.id}>
                <td>
                  <strong>{order.id}</strong>
                </td>
                <td>
                  <div className="order-table__cell-stack">
                    <strong>{order.customerName}</strong>
                    <span>{order.customerEmail}</span>
                  </div>
                </td>
                <td>{order.restaurantName}</td>
                <td>
                  <div className="order-table__items" title={order.itemsSummary}>
                    {order.itemsSummary}
                  </div>
                </td>
                <td>
                  <strong>{formatInr(order.amount)}</strong>
                </td>
                <td>
                  <div className="order-table__cell-stack">
                    <span className={`pay-pill pay-pill--${order.paymentStatus}`}>
                      {order.paymentStatus}
                    </span>
                    <span>{order.paymentMethod.toUpperCase()}</span>
                  </div>
                </td>
                <td>
                  <span className={`ord-pill ord-pill--${order.orderStatus}`}>
                    {order.orderStatus.replace(/-/g, ' ')}
                  </span>
                </td>
                <td>{order.createdAt}</td>
                <td>
                  {order.deliveryPartnerName ? (
                    order.deliveryPartnerName
                  ) : (
                    <span className="order-table__unassigned">Unassigned</span>
                  )}
                </td>
                <td className="order-table__actions-col">
                  <div className="order-table__actions">
                    <button
                      type="button"
                      className="ord-action-btn"
                      onClick={() => onView(order)}
                      title="View order details"
                      aria-label={`View ${order.id}`}
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      type="button"
                      className="ord-action-btn ord-action-btn--primary"
                      onClick={() => onUpdate(order)}
                      title="Update order status"
                      aria-label={`Update ${order.id}`}
                    >
                      <PencilLine size={15} />
                    </button>
                    {order.orderStatus !== 'cancelled' &&
                      order.orderStatus !== 'delivered' && (
                        <button
                          type="button"
                          className="ord-action-btn ord-action-btn--danger"
                          onClick={() => onCancel(order)}
                          title="Cancel order"
                          aria-label={`Cancel ${order.id}`}
                        >
                          <XCircle size={15} />
                        </button>
                      )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="order-pagination">
        <span className="order-pagination__info">
          Showing <strong>{startIndex}</strong>–<strong>{endIndex}</strong> of{' '}
          <strong>{totalItems}</strong> order{totalItems === 1 ? '' : 's'}
        </span>

        <div className="order-pagination__controls">
          <button
            type="button"
            className="page-btn"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft size={15} /> Prev
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
            (pageNum) => (
              <button
                key={pageNum}
                type="button"
                className={`page-btn page-btn--num ${
                  pageNum === page ? 'page-btn--active' : ''
                }`}
                onClick={() => onPageChange(pageNum)}
                aria-current={pageNum === page ? 'page' : undefined}
              >
                {pageNum}
              </button>
            )
          )}

          <button
            type="button"
            className="page-btn"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Next page"
          >
            Next <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
