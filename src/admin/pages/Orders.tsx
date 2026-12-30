import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Info,
  RotateCcw,
  Search,
  ShoppingBag,
  X,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDelivery } from '../../context/DeliveryContext';
import { useNotifications } from '../../context/NotificationsContext';
import { useOrders } from '../../context/OrdersContext';
import type { Order, OrderStatus } from '../../types';
import type { AdminOrderView, PaymentStatus } from '../../types/admin.types';
import { OrderTable } from '../components/OrderTable';
import { StatCard } from '../components/StatCard';
import { SEED_ADMIN_ORDERS } from '../data/adminMockData';
import { formatInr, mapLiveOrderToAdminView } from '../utils/adminMetrics';
import {
  filterAdminOrders,
  paginateItems,
} from '../utils/adminOrderFilters';
import type {
  OrderDatePreset,
  OrderStatusFilter,
  PaymentStatusFilter,
} from '../utils/adminOrderFilters';
import './Orders.css';

interface AdminOrdersProps {
  onNotify: (message: string) => void;
}

type ModalMode = 'view' | 'update' | 'cancel';

interface ActiveOrderModal {
  mode: ModalMode;
  orderView: AdminOrderView;
  rawOrder: Order | null;
}

const PAGE_SIZE = 8;

const STATUS_OPTIONS: OrderStatus[] = [
  'confirmed',
  'preparing',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

const PAYMENT_STATUS_OPTIONS: PaymentStatus[] = [
  'paid',
  'pending',
  'failed',
  'refunded',
];

const CANCEL_PRESET_REASONS = [
  'Customer requested cancellation',
  'Restaurant unable to fulfill item',
  'Delivery partner unavailable',
  'Payment verification failed',
];

export function Orders({ onNotify }: AdminOrdersProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { partners, markPartnerAssigned, releasePartner } = useDelivery();
  const { pushNotification } = useNotifications();
  const { orders: liveOrders, updateOrder } = useOrders();

  const [query, setQuery] = useState<string>(searchParams.get('q') ?? '');
  const [statusFilter, setStatusFilter] = useState<OrderStatusFilter>('all');
  const [paymentFilter, setPaymentFilter] = useState<PaymentStatusFilter>('all');
  const [datePreset, setDatePreset] = useState<OrderDatePreset>('all');
  const [exactDate, setExactDate] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [modal, setModal] = useState<ActiveOrderModal | null>(null);
  const [draftStatus, setDraftStatus] = useState<OrderStatus>('confirmed');
  const [draftPaymentStatus, setDraftPaymentStatus] =
    useState<PaymentStatus>('paid');
  const [draftPartnerId, setDraftPartnerId] = useState<string>('');
  const [cancelReason, setCancelReason] = useState<string>('');
  const [refundOnCancel, setRefundOnCancel] = useState<boolean>(true);
  const [modalError, setModalError] = useState<string>('');

  useEffect(() => {
    const urlQuery = searchParams.get('q') ?? '';
    setQuery(urlQuery);
    setCurrentPage(1);
  }, [searchParams]);

  const rawOrdersById = useMemo(() => {
    const map = new Map<string, Order>();
    for (const order of liveOrders) {
      map.set(order.id, order);
    }
    return map;
  }, [liveOrders]);

  const allOrders = useMemo<AdminOrderView[]>(() => {
    const mapped = liveOrders.map((order) =>
      mapLiveOrderToAdminView(order, user?.fullName ?? 'Customer')
    );
    return [...mapped, ...SEED_ADMIN_ORDERS];
  }, [liveOrders, user?.fullName]);

  const statusSummary = useMemo(() => {
    let active = 0;
    let delivered = 0;
    let cancelled = 0;
    for (const ord of allOrders) {
      if (ord.orderStatus === 'delivered') delivered += 1;
      else if (ord.orderStatus === 'cancelled') cancelled += 1;
      else active += 1;
    }
    return { total: allOrders.length, active, delivered, cancelled };
  }, [allOrders]);

  const filteredOrders = useMemo(
    () =>
      filterAdminOrders(allOrders, {
        query,
        orderStatus: statusFilter,
        paymentStatus: paymentFilter,
        datePreset,
        exactDate,
      }),
    [allOrders, query, statusFilter, paymentFilter, datePreset, exactDate]
  );

  const pagination = useMemo(
    () => paginateItems(filteredOrders, currentPage, PAGE_SIZE),
    [filteredOrders, currentPage]
  );

  const hasActiveFilters =
    query.trim().length > 0 ||
    statusFilter !== 'all' ||
    paymentFilter !== 'all' ||
    datePreset !== 'all' ||
    exactDate.length > 0;

  const handleResetFilters = () => {
    setQuery('');
    setStatusFilter('all');
    setPaymentFilter('all');
    setDatePreset('all');
    setExactDate('');
    setCurrentPage(1);
    if (searchParams.has('q')) {
      const next = new URLSearchParams(searchParams);
      next.delete('q');
      setSearchParams(next, { replace: true });
    }
  };

  const openModal = (mode: ModalMode, orderView: AdminOrderView) => {
    const matchedRaw = rawOrdersById.get(orderView.id) ?? null;
    setModal({
      mode,
      orderView,
      rawOrder: matchedRaw,
    });
    setDraftStatus(orderView.orderStatus);
    setDraftPaymentStatus(orderView.paymentStatus);
    setDraftPartnerId(matchedRaw?.deliveryPartnerId ?? '');
    setCancelReason(orderView.cancellationReason ?? '');
    setRefundOnCancel(orderView.paymentStatus === 'paid');
    setModalError('');
  };

  const closeModal = () => {
    setModal(null);
    setModalError('');
  };

  const handleSaveUpdate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!modal) return;
    if (!modal.rawOrder) {
      setModalError('Only live orders stored in this browser can be updated.');
      return;
    }

    const selectedPartner = partners.find((p) => p.id === draftPartnerId);
    const prevPartnerId = modal.rawOrder.deliveryPartnerId;
    const isTerminal = draftStatus === 'delivered' || draftStatus === 'cancelled';

    if (isTerminal) {
      releasePartner(selectedPartner?.id ?? prevPartnerId, draftStatus === 'delivered');
    } else if (selectedPartner) {
      markPartnerAssigned(selectedPartner.id, prevPartnerId);
    }

    updateOrder(modal.orderView.id, {
      status: draftStatus,
      paymentStatus: draftPaymentStatus,
      deliveryPartnerId: selectedPartner?.id,
      deliveryPartnerName: selectedPartner?.fullName,
      deliveryPartnerPhone: selectedPartner?.phone,
      deliveryPartnerVehicle: selectedPartner?.vehicle,
      deliveryPartnerRating: selectedPartner?.rating,
    });

    const friendlyStatus = draftStatus.replace(/-/g, ' ');
    pushNotification({
      audience: 'customer',
      kind: draftStatus === 'out-for-delivery' ? 'delivery' : 'order',
      orderId: modal.orderView.id,
      recipientUserId: modal.rawOrder.userId,
      recipientEmail: modal.rawOrder.customerEmail,
      title: `Order ${modal.orderView.id}: ${friendlyStatus.charAt(0).toUpperCase() + friendlyStatus.slice(1)}`,
      message:
        draftStatus === 'out-for-delivery' && selectedPartner
          ? `${selectedPartner.fullName} (${selectedPartner.phone}) is on the way with your food! Track live on the map.`
          : draftStatus === 'delivered'
          ? 'Your order has been delivered. Enjoy your meal!'
          : selectedPartner
          ? `Assigned partner: ${selectedPartner.fullName} (${selectedPartner.phone}).`
          : `Order status updated to ${friendlyStatus}.`,
    });

    onNotify(`Updated order ${modal.orderView.id} (${friendlyStatus}).`);
    closeModal();
  };

  const handleConfirmCancel = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!modal) return;
    const trimmedReason = cancelReason.trim();
    if (trimmedReason.length < 4) {
      setModalError('Please provide a cancellation reason (at least 4 characters).');
      return;
    }
    if (!modal.rawOrder) {
      setModalError('Only live orders stored in this browser can be cancelled.');
      return;
    }

    releasePartner(modal.rawOrder.deliveryPartnerId, false);
    updateOrder(modal.orderView.id, {
      status: 'cancelled',
      cancellationReason: trimmedReason,
      paymentStatus:
        refundOnCancel && modal.orderView.paymentStatus === 'paid'
          ? 'refunded'
          : modal.orderView.paymentStatus,
    });
    pushNotification({
      audience: 'customer',
      kind: 'alert',
      orderId: modal.orderView.id,
      recipientUserId: modal.rawOrder.userId,
      recipientEmail: modal.rawOrder.customerEmail,
      title: `Order ${modal.orderView.id} Cancelled`,
      message: `Reason: ${trimmedReason}.`,
    });
    onNotify(`Order ${modal.orderView.id} cancelled.`);
    closeModal();
  };

  return (
    <div className="admin-orders">
      <div className="admin-notice" role="note">
        <Info size={16} aria-hidden="true" />
        <span>
          <strong>Live Orders Queue:</strong> Showing{' '}
          <strong>{allOrders.length}</strong> live order
          {allOrders.length === 1 ? '' : 's'} placed in this browser (no seed
          orders loaded). Status updates and cancellations sync immediately with
          Dashboard, Revenue, and Customer Order History.
        </span>
      </div>

      {/* Mini KPI Strip */}
      <section className="admin-kpi-grid" aria-label="Order summary metrics">
        <StatCard
          title="Total Orders"
          value={statusSummary.total.toLocaleString('en-IN')}
          subtitle="All recorded orders"
          icon={<ShoppingBag size={20} />}
          tone="blue"
        />
        <StatCard
          title="In Progress"
          value={statusSummary.active.toLocaleString('en-IN')}
          subtitle="Confirmed, preparing, or on the way"
          icon={<Clock size={20} />}
          tone="orange"
        />
        <StatCard
          title="Delivered"
          value={statusSummary.delivered.toLocaleString('en-IN')}
          subtitle="Successfully fulfilled"
          icon={<CheckCircle2 size={20} />}
          tone="green"
        />
        <StatCard
          title="Cancelled"
          value={statusSummary.cancelled.toLocaleString('en-IN')}
          subtitle="Cancelled with reason logged"
          icon={<XCircle size={20} />}
          tone="rose"
        />
      </section>

      {/* Filters & Table Panel */}
      <section className="admin-panel">
        <div className="orders-toolbar">
          <div className="orders-search">
            <Search size={16} className="orders-search__icon" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search order ID, customer, restaurant, dish..."
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setCurrentPage(1);
              }}
              aria-label="Search orders"
            />
          </div>

          <div className="orders-filters">
            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as OrderStatusFilter);
                setCurrentPage(1);
              }}
              aria-label="Filter by order status"
            >
              <option value="all">All Order Statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status.replace(/-/g, ' ')}
                </option>
              ))}
            </select>

            <select
              value={paymentFilter}
              onChange={(event) => {
                setPaymentFilter(event.target.value as PaymentStatusFilter);
                setCurrentPage(1);
              }}
              aria-label="Filter by payment status"
            >
              <option value="all">All Payments</option>
              {PAYMENT_STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <select
              value={datePreset}
              onChange={(event) => {
                setDatePreset(event.target.value as OrderDatePreset);
                setExactDate('');
                setCurrentPage(1);
              }}
              aria-label="Filter by date range"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="last-7-days">Last 7 days</option>
              <option value="last-30-days">Last 30 days</option>
            </select>

            <input
              type="date"
              value={exactDate}
              onChange={(event) => {
                setExactDate(event.target.value);
                if (event.target.value) setDatePreset('all');
                setCurrentPage(1);
              }}
              aria-label="Filter by exact order date"
            />

            {hasActiveFilters && (
              <button
                type="button"
                className="orders-reset-btn"
                onClick={handleResetFilters}
              >
                <RotateCcw size={14} /> Reset
              </button>
            )}
          </div>
        </div>

        <OrderTable
          pagination={pagination}
          onPageChange={setCurrentPage}
          onView={(order) => openModal('view', order)}
          onUpdate={(order) => openModal('update', order)}
          onCancel={(order) => openModal('cancel', order)}
          emptyTitle={
            allOrders.length === 0
              ? 'No orders placed yet'
              : 'No orders match your filters'
          }
          emptyDescription={
            allOrders.length === 0
              ? 'Once a customer completes Checkout, their order will appear here for tracking and management.'
              : 'Try clearing your search term or adjusting the status, payment, or date filters.'
          }
        />
      </section>

      {/* Order View / Update / Cancel Modal */}
      {modal && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-modal-title"
          onClick={closeModal}
        >
          <div
            className="admin-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal__head">
              <div>
                <h2 id="order-modal-title">
                  {modal.mode === 'view' && `Order Details · ${modal.orderView.id}`}
                  {modal.mode === 'update' && `Update Order · ${modal.orderView.id}`}
                  {modal.mode === 'cancel' && `Cancel Order · ${modal.orderView.id}`}
                </h2>
                <p>
                  {modal.orderView.createdAt} · {modal.orderView.restaurantName}
                </p>
              </div>
              <button
                type="button"
                className="admin-modal__close"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {modal.mode === 'view' && (
              <div className="admin-modal__body">
                <div className="order-detail-grid">
                  <div>
                    <span>Customer</span>
                    <strong>{modal.orderView.customerName}</strong>
                    <small>{modal.orderView.customerEmail}</small>
                  </div>
                  <div>
                    <span>Order Status</span>
                    <strong className="capitalize">
                      {modal.orderView.orderStatus.replace(/-/g, ' ')}
                    </strong>
                  </div>
                  <div>
                    <span>Payment</span>
                    <strong className="capitalize">
                      {modal.orderView.paymentStatus} (
                      {modal.orderView.paymentMethod.toUpperCase()})
                    </strong>
                  </div>
                  <div>
                    <span>Delivery Partner</span>
                    <strong>
                      {modal.orderView.deliveryPartnerName || 'Unassigned'}
                    </strong>
                  </div>
                </div>

                {modal.rawOrder?.deliveryAddress && (
                  <div className="order-detail-box">
                    <span>Delivery Address</span>
                    <p>
                      {modal.rawOrder.deliveryAddress.street}
                      {modal.rawOrder.deliveryAddress.apartment
                        ? `, ${modal.rawOrder.deliveryAddress.apartment}`
                        : ''}
                      , {modal.rawOrder.deliveryAddress.city},{' '}
                      {modal.rawOrder.deliveryAddress.state} –{' '}
                      {modal.rawOrder.deliveryAddress.zipCode}
                    </p>
                  </div>
                )}

                {modal.orderView.cancellationReason && (
                  <div className="order-detail-box order-detail-box--danger">
                    <span>Cancellation Reason</span>
                    <p>{modal.orderView.cancellationReason}</p>
                  </div>
                )}

                <div className="order-detail-box">
                  <span>Items ({modal.orderView.itemCount})</span>
                  {modal.rawOrder ? (
                    <ul className="order-detail-items">
                      {modal.rawOrder.items.map((item) => (
                        <li key={item.food.id}>
                          <span>
                            {item.food.name} × {item.quantity}
                          </span>
                          <strong>
                            {formatInr(item.food.price * item.quantity)}
                          </strong>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>{modal.orderView.itemsSummary}</p>
                  )}
                  <div className="order-detail-total">
                    <span>Total Payable</span>
                    <strong>{formatInr(modal.orderView.amount)}</strong>
                  </div>
                </div>

                <div className="admin-modal__foot">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={closeModal}
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => openModal('update', modal.orderView)}
                  >
                    Update Status
                  </button>
                </div>
              </div>
            )}

            {modal.mode === 'update' && (
              <form className="admin-modal__body" onSubmit={handleSaveUpdate}>
                <div className="admin-form-field">
                  <label htmlFor="ord-status-select">Order Status</label>
                  <select
                    id="ord-status-select"
                    value={draftStatus}
                    onChange={(event) =>
                      setDraftStatus(event.target.value as OrderStatus)
                    }
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status.replace(/-/g, ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-form-field">
                  <label htmlFor="ord-payment-select">Payment Status</label>
                  <select
                    id="ord-payment-select"
                    value={draftPaymentStatus}
                    onChange={(event) =>
                      setDraftPaymentStatus(event.target.value as PaymentStatus)
                    }
                  >
                    {PAYMENT_STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-form-field">
                  <label htmlFor="ord-partner-select">
                    Assigned Delivery Partner
                  </label>
                  <select
                    id="ord-partner-select"
                    value={draftPartnerId}
                    onChange={(event) => setDraftPartnerId(event.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {partners.map((partner) => (
                      <option key={partner.id} value={partner.id}>
                        {partner.fullName} · {partner.status.replace(/-/g, ' ')} (
                        {partner.phone})
                      </option>
                    ))}
                  </select>
                </div>

                {modalError && (
                  <p className="admin-modal__error" role="alert">
                    {modalError}
                  </p>
                )}

                <div className="admin-modal__foot">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={closeModal}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Save Changes
                  </button>
                </div>
              </form>
            )}

            {modal.mode === 'cancel' && (
              <form className="admin-modal__body" onSubmit={handleConfirmCancel}>
                <p className="admin-modal__warn">
                  Cancelling <strong>{modal.orderView.id}</strong> updates its
                  status across the Admin Dashboard and Customer Order History.
                </p>

                <div className="admin-form-field">
                  <label htmlFor="cancel-reason-input">
                    Cancellation Reason
                  </label>
                  <textarea
                    id="cancel-reason-input"
                    rows={3}
                    placeholder="Explain why this order is being cancelled..."
                    value={cancelReason}
                    onChange={(event) => {
                      setCancelReason(event.target.value);
                      setModalError('');
                    }}
                  />
                  <div className="cancel-presets">
                    {CANCEL_PRESET_REASONS.map((reason) => (
                      <button
                        key={reason}
                        type="button"
                        className="cancel-preset-chip"
                        onClick={() => {
                          setCancelReason(reason);
                          setModalError('');
                        }}
                      >
                        {reason}
                      </button>
                    ))}
                  </div>
                </div>

                {modal.orderView.paymentStatus === 'paid' && (
                  <label className="admin-checkbox-row">
                    <input
                      type="checkbox"
                      checked={refundOnCancel}
                      onChange={(event) => setRefundOnCancel(event.target.checked)}
                    />
                    <span>
                      Mark paid amount ({formatInr(modal.orderView.amount)}) as
                      refunded
                    </span>
                  </label>
                )}

                {modalError && (
                  <p className="admin-modal__error" role="alert">
                    {modalError}
                  </p>
                )}

                <div className="admin-modal__foot">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={closeModal}
                  >
                    Keep Order
                  </button>
                  <button type="submit" className="btn-danger-solid">
                    Confirm Cancellation
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
