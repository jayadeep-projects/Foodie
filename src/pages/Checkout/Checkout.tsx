import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Tag,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useDelivery } from '../../context/DeliveryContext';
import { useNotifications } from '../../context/NotificationsContext';
import { useOrders } from '../../context/OrdersContext';
import { OrderTrackingMap } from '../../components/OrderTrackingMap/OrderTrackingMap';
import type { Address, Order, PaymentMethod } from '../../types';
import {
  buildRouteCoordinates,
  formatExpectedTime,
} from '../../utils/deliveryAssignment';
import { calculateCouponDiscount } from '../../utils/pricing';
import {
  isValidIndianPhone,
  isValidPinCode,
  isValidUpiId,
} from '../../utils/validation';
import './Checkout.css';

interface CheckoutProps {
  onNotify: (message: string) => void;
}

interface AddressFormState {
  fullName: string;
  phone: string;
  label: string;
  street: string;
  apartment: string;
  city: string;
  state: string;
  zipCode: string;
  instructions: string;
}

interface CheckoutErrors {
  fullName?: string;
  phone?: string;
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  upiId?: string;
  cardNumber?: string;
  cardExpiry?: string;
  cardCvv?: string;
}

const ADDRESS_LABELS = ['Home', 'Work', 'Other'];

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'upi',
    title: 'UPI',
    subtitle: 'Google Pay, PhonePe, Paytm or any UPI ID',
  },
  {
    id: 'card',
    title: 'Credit / Debit Card',
    subtitle: 'Visa, Mastercard, RuPay accepted',
  },
  {
    id: 'cod',
    title: 'Cash on Delivery',
    subtitle: 'Pay with cash or QR at your doorstep',
  },
];

function generateOrderId(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `FD-${new Date().getFullYear()}-${randomDigits}`;
}

function getPaymentLabel(method: PaymentMethod): string {
  switch (method) {
    case 'upi':
      return 'UPI Instant Pay';
    case 'card':
      return 'Credit / Debit Card';
    case 'cod':
      return 'Cash on Delivery';
  }
}

