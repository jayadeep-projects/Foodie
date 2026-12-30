import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  IndianRupee,
  Info,
  ShoppingBag,
  Star,
  Store,
  Truck,
  Users,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDelivery } from '../../context/DeliveryContext';
import { useOrders } from '../../context/OrdersContext';
import { FOODS, POPULAR_DISHES } from '../../data/foods';
import { RESTAURANTS } from '../../data/restaurants';
import type { OrderStatus } from '../../types';
import { RevenueChart } from '../components/RevenueChart';
import { StatCard } from '../components/StatCard';
import {
  PLATFORM_COMMISSION_RATE,
  SEED_ADMIN_ORDERS,
  SEED_REVIEWS,
} from '../data/adminMockData';
import {
  computeDashboardMetrics,
  formatInr,
  mapLiveOrderToAdminView,
} from '../utils/adminMetrics';
import './Dashboard.css';

const STATUS_META: {
  key: OrderStatus;
  label: string;
  colorClass: string;
}[] = [
  { key: 'delivered', label: 'Delivered', colorClass: 'bar--green' },
  { key: 'out-for-delivery', label: 'Out for Delivery', colorClass: 'bar--blue' },
  { key: 'preparing', label: 'Preparing', colorClass: 'bar--orange' },
  { key: 'confirmed', label: 'Confirmed', colorClass: 'bar--indigo' },
  { key: 'cancelled', label: 'Cancelled', colorClass: 'bar--red' },
];

