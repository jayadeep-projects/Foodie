import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Bike,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import type { Order, OrderStatus } from '../../types';
import {
  buildRouteCoordinates,
  formatExpectedTime,
} from '../../utils/deliveryAssignment';
import {
  formatCountdownClock,
  getOrderTiming,
} from '../../utils/orderLifecycle';
import './OrderTrackingMap.css';

interface OrderTrackingMapProps {
  order: Order;
  compact?: boolean;
}

const STEPS: { id: OrderStatus; label: string }[] = [
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'preparing', label: 'Preparing' },
  { id: 'out-for-delivery', label: 'On the way' },
  { id: 'delivered', label: 'Delivered' },
];

const BASE_PROGRESS: Record<OrderStatus, number> = {
  confirmed: 0.06,
  preparing: 0.18,
  'out-for-delivery': 0.52,
  delivered: 1,
  cancelled: 0,
};

function createBadgeIcon(label: string, variant: 'rest' | 'home' | 'rider') {
  return L.divIcon({
    className: 'tracking-pin-wrap',
    html: `<div class="tracking-pin tracking-pin--${variant}">${label}</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
}

function interpolateCoord(
  start: { lat: number; lng: number },
  end: { lat: number; lng: number },
  t: number
): [number, number] {
  const clamped = Math.min(1, Math.max(0, t));
  return [
    start.lat + (end.lat - start.lat) * clamped,
    start.lng + (end.lng - start.lng) * clamped,
  ];
}

export function OrderTrackingMap({
  order,
  compact = false,
}: OrderTrackingMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const riderMarkerRef = useRef<L.Marker | null>(null);

  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const endpoints = useMemo(() => {
    if (order.restaurantCoords && order.customerCoords) {
      return {
        restaurantCoords: order.restaurantCoords,
        customerCoords: order.customerCoords,
      };
    }
    return buildRouteCoordinates(order.id);
  }, [order.id, order.restaurantCoords, order.customerCoords]);

  const restaurantName = order.items[0]?.food.restaurantName ?? 'Foodie Kitchen';

  // Live 1-second countdown tick while order is active
  useEffect(() => {
    if (order.status === 'delivered' || order.status === 'cancelled') return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [order.status]);

  const timing = useMemo(() => getOrderTiming(order, nowMs), [order, nowMs]);

  const riderProgress = useMemo(() => {
    if (order.status === 'delivered') return 1;
    if (order.status === 'cancelled') return 0;
    if (timing) {
      return Math.max(BASE_PROGRESS[order.status], timing.elapsedFraction);
    }
    return BASE_PROGRESS[order.status];
  }, [order.status, timing]);

  // Initialize Leaflet map
  useEffect(() => {
    if (!containerRef.current || order.status === 'cancelled') return;

    const restLatLng: [number, number] = [
      endpoints.restaurantCoords.lat,
      endpoints.restaurantCoords.lng,
    ];
    const custLatLng: [number, number] = [
      endpoints.customerCoords.lat,
      endpoints.customerCoords.lng,
    ];

    const map = L.map(containerRef.current, {
      scrollWheelZoom: false,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    L.polyline([restLatLng, custLatLng], {
      color: '#ff5a1f',
      weight: 4,
      opacity: 0.85,
      dashArray: '8 8',
    }).addTo(map);

    L.marker(restLatLng, { icon: createBadgeIcon('R', 'rest') })
      .addTo(map)
      .bindPopup(`<strong>${restaurantName}</strong><br/>Pickup location`);

    L.marker(custLatLng, { icon: createBadgeIcon('H', 'home') })
      .addTo(map)
      .bindPopup(
        `<strong>${order.deliveryAddress.label}</strong><br/>${order.deliveryAddress.street}`
      );

    const riderCoord = interpolateCoord(
      endpoints.restaurantCoords,
      endpoints.customerCoords,
      riderProgress
    );
    const riderMarker = L.marker(riderCoord, {
      icon: createBadgeIcon('🛵', 'rider'),
    })
      .addTo(map)
      .bindPopup(
        `<strong>${order.deliveryPartnerName ?? 'Delivery Partner'}</strong><br/>${order.deliveryPartnerPhone ?? ''}`
      );

    riderMarkerRef.current = riderMarker;
    mapRef.current = map;

    const bounds = L.latLngBounds([restLatLng, custLatLng]);
    map.fitBounds(bounds, { padding: [36, 36] });

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 180);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      riderMarkerRef.current = null;
    };
  }, [
    endpoints,
    order.id,
    order.deliveryAddress.label,
    order.deliveryAddress.street,
    order.deliveryPartnerName,
    order.deliveryPartnerPhone,
    order.status,
    restaurantName,
  ]);

  // Smoothly update rider position as countdown progresses
  useEffect(() => {
    if (!riderMarkerRef.current) return;
    const nextCoord = interpolateCoord(
      endpoints.restaurantCoords,
      endpoints.customerCoords,
      riderProgress
    );
    riderMarkerRef.current.setLatLng(nextCoord);
  }, [riderProgress, endpoints]);

  const currentStepIdx = STEPS.findIndex((s) => s.id === order.status);
  const progressPct =
    order.status === 'delivered'
      ? 100
      : timing
      ? Math.round(timing.elapsedFraction * 100)
      : 0;

  const partnerInitials = (order.deliveryPartnerName ?? 'DP')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  if (order.status === 'cancelled') {
    return (
      <div className="tracking-cancelled">
        <strong>Order cancelled</strong>
        {order.cancellationReason && <p>Reason: {order.cancellationReason}</p>}
      </div>
    );
  }

  return (
    <div className={`tracking-panel ${compact ? 'tracking-panel--compact' : ''}`}>
      {/* Live Countdown ETA Banner */}
      <div
        className={`tracking-eta-bar ${
          order.status === 'delivered' ? 'tracking-eta-bar--done' : ''
        }`}
      >
        <div className="tracking-eta-bar__left">
          {order.status === 'delivered' ? (
            <CheckCircle2 size={17} strokeWidth={2.4} />
          ) : (
            <Clock size={16} />
          )}
          {order.status === 'delivered' ? (
            <strong>Delivered on time! Enjoy your fresh meal.</strong>
          ) : timing ? (
            <span>
              Countdown:{' '}
              <strong className="tracking-countdown-clock">
                {formatCountdownClock(timing.remainingMs)}
              </strong>{' '}
              left · Expected by {formatExpectedTime(order.expectedDeliveryAt)}
            </span>
          ) : (
            <strong>Preparing timer ({order.estimatedDelivery})...</strong>
          )}
        </div>
        <span className="tracking-eta-bar__promise">
          <ShieldCheck size={14} /> Promised: {order.etaMinutes ?? 30} min
        </span>
      </div>

      {/* Elapsed Progress Bar */}
      <div className="tracking-progress-track" aria-label={`Delivery progress ${progressPct}%`}>
        <div
          className={`tracking-progress-fill ${
            order.status === 'delivered' ? 'tracking-progress-fill--done' : ''
          }`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Status Tabs: Completed (Green ✓) | Current (Highlighted) | Upcoming (In-progress tint) */}
      <div className="tracking-steps" role="list" aria-label="Live order progress">
        {STEPS.map((step, idx) => {
          const isDone =
            order.status === 'delivered' || idx < currentStepIdx;
          const isCurrent =
            order.status !== 'delivered' && idx === currentStepIdx;
          const stateClass = isDone
            ? 'tracking-step--done'
            : isCurrent
            ? 'tracking-step--current'
            : 'tracking-step--upcoming';

          return (
            <div
              key={step.id}
              role="listitem"
              aria-current={isCurrent ? 'step' : undefined}
              className={`tracking-step ${stateClass}`}
            >
              <span className="tracking-step__dot">
                {isDone ? (
                  <Check size={13} strokeWidth={3} />
                ) : step.id === 'confirmed' ? (
                  <Check size={12} />
                ) : step.id === 'preparing' ? (
                  <UtensilsCrossed size={12} />
                ) : step.id === 'out-for-delivery' ? (
                  <Bike size={13} />
                ) : (
                  <MapPin size={12} />
                )}
              </span>
              <span className="tracking-step__label">{step.label}</span>
            </div>
          );
        })}
      </div>

      {/* Interactive Leaflet Map */}
      <div className="tracking-map-wrap">
        <div ref={containerRef} className="tracking-map" />
        <div className="tracking-map-legend">
          <span>
            <i className="legend-dot legend-dot--rest" /> Restaurant
          </span>
          <span>
            <i className="legend-dot legend-dot--rider" /> Live Partner
          </span>
          <span>
            <i className="legend-dot legend-dot--home" /> Your Location
          </span>
        </div>
      </div>

      {/* Assigned Delivery Partner Details Card */}
      <div className="partner-track-card">
        <div className="partner-track-card__left">
          <span className="partner-track-card__avatar" aria-hidden="true">
            {partnerInitials}
          </span>
          <div className="partner-track-card__info">
            <div className="partner-track-card__name-row">
              <strong>
                {order.deliveryPartnerName ?? 'Assigning delivery partner...'}
              </strong>
              {typeof order.deliveryPartnerRating === 'number' &&
                order.deliveryPartnerRating > 0 && (
                  <span className="partner-rating-pill">
                    <Star size={11} /> {order.deliveryPartnerRating.toFixed(1)}
                  </span>
                )}
            </div>
            <span className="partner-track-card__vehicle">
              {order.deliveryPartnerVehicle ?? 'Delivery Executive'}
            </span>
            {order.deliveryPartnerPhone && (
              <span className="partner-track-card__phone">
                <Phone size={12} /> {order.deliveryPartnerPhone}
              </span>
            )}
          </div>
        </div>

        {order.deliveryPartnerPhone && (
          <a
            href={`tel:${order.deliveryPartnerPhone.replace(/\s+/g, '')}`}
            className="btn btn-primary partner-call-btn"
          >
            <Phone size={14} /> Call Partner
          </a>
        )}
      </div>
    </div>
  );
}