export function Checkout({ onNotify }: CheckoutProps) {
  const { user, saveAddress } = useAuth();
  const { items, summary, clearCart } = useCart();
  const { partners, assignPartnerForRoute } = useDelivery();
  const { pushNotification } = useNotifications();
  const { orders, addOrder } = useOrders();

  const defaultAddr = user?.addresses[0];

  const [address, setAddress] = useState<AddressFormState>({
    fullName: user?.fullName ?? '',
    phone: user?.phone ?? '',
    label: defaultAddr?.label ?? 'Home',
    street: defaultAddr?.street ?? '',
    apartment: defaultAddr?.apartment ?? '',
    city: defaultAddr?.city ?? 'Bengaluru',
    state: defaultAddr?.state ?? 'Karnataka',
    zipCode: defaultAddr?.zipCode ?? '560038',
    instructions: '',
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiId, setUpiId] = useState<string>('');
  const [cardNumber, setCardNumber] = useState<string>('');
  const [cardExpiry, setCardExpiry] = useState<string>('');
  const [cardCvv, setCardCvv] = useState<string>('');
  const [couponInput, setCouponInput] = useState<string>('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [isPlacingOrder, setIsPlacingOrder] = useState<boolean>(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [confirmedDiscount, setConfirmedDiscount] = useState<number>(0);

  const discountAmount = useMemo<number>(
    () => calculateCouponDiscount(appliedCoupon, summary.subtotal),
    [appliedCoupon, summary.subtotal]
  );

  const finalTotal = Math.max(0, summary.total - discountAmount);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError('Enter a promo code first.');
      return;
    }
    if (code === 'FOODIE50') {
      if (summary.subtotal < 249) {
        setCouponError('Add items worth ₹249+ to apply FOODIE50.');
        return;
      }
      setAppliedCoupon('FOODIE50');
      setCouponError(null);
      onNotify('Coupon FOODIE50 applied! You saved up to ₹100.');
      return;
    }
    setCouponError('Invalid code. Try FOODIE50 for 50% OFF up to ₹100.');
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError(null);
  };

  const validateCheckout = (): CheckoutErrors => {
    const next: CheckoutErrors = {};

    if (!address.fullName.trim() || address.fullName.trim().length < 2) {
      next.fullName = 'Enter recipient full name.';
    }

    if (!address.phone.trim() || !isValidIndianPhone(address.phone)) {
      next.phone = 'Enter a valid 10-digit mobile number.';
    }

    if (!address.street.trim() || address.street.trim().length < 5) {
      next.street = 'Enter street address, building, or locality.';
    }

    if (!address.city.trim()) {
      next.city = 'City is required.';
    }

    if (!address.state.trim()) {
      next.state = 'State is required.';
    }

    if (!isValidPinCode(address.zipCode)) {
      next.zipCode = 'Enter a valid 6-digit PIN code.';
    }

    if (paymentMethod === 'upi' && !isValidUpiId(upiId)) {
      next.upiId = 'Enter a valid UPI ID (e.g. name@okaxis).';
    }

    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\s+/g, '');
      if (digits.length < 16) {
        next.cardNumber = 'Enter a valid 16-digit card number.';
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry.trim())) {
        next.cardExpiry = 'Use MM/YY format.';
      }
      if (!/^\d{3,4}$/.test(cardCvv.trim())) {
        next.cardCvv = '3–4 digit CVV.';
      }
    }

    return next;
  };

  const handlePlaceOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateCheckout();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      onNotify('Please fix the highlighted fields to place your order.');
      return;
    }

    setIsPlacingOrder(true);

    const deliveryAddress: Address = {
      id: `addr-${Date.now()}`,
      label: address.label,
      street: address.street.trim(),
      apartment: address.apartment.trim() || undefined,
      city: address.city.trim(),
      state: address.state.trim(),
      zipCode: address.zipCode.trim(),
      isDefault: true,
    };

    const orderId = generateOrderId();
    const routeEndpoints = buildRouteCoordinates(orderId);
    const assignment = assignPartnerForRoute(orders, {
      restaurantName: items[0]?.food.restaurantName ?? '',
      restaurantCoords: routeEndpoints.restaurantCoords,
      customerCoords: routeEndpoints.customerCoords,
      zipCode: deliveryAddress.zipCode,
    });
    const assignedPartner = assignment?.partner ?? null;
    const isSameRouteBatch = assignment?.reason === 'same-route';
    const etaMinutes = assignedPartner?.averageDeliveryMinutes
      ? Math.max(18, assignedPartner.averageDeliveryMinutes)
      : 28;
    const expectedDeliveryAt = new Date(
      Date.now() + etaMinutes * 60000
    ).toISOString();
    const estimatedDelivery = `${Math.max(15, etaMinutes - 3)}–${etaMinutes + 2} min`;

    const orderSnapshot: Order = {
      id: orderId,
      userId: user?.id ?? 'guest-demo',
      customerName: address.fullName.trim() || user?.fullName || 'Customer',
      customerEmail: user?.email ?? 'guest@foodie.local',
      items: items.map((item) => ({ ...item })),
      summary: { ...summary, total: finalTotal },
      deliveryAddress,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
      status: 'confirmed',
      deliveryPartnerId: assignedPartner?.id,
      deliveryPartnerName: assignedPartner?.fullName,
      deliveryPartnerPhone: assignedPartner?.phone,
      deliveryPartnerVehicle: assignedPartner?.vehicle,
      deliveryPartnerRating: assignedPartner?.rating,
      estimatedDelivery,
      etaMinutes,
      expectedDeliveryAt,
      restaurantCoords: routeEndpoints.restaurantCoords,
      customerCoords: routeEndpoints.customerCoords,
      createdAt: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      isoDate: new Date().toISOString().slice(0, 10),
    };

    window.setTimeout(() => {
      addOrder(orderSnapshot);
      if (user) {
        saveAddress(deliveryAddress);
      }

      const expectedByLabel = formatExpectedTime(expectedDeliveryAt);
      pushNotification({
        audience: 'customer',
        kind: 'order',
        orderId: orderSnapshot.id,
        recipientUserId: orderSnapshot.userId,
        recipientEmail: orderSnapshot.customerEmail,
        title: `Order ${orderSnapshot.id} Confirmed`,
        message: assignedPartner
          ? `${assignedPartner.fullName} (${assignedPartner.phone}) has been assigned to deliver your order.`
          : 'Your order is confirmed and a delivery partner will be assigned shortly.',
      });
      pushNotification({
        audience: 'customer',
        kind: 'eta',
        orderId: orderSnapshot.id,
        recipientUserId: orderSnapshot.userId,
        recipientEmail: orderSnapshot.customerEmail,
        title: `Promised Delivery: ${estimatedDelivery}`,
        message: `Your food will be delivered by ${expectedByLabel}. Track live on the map inside My Orders.`,
      });
      const remainingAvailable = partners.filter(
        (p) => p.status === 'available' && p.id !== assignedPartner?.id
      ).length;

      pushNotification({
        audience: 'admin',
        kind: 'order',
        orderId: orderSnapshot.id,
        title: `New Order ${orderSnapshot.id}`,
        message: assignedPartner
          ? isSameRouteBatch
            ? `${orderSnapshot.customerName ?? 'Customer'} ordered ₹${orderSnapshot.summary.total} · Same route as ${assignment?.batchedWithOrderId ?? 'active order'}, batched with ${assignedPartner.fullName}.`
            : `${orderSnapshot.customerName ?? 'Customer'} ordered ₹${orderSnapshot.summary.total} · Different route, assigned ${assignedPartner.fullName} (${remainingAvailable} partner${remainingAvailable === 1 ? '' : 's'} still available).`
          : `${orderSnapshot.customerName ?? 'Customer'} ordered ₹${orderSnapshot.summary.total} · No available delivery partners for this route!`,
      });

      setConfirmedDiscount(discountAmount);
      setConfirmedOrder(orderSnapshot);
      clearCart();
      setIsPlacingOrder(false);
      onNotify(
        assignedPartner
          ? `Order ${orderSnapshot.id} confirmed! ${assignedPartner.fullName} assigned (ETA ${estimatedDelivery}).`
          : `Order ${orderSnapshot.id} confirmed! Saved to My Orders.`
      );
      window.scrollTo(0, 0);
    }, 650);
  };

  /* Confirmation Screen */
  if (confirmedOrder) {
    return (
      <main className="checkout-page">
        <div className="container">
          <section className="confirmation-card" aria-live="polite">
            <div className="confirmation-icon">
              <CheckCircle2 size={44} strokeWidth={2.2} />
            </div>
            <span className="confirmation-badge">Order Confirmed</span>
            <h1 className="confirmation-title">Thank you for your order!</h1>
            <p className="confirmation-subtitle">
              We&apos;ve sent your order to the kitchen. Hang tight — fresh food is
              on its way!
            </p>

            <div className="confirmation-meta">
              <div>
                <span>Order ID</span>
                <strong>{confirmedOrder.id}</strong>
              </div>
              <div>
                <span>Estimated Arrival</span>
                <strong>
                  <Clock size={14} /> {confirmedOrder.estimatedDelivery}
                </strong>
              </div>
              <div>
                <span>Payment</span>
                <strong>{getPaymentLabel(confirmedOrder.paymentMethod)}</strong>
              </div>
              <div>
                <span>Placed At</span>
                <strong>{confirmedOrder.createdAt}</strong>
              </div>
            </div>

            {/* Status Tracker */}
            <div className="status-tracker" aria-label="Order progress">
              <div className="status-step status-step--done">
                <span className="status-step__dot">
                  <CheckCircle2 size={16} />
                </span>
                <span>Confirmed</span>
              </div>
              <div className="status-line status-line--active" />
              <div className="status-step status-step--active">
                <span className="status-step__dot">
                  <UtensilsCrossed size={15} />
                </span>
                <span>Preparing</span>
              </div>
              <div className="status-line" />
              <div className="status-step">
                <span className="status-step__dot">
                  <Truck size={15} />
                </span>
                <span>On the way</span>
              </div>
              <div className="status-line" />
              <div className="status-step">
                <span className="status-step__dot">
                  <MapPin size={15} />
                </span>
                <span>Delivered</span>
              </div>
            </div>

            {/* Live Delivery Partner Map & Contact Card */}
            <div style={{ margin: '22px 0', textAlign: 'left' }}>
              <OrderTrackingMap order={confirmedOrder} />
            </div>

            <div className="confirmation-details">
              <div className="confirmation-box">
                <h3>
                  <MapPin size={16} /> Delivering to ({confirmedOrder.deliveryAddress.label})
                </h3>
                <p>
                  {confirmedOrder.deliveryAddress.street}
                  {confirmedOrder.deliveryAddress.apartment
                    ? `, ${confirmedOrder.deliveryAddress.apartment}`
                    : ''}
                </p>
                <p>
                  {confirmedOrder.deliveryAddress.city},{' '}
                  {confirmedOrder.deliveryAddress.state} –{' '}
                  {confirmedOrder.deliveryAddress.zipCode}
                </p>
              </div>

              <div className="confirmation-box">
                <h3>Order Summary</h3>
                <ul className="confirmation-items">
                  {confirmedOrder.items.map((item) => (
                    <li key={item.food.id}>
                      <span>
                        {item.quantity} × {item.food.name}
                      </span>
                      <strong>₹{item.food.price * item.quantity}</strong>
                    </li>
                  ))}
                  {confirmedDiscount > 0 && (
                    <li className="confirmation-discount">
                      <span>Promo (FOODIE50)</span>
                      <strong>−₹{confirmedDiscount}</strong>
                    </li>
                  )}
                  <li className="confirmation-total">
                    <span>Total Paid</span>
                    <strong>₹{confirmedOrder.summary.total}</strong>
                  </li>
                </ul>
              </div>
            </div>

            <div className="confirmation-actions">
              <Link to="/orders" className="btn btn-primary">
                View My Orders <ArrowRight size={17} />
              </Link>
              <Link to="/restaurants" className="btn btn-outline">
                Order More Food
              </Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  /* Empty Cart Guard */
  if (items.length === 0) {
    return (
      <main className="stage-placeholder">
        <div className="stage-placeholder__card">
          <span className="stage-placeholder__badge">
            <ShoppingBag size={14} /> Empty Cart
          </span>
          <h1 className="stage-placeholder__title">Nothing to check out yet</h1>
          <p className="stage-placeholder__desc">
            Add your favorite dishes from our partner restaurants to proceed to
            checkout.
          </p>
          <Link to="/restaurants" className="btn btn-primary">
            Browse Restaurants <ArrowRight size={16} />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <div className="container">
        <div className="checkout-header">
          <Link to="/cart" className="checkout-back">
            <ArrowLeft size={16} /> Back to Cart
          </Link>
          <h1 className="checkout-header__title">Checkout</h1>
          <p className="checkout-header__subtitle">
            Complete your delivery details and payment method to place your order.
          </p>
        </div>

        <form className="checkout-layout" onSubmit={handlePlaceOrder} noValidate>
          {/* Left: Address & Payment */}
          <div className="checkout-main">
            {/* Delivery Address */}
            <section className="checkout-section">
              <div className="checkout-section__head">
                <span className="checkout-step-num">1</span>
                <div>
                  <h2>Delivery Address</h2>
                  <p>Where should our delivery partner drop off your order?</p>
                </div>
              </div>

              <div className="address-labels" role="group" aria-label="Address label">
                {ADDRESS_LABELS.map((label) => (
                  <button
                    key={label}
                    type="button"
                    className={`label-pill ${
                      address.label === label ? 'label-pill--active' : ''
                    }`}
                    onClick={() => setAddress((prev) => ({ ...prev, label }))}
                    aria-pressed={address.label === label}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="checkout-grid-2">
                <div className="checkout-field">
                  <label htmlFor="co-name">Recipient Name</label>
                  <input
                    id="co-name"
                    type="text"
                    className={`checkout-input ${
                      errors.fullName ? 'checkout-input--error' : ''
                    }`}
                    placeholder="Aarav Sharma"
                    value={address.fullName}
                    onChange={(event) =>
                      setAddress((prev) => ({ ...prev, fullName: event.target.value }))
                    }
                  />
                  {errors.fullName && (
                    <span className="form-error" role="alert">
                      <AlertCircle size={13} /> {errors.fullName}
                    </span>
                  )}
                </div>

                <div className="checkout-field">
                  <label htmlFor="co-phone">Mobile Number</label>
                  <input
                    id="co-phone"
                    type="tel"
                    className={`checkout-input ${
                      errors.phone ? 'checkout-input--error' : ''
                    }`}
                    placeholder="9876543210"
                    value={address.phone}
                    onChange={(event) =>
                      setAddress((prev) => ({ ...prev, phone: event.target.value }))
                    }
                  />
                  {errors.phone && (
                    <span className="form-error" role="alert">
                      <AlertCircle size={13} /> {errors.phone}
                    </span>
                  )}
                </div>
              </div>

              <div className="checkout-field">
                <label htmlFor="co-street">Street Address & Locality</label>
                <input
                  id="co-street"
                  type="text"
                  className={`checkout-input ${
                    errors.street ? 'checkout-input--error' : ''
                  }`}
                  placeholder="42, 12th Main Road, Indiranagar"
                  value={address.street}
                  onChange={(event) =>
                    setAddress((prev) => ({ ...prev, street: event.target.value }))
                  }
                />
                {errors.street && (
                  <span className="form-error" role="alert">
                    <AlertCircle size={13} /> {errors.street}
                  </span>
                )}
              </div>

              <div className="checkout-field">
                <label htmlFor="co-apt">Apartment / Floor / Landmark (optional)</label>
                <input
                  id="co-apt"
                  type="text"
                  className="checkout-input"
                  placeholder="Flat 3B, Near Metro Station"
                  value={address.apartment}
                  onChange={(event) =>
                    setAddress((prev) => ({ ...prev, apartment: event.target.value }))
                  }
                />
              </div>

              <div className="checkout-grid-3">
                <div className="checkout-field">
                  <label htmlFor="co-city">City</label>
                  <input
                    id="co-city"
                    type="text"
                    className={`checkout-input ${
                      errors.city ? 'checkout-input--error' : ''
                    }`}
                    value={address.city}
                    onChange={(event) =>
                      setAddress((prev) => ({ ...prev, city: event.target.value }))
                    }
                  />
                  {errors.city && (
                    <span className="form-error" role="alert">
                      <AlertCircle size={13} /> {errors.city}
                    </span>
                  )}
                </div>

                <div className="checkout-field">
                  <label htmlFor="co-state">State</label>
                  <input
                    id="co-state"
                    type="text"
                    className={`checkout-input ${
                      errors.state ? 'checkout-input--error' : ''
                    }`}
                    value={address.state}
                    onChange={(event) =>
                      setAddress((prev) => ({ ...prev, state: event.target.value }))
                    }
                  />
                  {errors.state && (
                    <span className="form-error" role="alert">
                      <AlertCircle size={13} /> {errors.state}
                    </span>
                  )}
                </div>

                <div className="checkout-field">
                  <label htmlFor="co-pin">PIN Code</label>
                  <input
                    id="co-pin"
                    type="text"
                    maxLength={6}
                    className={`checkout-input ${
                      errors.zipCode ? 'checkout-input--error' : ''
                    }`}
                    value={address.zipCode}
                    onChange={(event) =>
                      setAddress((prev) => ({ ...prev, zipCode: event.target.value }))
                    }
                  />
                  {errors.zipCode && (
                    <span className="form-error" role="alert">
                      <AlertCircle size={13} /> {errors.zipCode}
                    </span>
                  )}
                </div>
              </div>

              <div className="checkout-field">
                <label htmlFor="co-instructions">
                  Delivery Instructions (optional)
                </label>
                <textarea
                  id="co-instructions"
                  rows={2}
                  className="checkout-input checkout-textarea"
                  placeholder="e.g., Avoid ringing the bell, leave at reception..."
                  value={address.instructions}
                  onChange={(event) =>
                    setAddress((prev) => ({
                      ...prev,
                      instructions: event.target.value,
                    }))
                  }
                />
              </div>
            </section>

            {/* Payment Method */}
            <section className="checkout-section">
              <div className="checkout-section__head">
                <span className="checkout-step-num">2</span>
                <div>
                  <h2>Payment Method</h2>
                  <p>Choose how you would like to pay (demo checkout — no real charge).</p>
                </div>
              </div>

              <div className="payment-options" role="radiogroup" aria-label="Payment method">
                {PAYMENT_OPTIONS.map((option) => {
                  const isSelected = paymentMethod === option.id;
                  return (
                    <label
                      key={option.id}
                      className={`payment-option ${
                        isSelected ? 'payment-option--selected' : ''
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={option.id}
                        checked={isSelected}
                        onChange={() => setPaymentMethod(option.id)}
                      />
                      <span className="payment-option__icon">
                        {option.id === 'upi' && <Smartphone size={19} />}
                        {option.id === 'card' && <CreditCard size={19} />}
                        {option.id === 'cod' && <Banknote size={19} />}
                      </span>
                      <span className="payment-option__text">
                        <strong>{option.title}</strong>
                        <span>{option.subtitle}</span>
                      </span>
                    </label>
                  );
                })}
              </div>

              {paymentMethod === 'upi' && (
                <div className="payment-detail-box">
                  <div className="checkout-field">
                    <label htmlFor="co-upi">UPI ID</label>
                    <input
                      id="co-upi"
                      type="text"
                      className={`checkout-input ${
                        errors.upiId ? 'checkout-input--error' : ''
                      }`}
                      placeholder="yourname@okaxis"
                      value={upiId}
                      onChange={(event) => setUpiId(event.target.value)}
                    />
                    {errors.upiId && (
                      <span className="form-error" role="alert">
                        <AlertCircle size={13} /> {errors.upiId}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {paymentMethod === 'card' && (
                <div className="payment-detail-box">
                  <div className="checkout-field">
                    <label htmlFor="co-card">Card Number (demo)</label>
                    <input
                      id="co-card"
                      type="text"
                      maxLength={19}
                      className={`checkout-input ${
                        errors.cardNumber ? 'checkout-input--error' : ''
                      }`}
                      placeholder="4242 4242 4242 4242"
                      value={cardNumber}
                      onChange={(event) => setCardNumber(event.target.value)}
                    />
                    {errors.cardNumber && (
                      <span className="form-error" role="alert">
                        <AlertCircle size={13} /> {errors.cardNumber}
                      </span>
                    )}
                  </div>
                  <div className="checkout-grid-2">
                    <div className="checkout-field">
                      <label htmlFor="co-exp">Expiry (MM/YY)</label>
                      <input
                        id="co-exp"
                        type="text"
                        maxLength={5}
                        className={`checkout-input ${
                          errors.cardExpiry ? 'checkout-input--error' : ''
                        }`}
                        placeholder="08/29"
                        value={cardExpiry}
                        onChange={(event) => setCardExpiry(event.target.value)}
                      />
                      {errors.cardExpiry && (
                        <span className="form-error" role="alert">
                          <AlertCircle size={13} /> {errors.cardExpiry}
                        </span>
                      )}
                    </div>
                    <div className="checkout-field">
                      <label htmlFor="co-cvv">CVV</label>
                      <input
                        id="co-cvv"
                        type="password"
                        maxLength={4}
                        className={`checkout-input ${
                          errors.cardCvv ? 'checkout-input--error' : ''
                        }`}
                        placeholder="123"
                        value={cardCvv}
                        onChange={(event) => setCardCvv(event.target.value)}
                      />
                      {errors.cardCvv && (
                        <span className="form-error" role="alert">
                          <AlertCircle size={13} /> {errors.cardCvv}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Right: Order Summary */}
          <aside className="checkout-summary" aria-label="Order summary">
            <h2 className="checkout-summary__title">
              Order Summary ({summary.itemCount})
            </h2>

            <ul className="checkout-items">
              {items.map((item) => (
                <li key={item.food.id} className="checkout-items__row">
                  <div className="checkout-items__info">
                    <span
                      className={`diet-dot ${
                        item.food.dietary === 'non-veg' ? 'diet-dot--non-veg' : ''
                      }`}
                    />
                    <div>
                      <strong>{item.food.name}</strong>
                      <span>Qty: {item.quantity}</span>
                    </div>
                  </div>
                  <span className="checkout-items__price">
                    ₹{item.food.price * item.quantity}
                  </span>
                </li>
              ))}
            </ul>

            {/* Promo Code Box */}
            <div className="coupon-box">
              <div className="coupon-box__label">
                <Tag size={14} /> Apply Promo Code
              </div>
              {appliedCoupon ? (
                <div className="coupon-applied">
                  <span>
                    <strong>{appliedCoupon}</strong> applied (−₹{discountAmount})
                  </span>
                  <button type="button" onClick={handleRemoveCoupon}>
                    Remove
                  </button>
                </div>
              ) : (
                <div className="coupon-box__row">
                  <input
                    type="text"
                    placeholder="Try FOODIE50"
                    value={couponInput}
                    onChange={(event) => {
                      setCouponInput(event.target.value);
                      if (couponError) setCouponError(null);
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-outline coupon-box__btn"
                    onClick={handleApplyCoupon}
                  >
                    Apply
                  </button>
                </div>
              )}
              {couponError && <span className="form-error">{couponError}</span>}
            </div>

            <div className="checkout-bill">
              <div>
                <span>Item subtotal</span>
                <strong>₹{summary.subtotal}</strong>
              </div>
              {discountAmount > 0 && (
                <div className="checkout-bill__discount">
                  <span>Promo discount (FOODIE50)</span>
                  <strong>−₹{discountAmount}</strong>
                </div>
              )}
              <div>
                <span>Delivery fee</span>
                <strong className={summary.deliveryFee === 0 ? 'checkout-bill__free' : ''}>
                  {summary.deliveryFee === 0 ? 'FREE' : `₹${summary.deliveryFee}`}
                </strong>
              </div>
              <div>
                <span>Taxes (5% GST)</span>
                <strong>₹{summary.tax}</strong>
              </div>
            </div>

            <div className="checkout-total">
              <span>Final Payable</span>
              <strong>₹{finalTotal}</strong>
            </div>

            <button
              type="submit"
              className="btn btn-primary checkout-place-btn"
              disabled={isPlacingOrder}
            >
              {isPlacingOrder ? (
                <>
                  <Loader2 size={18} className="spin" /> Placing Order...
                </>
              ) : (
                <>
                  Place Order · ₹{finalTotal} <ArrowRight size={17} />
                </>
              )}
            </button>

            <p className="checkout-secure-note">
              <ShieldCheck size={15} /> Encrypted demo checkout · Zero real payment
            </p>
          </aside>
        </form>
      </div>
    </main>
  );
}
