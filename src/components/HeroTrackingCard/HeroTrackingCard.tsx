import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Maximize2,
  Minimize2,
  Package,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { filterOrdersForUser, useOrders } from '../../context/OrdersContext';
import { useReviews } from '../../context/ReviewsContext';
import { RESTAURANTS } from '../../data/restaurants';
import type { Order, OrderStatus } from '../../types';
import { buildRouteCoordinates } from '../../utils/deliveryAssignment';
import {
  formatCountdownClock,
  getOrderTiming,
} from '../../utils/orderLifecycle';
import { computeRestaurantRatingMap } from '../../utils/ratingHelpers';
import './HeroTrackingCard.css';

const DEFAULT_CITY_CENTER: [number, number] = [12.9716, 77.5946];

const BASE_PROGRESS: Record<OrderStatus, number> = {
  confirmed: 0.08,
  preparing: 0.22,
  'out-for-delivery': 0.56,
  delivered: 1,
  cancelled: 0,
};

function createHeroPin(label: string, variant: 'rest' | 'home' | 'rider' | 'city') {
  return L.divIcon({
    className: 'hero-map-pin-wrap',
    html: `<div class="hero-map-pin hero-map-pin--${variant}">${label}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

function interpolate(
  start: { lat: number; lng: number },
  end: { lat: number; lng: number },
  t: number
): [number, number] {
  const c = Math.min(1, Math.max(0, t));
  return [start.lat + (end.lat - start.lat) * c, start.lng + (end.lng - start.lng) * c];
}

export function HeroTrackingCard() {
  const { user } = useAuth();
  const { orders } = useOrders();
  const { reviews } = useReviews();

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const riderMarkerRef = useRef<L.Marker | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [isMaximized, setIsMaximized] = useState<boolean>(false);

  const userOrders = useMemo(
    () => filterOrdersForUser(orders, user),
    [orders, user]
  );

  const isReturningUser = Boolean(user) && userOrders.length > 0;

  const featuredOrder: Order | null = useMemo(() => {
    if (!isReturningUser) return null;
    const alive = userOrders.find(
      (ord) => ord.status !== 'delivered' && ord.status !== 'cancelled'
    );
    return alive ?? userOrders[0] ?? null;
  }, [isReturningUser, userOrders]);

  const isOrderAlive =
    featuredOrder !== null &&
    featuredOrder.status !== 'delivered' &&
    featuredOrder.status !== 'cancelled';

  const restaurantRatings = useMemo(
    () => computeRestaurantRatingMap(reviews),
    [reviews]
  );

  const restaurantInfo = useMemo(() => {
    if (!featuredOrder) return null;
    const name = featuredOrder.items[0]?.food.restaurantName ?? 'Foodie Kitchen';
    const liveRate = restaurantRatings.get(name.trim().toLowerCase());
    const catalogMatch = RESTAURANTS.find(
      (r) => r.name.toLowerCase() === name.toLowerCase()
    );
    const rating = liveRate ? liveRate.avg : catalogMatch?.rating ?? 4.6;
    return { name, rating };
  }, [featuredOrder, restaurantRatings]);

  const routeEndpoints = useMemo(() => {
    if (!featuredOrder) return null;
    if (featuredOrder.restaurantCoords && featuredOrder.customerCoords) {
      return {
        restaurantCoords: featuredOrder.restaurantCoords,
        customerCoords: featuredOrder.customerCoords,
      };
    }
    return buildRouteCoordinates(featuredOrder.id);
  }, [featuredOrder]);

  // Live 1-second timer tick only when an order is alive
  useEffect(() => {
    if (!isOrderAlive) return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [isOrderAlive]);

  const timing = useMemo(
    () => (featuredOrder ? getOrderTiming(featuredOrder, nowMs) : null),
    [featuredOrder, nowMs]
  );

  const riderProgress = useMemo(() => {
    if (!featuredOrder) return 0;
    if (featuredOrder.status === 'delivered') return 1;
    if (featuredOrder.status === 'cancelled') return 0;
    if (timing) {
      return Math.max(BASE_PROGRESS[featuredOrder.status], timing.elapsedFraction);
    }
    return BASE_PROGRESS[featuredOrder.status];
  }, [featuredOrder, timing]);

  // Render Leaflet map (live route for returning users, normal city map for new users)
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = L.map(mapContainerRef.current, {
      scrollWheelZoom: false,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
    }).addTo(map);

    if (featuredOrder && routeEndpoints) {
      const restPt: [number, number] = [
        routeEndpoints.restaurantCoords.lat,
        routeEndpoints.restaurantCoords.lng,
      ];
      const custPt: [number, number] = [
        routeEndpoints.customerCoords.lat,
        routeEndpoints.customerCoords.lng,
      ];

      L.polyline([restPt, custPt], {
        color: '#ff5a1f',
        weight: 4,
        opacity: 0.9,
        dashArray: '8 7',
      }).addTo(map);

      L.marker(restPt, { icon: createHeroPin('R', 'rest') }).addTo(map);
      L.marker(custPt, { icon: createHeroPin('H', 'home') }).addTo(map);

      const riderPt = interpolate(
        routeEndpoints.restaurantCoords,
        routeEndpoints.customerCoords,
        riderProgress
      );
      const riderMarker = L.marker(riderPt, {
        icon: createHeroPin('🛵', 'rider'),
      }).addTo(map);
      riderMarkerRef.current = riderMarker;

      map.fitBounds(L.latLngBounds([restPt, custPt]), { padding: [46, 46] });
    } else {
      map.setView(DEFAULT_CITY_CENTER, 12);
      L.marker(DEFAULT_CITY_CENTER, { icon: createHeroPin('F', 'city') }).addTo(
        map
      );
      riderMarkerRef.current = null;
    }

    mapRef.current = map;

    const t = window.setTimeout(() => map.invalidateSize(), 180);
    return () => {
      window.clearTimeout(t);
      map.remove();
      mapRef.current = null;
      riderMarkerRef.current = null;
    };
  }, [featuredOrder?.id, featuredOrder?.status, routeEndpoints]);

  // Re-fit & redraw Leaflet tiles whenever user maximizes or minimizes the map
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const map = mapRef.current;
      if (!map) return;
      map.invalidateSize();
      if (featuredOrder && routeEndpoints) {
        const restPt: [number, number] = [
          routeEndpoints.restaurantCoords.lat,
          routeEndpoints.restaurantCoords.lng,
        ];
        const custPt: [number, number] = [
          routeEndpoints.customerCoords.lat,
          routeEndpoints.customerCoords.lng,
        ];
        map.fitBounds(L.latLngBounds([restPt, custPt]), {
          padding: isMaximized ? [64, 64] : [46, 46],
        });
      }
      if (isMaximized) {
        map.scrollWheelZoom.enable();
      } else {
        map.scrollWheelZoom.disable();
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [isMaximized, featuredOrder, routeEndpoints]);

  useEffect(() => {
    if (!isMaximized) return;
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMaximized(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isMaximized]);

  useEffect(() => {
    if (!riderMarkerRef.current || !routeEndpoints) return;
    riderMarkerRef.current.setLatLng(
      interpolate(
        routeEndpoints.restaurantCoords,
        routeEndpoints.customerCoords,
        riderProgress
      )
    );
  }, [riderProgress, routeEndpoints]);

  const itemsSummary = featuredOrder
    ? featuredOrder.items
        .map((item) =>
          item.quantity > 1 ? `${item.quantity}× ${item.food.name}` : item.food.name
        )
        .join(', ')
    : '';

  return (
    <div className="hero__visual">
      {isMaximized && (
        <div
          className="hero-map-backdrop"
          onClick={() => setIsMaximized(false)}
          aria-hidden="true"
        />
      )}
      <div
        className={`hero-map-stage ${
          isMaximized ? 'hero-map-stage--maximized' : ''
        }`}
      >
        <div
          className={`hero__image-frame hero-map-frame ${
            isMaximized ? 'hero-map-frame--maximized' : ''
          }`}
        >
          <div
            ref={mapContainerRef}
            className="hero-map-canvas"
            aria-label={
              featuredOrder
                ? `Live tracking map for order ${featuredOrder.id}`
                : 'Bengaluru delivery map'
            }
          />
        </div>

        {/* Maximize / Minimize Button */}
        <button
          type="button"
          className="hero-map-expand-btn"
          onClick={() => setIsMaximized((prev) => !prev)}
          aria-label={isMaximized ? 'Minimize map' : 'Maximize map'}
          title={isMaximized ? 'Minimize map' : 'Maximize map'}
        >
          {isMaximized ? (
            <>
              <Minimize2 size={14} /> Minimize
            </>
          ) : (
            <>
              <Maximize2 size={14} /> Maximize
            </>
          )}
        </button>

        {/* Top-Left Floating Card: Live Timer (alive) | Green Check (delivered) | 0 (new user) */}
        <div className="hero__floating-card hero__floating-card--top hero-float-elevated">
          <span
            className={`hero__floating-icon ${
              featuredOrder?.status === 'delivered'
                ? 'hero__floating-icon--green'
                : ''
            }`}
          >
            {featuredOrder?.status === 'delivered' ? (
              <CheckCircle2 size={19} strokeWidth={2.4} />
            ) : isOrderAlive ? (
              <Truck size={18} />
            ) : (
              <Clock size={18} />
            )}
          </span>
          <div>
            <strong>
              {featuredOrder?.status === 'delivered'
                ? 'Delivered'
                : isOrderAlive
                ? 'Live Tracking'
                : 'Delivery Timer'}
            </strong>
            {isOrderAlive && timing ? (
              <span className="hero-live-timer">
                {formatCountdownClock(timing.remainingMs)} left
              </span>
            ) : featuredOrder ? (
              <span>
                {featuredOrder.status === 'delivered'
                  ? `Delivered · ${featuredOrder.etaMinutes ?? 30} min`
                  : featuredOrder.estimatedDelivery}
              </span>
            ) : (
              <span className="hero-live-timer">0</span>
            )}
          </div>
        </div>

        {/* Bottom-Right Floating Card: Restaurant Name + Rating (returning) OR Place Order (new user) */}
        {featuredOrder && restaurantInfo ? (
          <div className="hero__floating-card hero__floating-card--bottom hero-float-elevated">
            <span className="hero__floating-icon hero__floating-icon--green">
              <Star size={17} fill="#16a34a" stroke="#16a34a" />
            </span>
            <div>
              <strong>{restaurantInfo.name}</strong>
              <span>★ {restaurantInfo.rating.toFixed(1)} Restaurant Rating</span>
            </div>
          </div>
        ) : (
          <Link
            to="/restaurants"
            className="hero__floating-card hero__floating-card--bottom hero-float-elevated hero-place-order-card"
          >
            <span className="hero__floating-icon hero__floating-icon--orange-solid">
              <ShoppingBag size={17} />
            </span>
            <div>
              <strong>Place Order</strong>
              <span>Explore restaurants →</span>
            </div>
          </Link>
        )}
      </div>

      {/* Recent Order Row & My Orders Button — ONLY for returning users */}
      {isReturningUser && featuredOrder && (
        <div className="hero-recent-order">
          <div className="hero-recent-order__row">
            <span className="hero-recent-order__icon" aria-hidden="true">
              <Package size={16} />
            </span>
            <div className="hero-recent-order__info">
              <div className="hero-recent-order__top">
                <strong>Recent: {featuredOrder.id}</strong>
                <span
                  className={`hero-ord-pill hero-ord-pill--${featuredOrder.status}`}
                >
                  {featuredOrder.status.replace(/-/g, ' ')}
                </span>
              </div>
              <p title={itemsSummary}>{itemsSummary}</p>
            </div>
            <strong className="hero-recent-order__price">
              ₹{featuredOrder.summary.total}
            </strong>
          </div>

          <Link to="/orders" className="btn btn-primary hero-my-orders-btn">
            My Orders <ArrowRight size={15} />
          </Link>
        </div>
      )}
    </div>
  );
}