export function Dashboard() {
  const { user, registeredAccounts } = useAuth();
  const { partners } = useDelivery();
  const { orders: liveOrders } = useOrders();

  const mergedOrders = useMemo(() => {
    const mappedLive = liveOrders.map((order) =>
      mapLiveOrderToAdminView(order, user?.fullName ?? 'Customer')
    );
    return [...mappedLive, ...SEED_ADMIN_ORDERS];
  }, [liveOrders, user?.fullName]);

  const metrics = useMemo(
    () => computeDashboardMetrics(mergedOrders, partners, SEED_REVIEWS),
    [mergedOrders, partners]
  );

  const avgRestaurantRating = useMemo(() => {
    if (RESTAURANTS.length === 0) return '0.0';
    const sum = RESTAURANTS.reduce((acc, r) => acc + r.rating, 0);
    return (sum / RESTAURANTS.length).toFixed(1);
  }, []);

  const totalCustomers = registeredAccounts.filter(
    (acc) => acc.user.role === 'customer'
  ).length;

  const recentOrders = mergedOrders.slice(0, 6);

  return (
    <div className="admin-dash">
      {/* Honest Data Source Notice */}
      <div className="admin-notice" role="note">
        <Info size={16} aria-hidden="true" />
        <span>
          <strong>Live Data Only:</strong> Seed operational data is cleared (
          <code>null</code>). Showing <strong>{liveOrders.length}</strong> live
          order{liveOrders.length === 1 ? '' : 's'},{' '}
          <strong>{totalCustomers}</strong> registered customer
          {totalCustomers === 1 ? '' : 's'}, and{' '}
          <strong>{metrics.totalPartners}</strong> delivery partners. Storefront
          catalog: {RESTAURANTS.length} restaurants &amp; {FOODS.length} dishes.
        </span>
      </div>

      {/* 8 KPI Cards */}
      <section className="admin-kpi-grid" aria-label="Business KPIs">
        <StatCard
          title="Gross Order Value"
          value={formatInr(metrics.grossRevenue)}
          subtitle={`Net commission (${Math.round(PLATFORM_COMMISSION_RATE * 100)}%): ${formatInr(metrics.netPlatformRevenue)}`}
          icon={<IndianRupee size={20} />}
          tone="orange"
        />
        <StatCard
          title="Total Orders"
          value={metrics.totalOrders.toLocaleString('en-IN')}
          subtitle={`${metrics.statusCounts.delivered} delivered · ${metrics.statusCounts.cancelled} cancelled`}
          icon={<ShoppingBag size={20} />}
          tone="blue"
        />
        <StatCard
          title="Total Customers"
          value={totalCustomers.toLocaleString('en-IN')}
          subtitle="Registered in this browser"
          icon={<Users size={20} />}
          tone="indigo"
        />
        <StatCard
          title="Active Restaurants"
          value={RESTAURANTS.length.toString()}
          subtitle={`${FOODS.length} dishes across all menus`}
          icon={<Store size={20} />}
          tone="green"
        />
        <StatCard
          title="Average Order Value"
          value={formatInr(metrics.averageOrderValue)}
          subtitle="Excludes cancelled orders"
          icon={<Wallet size={20} />}
          tone="orange"
        />
        <StatCard
          title="Avg. Restaurant Rating"
          value={`${avgRestaurantRating} / 5`}
          subtitle={`Across ${RESTAURANTS.length} partner kitchens`}
          icon={<Star size={20} />}
          tone="green"
        />
        <StatCard
          title="Avg. Delivery Rating"
          value={
            metrics.totalPartners > 0
              ? `${metrics.averageDeliveryRating} / 5`
              : '—'
          }
          subtitle={
            metrics.totalPartners > 0
              ? 'From delivery partner feedback'
              : 'No delivery ratings yet'
          }
          icon={<Truck size={20} />}
          tone="blue"
        />
        <StatCard
          title="Delivery Partners"
          value={metrics.totalPartners.toString()}
          subtitle={`${metrics.availablePartners} available right now`}
          icon={<UtensilsCrossed size={20} />}
          tone="rose"
        />
      </section>

      {/* Interactive Recharts Revenue & Commission Trend */}
      <RevenueChart />

      {/* Middle Row: Order Status Breakdown + Top Restaurants */}
      <div className="admin-dash__split">
        <section className="admin-panel">
          <div className="admin-panel__head">
            <div>
              <h2>Order Status Distribution</h2>
              <p>Live breakdown across all {metrics.totalOrders} orders</p>
            </div>
            <Link to="/admin/orders" className="admin-panel__link">
              Manage orders <ArrowRight size={14} />
            </Link>
          </div>

          {metrics.totalOrders === 0 ? (
            <div className="admin-empty-state">
              <strong>No orders recorded yet</strong>
              <span>Order status percentages will populate after checkout.</span>
            </div>
          ) : (
            <div className="status-bars">
              {STATUS_META.map((item) => {
                const count = metrics.statusCounts[item.key];
                const pct =
                  metrics.totalOrders > 0
                    ? Math.round((count / metrics.totalOrders) * 100)
                    : 0;
                return (
                  <div key={item.key} className="status-bar-row">
                    <div className="status-bar-row__head">
                      <span>{item.label}</span>
                      <strong>
                        {count} ({pct}%)
                      </strong>
                    </div>
                    <div className="status-bar-track">
                      <div
                        className={`status-bar-fill ${item.colorClass}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <div>
              <h2>Top Performing Restaurants</h2>
              <p>Ranked by non-cancelled order value</p>
            </div>
            <Link to="/admin/restaurants" className="admin-panel__link">
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {metrics.topRestaurants.length === 0 ? (
            <div className="admin-empty-state">
              <strong>No restaurant sales yet</strong>
              <span>Top kitchens appear once customer orders are placed.</span>
            </div>
          ) : (
            <ul className="admin-rank-list">
              {metrics.topRestaurants.map((rest, index) => (
                <li key={rest.name} className="admin-rank-item">
                  <span className="admin-rank-num">{index + 1}</span>
                  <div className="admin-rank-info">
                    <strong>{rest.name}</strong>
                    <span>
                      {rest.orders} {rest.orders === 1 ? 'order' : 'orders'}
                    </span>
                  </div>
                  <strong className="admin-rank-val">{formatInr(rest.revenue)}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Bottom Row: Recent Orders + Popular Dishes */}
      <div className="admin-dash__split admin-dash__split--wide">
        <section className="admin-panel">
          <div className="admin-panel__head">
            <div>
              <h2>Recent Orders</h2>
              <p>Latest customer orders recorded in this browser</p>
            </div>
            <Link to="/admin/orders" className="admin-panel__link">
              Full orders table <ArrowRight size={14} />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="admin-empty-state">
              <strong>No orders placed yet</strong>
              <span>New orders from Checkout will show up here automatically.</span>
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Restaurant</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <strong>{order.id}</strong>
                      </td>
                      <td>{order.customerName}</td>
                      <td>{order.restaurantName}</td>
                      <td>
                        <strong>{formatInr(order.amount)}</strong>
                      </td>
                      <td>
                        <span className={`pay-pill pay-pill--${order.paymentStatus}`}>
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td>
                        <span className={`ord-pill ord-pill--${order.orderStatus}`}>
                          {order.orderStatus.replace(/-/g, ' ')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <div>
              <h2>Most Popular Dishes</h2>
              <p>Top rated items from the live menu</p>
            </div>
            <Link to="/admin/food-management" className="admin-panel__link">
              Menu <ArrowRight size={14} />
            </Link>
          </div>

          <ul className="admin-dish-list">
            {POPULAR_DISHES.slice(0, 5).map((dish) => (
              <li key={dish.id} className="admin-dish-item">
                <img src={dish.image} alt={dish.name} />
                <div className="admin-dish-item__info">
                  <strong>{dish.name}</strong>
                  <span>{dish.restaurantName}</span>
                </div>
                <div className="admin-dish-item__meta">
                  <strong>₹{dish.price}</strong>
                  <span>★ {dish.rating.toFixed(1)}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
