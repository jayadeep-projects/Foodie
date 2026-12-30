import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bike,
  CheckCircle2,
  Clock,
  LogIn,
  MapPin,
  Navigation,
  Package,
  Phone,
  RotateCcw,
  Smartphone,
  Star,
  Store,
  Trash2,
} from 'lucide-react';
import { OrderRatingModal } from '../../components/OrderRatingModal/OrderRatingModal';
import type {
  OrderRatingSubmission,
  RatingModalMode,
} from '../../components/OrderRatingModal/OrderRatingModal';
import { OrderTrackingMap } from '../../components/OrderTrackingMap/OrderTrackingMap';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useDelivery } from '../../context/DeliveryContext';
import { useNotifications } from '../../context/NotificationsContext';
import { filterOrdersForUser, useOrders } from '../../context/OrdersContext';
import { useReviews } from '../../context/ReviewsContext';
import type { Order, PaymentMethod } from '../../types';
import type { Review } from '../../types/admin.types';
import { getEtaCountdown } from '../../utils/deliveryAssignment';
import './Orders.css';

interface OrdersProps {
  onNotify: (message: string) => void;
}

function formatPayment(method: PaymentMethod): string {
  switch (method) {
    case 'upi':
      return 'UPI';
    case 'card':
      return 'Card';
    case 'cod':
      return 'Cash on Delivery';
  }
}

export function Orders({ onNotify }: OrdersProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { orders, updateOrder, clearOrdersForUser } = useOrders();
  const { addItem } = useCart();
  const { recordPartnerRating } = useDelivery();
  const { addReviews } = useReviews();
  const { pushNotification } = useNotifications();

  const [expandedTrackIds, setExpandedTrackIds] = useState<
    Record<string, boolean>
  >({});
  const [activeRating, setActiveRating] = useState<{
    orderId: string;
    mode: RatingModalMode;
  } | null>(null);
  const [dismissedPopupIds, setDismissedPopupIds] = useState<string[]>([]);

  const customerOrders = useMemo(
    () => filterOrdersForUser(orders, user),
    [orders, user]
  );

  // Auto-popup on entering /orders: shows ONLY Partner + Platform ratings
  // until the customer rates both for every delivered order.
  useEffect(() => {
    if (!user || activeRating) return;
    const needsEntryRating = customerOrders.find(
      (ord) =>
        ord.status === 'delivered' &&
        (!ord.partnerRating || !ord.platformRating) &&
        !dismissedPopupIds.includes(ord.id)
    );
    if (needsEntryRating) {
      setActiveRating({ orderId: needsEntryRating.id, mode: 'entry' });
    }
  }, [user, customerOrders, activeRating, dismissedPopupIds]);

  const ratingOrder = useMemo(
    () =>
      activeRating
        ? customerOrders.find((ord) => ord.id === activeRating.orderId) ?? null
        : null,
    [customerOrders, activeRating]
  );

  const toggleTracking = (orderId: string, defaultOpen: boolean) => {
    setExpandedTrackIds((prev) => ({
      ...prev,
      [orderId]: !(prev[orderId] ?? defaultOpen),
    }));
  };

  const handleReorder = (order: Order) => {
    order.items.forEach((item) => {
      for (let i = 0; i < item.quantity; i += 1) {
        addItem(item.food);
      }
    });
    onNotify(
      `Added ${order.summary.itemCount} items from ${order.id} to your cart.`
    );
    navigate('/cart');
  };

  const handleClearHistory = () => {
    if (!user) return;
    clearOrdersForUser(user);
    onNotify(`Cleared order history for ${user.fullName}.`);
  };

  const handleSubmitRatings = (submission: OrderRatingSubmission) => {
    if (!ratingOrder || !user) return;

    const restaurantName =
      ratingOrder.items[0]?.food.restaurantName ?? 'Foodie Kitchen';
    const partnerName = ratingOrder.deliveryPartnerName ?? 'Delivery Partner';
    const todayIso = new Date().toISOString().slice(0, 10);
    const hasRestaurantRating =
      typeof submission.restaurantRating === 'number' &&
      submission.restaurantRating > 0;

    // 1. Persist submitted ratings on the order
    updateOrder(ratingOrder.id, {
      partnerRating: submission.partnerRating,
      partnerReviewComment: submission.partnerComment || undefined,
      platformRating: submission.platformRating,
      platformReviewComment: submission.platformComment || undefined,
      ...(hasRestaurantRating
        ? {
            restaurantRating: submission.restaurantRating,
            restaurantReviewComment: submission.restaurantComment || undefined,
          }
        : {}),
      ratedAt: todayIso,
    });

    // 2. Push review records to shared Admin Ratings & Reviews store
    const newReviews: Review[] = [
      {
        id: `rev-dp-${ratingOrder.id}-${Date.now()}`,
        orderId: ratingOrder.id,
        customerName: user.fullName,
        targetType: 'delivery',
        targetName: partnerName,
        rating: submission.partnerRating,
        comment:
          submission.partnerComment ||
          `Customer rated delivery partner ${submission.partnerRating}/5.`,
        isComplaint: submission.partnerRating <= 2,
        isFlagged: submission.partnerRating <= 2,
        status: 'published',
        createdAt: todayIso,
      },
      {
        id: `rev-plat-${ratingOrder.id}-${Date.now()}`,
        orderId: ratingOrder.id,
        customerName: user.fullName,
        targetType: 'platform',
        targetName: 'Foodie Platform',
        rating: submission.platformRating,
        comment:
          submission.platformComment ||
          `Customer rated Foodie platform ${submission.platformRating}/5.`,
        isComplaint: submission.platformRating <= 2,
        isFlagged: submission.platformRating <= 2,
        status: 'published',
        createdAt: todayIso,
      },
    ];

    if (hasRestaurantRating && submission.restaurantRating) {
      newReviews.push({
        id: `rev-rest-${ratingOrder.id}-${Date.now()}`,
        orderId: ratingOrder.id,
        customerName: user.fullName,
        targetType: 'restaurant',
        targetName: restaurantName,
        rating: submission.restaurantRating,
        comment:
          submission.restaurantComment ||
          `Customer rated ${restaurantName} ${submission.restaurantRating}/5.`,
        isComplaint: submission.restaurantRating <= 2,
        isFlagged: submission.restaurantRating <= 2,
        status: 'published',
        createdAt: todayIso,
      });
    }
    addReviews(newReviews);

    // 3. Update delivery partner's weighted average rating
    if (ratingOrder.deliveryPartnerId) {
      recordPartnerRating(
        ratingOrder.deliveryPartnerId,
        submission.partnerRating
      );
    }

    // 4. Notify Admin about every submitted rating
    pushNotification({
      audience: 'admin',
      kind: submission.partnerRating <= 2 ? 'alert' : 'delivery',
      orderId: ratingOrder.id,
      title: `Partner Rated ${submission.partnerRating}★ · ${partnerName}`,
      message: `${user.fullName} rated delivery partner ${partnerName} ${submission.partnerRating}/5 for ${ratingOrder.id}.`,
    });
    pushNotification({
      audience: 'admin',
      kind: submission.platformRating <= 2 ? 'alert' : 'order',
      orderId: ratingOrder.id,
      title: `Platform Rated ${submission.platformRating}★ · Foodie`,
      message: `${user.fullName} rated the Foodie platform ${submission.platformRating}/5 for ${ratingOrder.id}.`,
    });
    if (hasRestaurantRating && submission.restaurantRating) {
      pushNotification({
        audience: 'admin',
        kind: submission.restaurantRating <= 2 ? 'alert' : 'order',
        orderId: ratingOrder.id,
        title: `Restaurant Rated ${submission.restaurantRating}★ · ${restaurantName}`,
        message: `${user.fullName} rated ${restaurantName} ${submission.restaurantRating}/5 for ${ratingOrder.id}.`,
      });
    }

    onNotify(
      hasRestaurantRating
        ? 'Thanks! Partner, Restaurant & Platform ratings sent to Admin.'
        : 'Thanks! Partner & Platform ratings sent to Admin.'
    );
    setActiveRating(null);
  };

  const handleCloseRatingPopup = () => {
    if (activeRating) {
      setDismissedPopupIds((prev) => [...prev, activeRating.orderId]);
    }
    setActiveRating(null);
  };

  if (!user) {
    return (
      <main className="orders-page orders-page--empty">
        <div className="container">
          <div className="orders-empty">
            <span className="orders-empty__icon">
              <LogIn size={34} />
            </span>
            <h1>Sign in to view your orders</h1>
            <p>
              Order history is private to each customer account. Log in with your
              registered account to track active deliveries and view past orders.
            </p>
            <div
              style={{
                display: 'flex',
                gap: 10,
                justifyContent: 'center',
                flexWrap: 'wrap',
              }}
            >
              <Link to="/login" className="btn btn-primary">
                Log in <ArrowRight size={17} />
              </Link>
              <Link to="/register" className="btn btn-outline">
                Register
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (customerOrders.length === 0) {
    return (
      <main className="orders-page orders-page--empty">
        <div className="container">
          <div className="orders-empty">
            <span className="orders-empty__icon">
              <Package size={36} />
            </span>
            <h1>No orders yet for {user.fullName}</h1>
            <p>
              Once you place an order at checkout, your live delivery partner
              tracking map, notifications, ETA, and reorder options will appear
              here.
            </p>
            <Link to="/restaurants" className="btn btn-primary">
              Browse Restaurants <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="orders-page">
      <div className="container">
        <div className="orders-header">
          <div>
            <h1>My Orders</h1>
            <p>
              Showing {customerOrders.length}{' '}
              {customerOrders.length === 1 ? 'order' : 'orders'} for{' '}
              <strong>{user.fullName}</strong>
              {user.role === 'admin' && (
                <>
                  {' '}
                  ·{' '}
                  <Link to="/admin/orders" className="form-link">
                    Manage all orders →
                  </Link>
                </>
              )}
            </p>
          </div>
          <button
            type="button"
            className="btn-clear-orders"
            onClick={handleClearHistory}
          >
            <Trash2 size={15} /> Clear my history
          </button>
        </div>

        <div className="orders-list">
          {customerOrders.map((order) => {
            const isActiveOrder =
              order.status !== 'delivered' && order.status !== 'cancelled';
            const isTrackingOpen = expandedTrackIds[order.id] ?? isActiveOrder;
            const eta = getEtaCountdown(order);
            const isDelivered = order.status === 'delivered';
            const isFullyRated =
              Boolean(order.partnerRating) &&
              Boolean(order.restaurantRating) &&
              Boolean(order.platformRating);

            return (
              <article key={order.id} className="order-card">
                <div className="order-card__head">
                  <div>
                    <div className="order-card__id-row">
                      <h2>{order.id}</h2>
                      <span
                        className={`order-status-pill order-status-pill--${order.status}`}
                      >
                        <CheckCircle2 size={13} />
                        {order.status.replace(/-/g, ' ')}
                      </span>
                    </div>
                    <p className="order-card__meta">
                      <Clock size={13} /> {order.createdAt} ·{' '}
                      {formatPayment(order.paymentMethod)}
                    </p>
                  </div>

                  <div className="order-card__total-col">
                    <span>Total Paid</span>
                    <strong>₹{order.summary.total}</strong>
                  </div>
                </div>

                <div className="order-card__body">
                  <ul className="order-card__items">
                    {order.items.map((item) => (
                      <li key={`${order.id}-${item.food.id}`}>
                        <span className="order-card__item-left">
                          <span
                            className={`diet-dot ${
                              item.food.dietary === 'non-veg'
                                ? 'diet-dot--non-veg'
                                : ''
                            }`}
                          />
                          <span>
                            <strong>{item.quantity}×</strong> {item.food.name}
                          </span>
                        </span>
                        <span className="order-card__item-price">
                          ₹{item.food.price * item.quantity}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="order-card__address">
                    <MapPin size={15} />
                    <span>
                      <strong>{order.deliveryAddress.label}:</strong>{' '}
                      {order.deliveryAddress.street}
                      {order.deliveryAddress.apartment
                        ? `, ${order.deliveryAddress.apartment}`
                        : ''}
                      , {order.deliveryAddress.city} –{' '}
                      {order.deliveryAddress.zipCode}
                    </span>
                  </div>

                  {order.deliveryPartnerName && (
                    <div className="order-card__partner-mini">
                      <div>
                        <strong>Partner:</strong> {order.deliveryPartnerName}
                        {order.deliveryPartnerVehicle
                          ? ` (${order.deliveryPartnerVehicle})`
                          : ''}
                      </div>
                      {order.deliveryPartnerPhone && (
                        <a
                          href={`tel:${order.deliveryPartnerPhone.replace(/\s+/g, '')}`}
                          className="order-card__partner-phone"
                        >
                          <Phone size={13} /> {order.deliveryPartnerPhone}
                        </a>
                      )}
                    </div>
                  )}

                  {isTrackingOpen && (
                    <div className="order-card__tracking">
                      <OrderTrackingMap order={order} compact />
                    </div>
                  )}

                  {/* Per-order Partner, Restaurant & Platform Rating Strip */}
                  {isDelivered && (
                    <div className="order-ratings-strip order-ratings-strip--3">
                      <div className="order-rating-chip">
                        <span className="order-rating-chip__label">
                          <Bike size={14} /> Partner Rating
                        </span>
                        {order.partnerRating ? (
                          <div>
                            <strong className="order-rating-chip__score">
                              ★ {order.partnerRating}.0 / 5
                            </strong>
                            {order.partnerReviewComment && (
                              <p className="order-rating-chip__note">
                                “{order.partnerReviewComment}”
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="order-rating-chip__pending">
                            Not rated yet
                          </span>
                        )}
                      </div>

                      <div className="order-rating-chip">
                        <span className="order-rating-chip__label">
                          <Store size={14} /> Restaurant Rating
                        </span>
                        {order.restaurantRating ? (
                          <div>
                            <strong className="order-rating-chip__score">
                              ★ {order.restaurantRating}.0 / 5
                            </strong>
                            {order.restaurantReviewComment && (
                              <p className="order-rating-chip__note">
                                “{order.restaurantReviewComment}”
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="order-rating-chip__pending">
                            Not rated yet
                          </span>
                        )}
                      </div>

                      <div className="order-rating-chip">
                        <span className="order-rating-chip__label">
                          <Smartphone size={14} /> Platform Rating
                        </span>
                        {order.platformRating ? (
                          <div>
                            <strong className="order-rating-chip__score">
                              ★ {order.platformRating}.0 / 5
                            </strong>
                            {order.platformReviewComment && (
                              <p className="order-rating-chip__note">
                                “{order.platformReviewComment}”
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="order-rating-chip__pending">
                            Not rated yet
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="order-card__foot">
                  <span className="order-card__eta">{eta.label}</span>
                  <div className="order-card__foot-actions">
                    {isDelivered && (
                      <button
                        type="button"
                        className={`btn order-card__reorder ${
                          isFullyRated ? 'btn-outline' : 'btn-primary'
                        }`}
                        onClick={() =>
                          setActiveRating({ orderId: order.id, mode: 'full' })
                        }
                      >
                        <Star size={14} />{' '}
                        {isFullyRated ? 'Update Ratings' : 'Rate Order'}
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-outline order-card__reorder"
                      onClick={() => toggleTracking(order.id, isActiveOrder)}
                    >
                      <Navigation size={14} />{' '}
                      {isTrackingOpen ? 'Hide Map' : 'Track Live'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline order-card__reorder"
                      onClick={() => handleReorder(order)}
                    >
                      <RotateCcw size={15} /> Reorder
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {ratingOrder && activeRating && (
        <OrderRatingModal
          order={ratingOrder}
          mode={activeRating.mode}
          onSubmit={handleSubmitRatings}
          onClose={handleCloseRatingPopup}
        />
      )}
    </main>
  );
}
