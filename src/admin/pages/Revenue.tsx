import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  IndianRupee,
  Info,
  RotateCcw,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDelivery } from '../../context/DeliveryContext';
import { useOrders } from '../../context/OrdersContext';
import type { PaymentStatus } from '../../types/admin.types';
import { RevenueChart } from '../components/RevenueChart';
import { StatCard } from '../components/StatCard';
import {
  PLATFORM_COMMISSION_RATE,
  SEED_ADMIN_ORDERS,
} from '../data/adminMockData';
import {
  computeDashboardMetrics,
  formatInr,
  mapLiveOrderToAdminView,
} from '../utils/adminMetrics';
import './Revenue.css';

const STATUS_PIE_COLORS: Record<string, string> = {
  Delivered: '#16a34a',
  'Out for Delivery': '#2563eb',
  Preparing: '#ff5a1f',
  Confirmed: '#6366f1',
  Cancelled: '#dc2626',
};

type PaymentFilter = 'all' | PaymentStatus;

export function Revenue() {
  const { user } = useAuth();
  const { partners } = useDelivery();
  const { orders: liveOrders } = useOrders();
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>('all');

  const allOrders = useMemo(() => {
    const mapped = liveOrders.map((order) =>
      mapLiveOrderToAdminView(order, user?.fullName ?? 'Customer')
    );
    return [...mapped, ...SEED_ADMIN_ORDERS];
  }, [liveOrders, user?.fullName]);

  const metrics = useMemo(
    () => computeDashboardMetrics(allOrders, partners),
    [allOrders, partners]
  );

  const paymentCounts = useMemo(() => {
    const counts: Record<PaymentStatus, { count: number; amount: number }> = {
      paid: { count: 0, amount: 0 },
      pending: { count: 0, amount: 0 },
      failed: { count: 0, amount: 0 },
      refunded: { count: 0, amount: 0 },
    };
    for (const order of allOrders) {
      counts[order.paymentStatus].count += 1;
      counts[order.paymentStatus].amount += order.amount;
    }
    return counts;
  }, [allOrders]);

  const statusPieData = useMemo(
    () =>
      [
        { name: 'Delivered', value: metrics.statusCounts.delivered },
        { name: 'Out for Delivery', value: metrics.statusCounts['out-for-delivery'] },
        { name: 'Preparing', value: metrics.statusCounts.preparing },
        { name: 'Confirmed', value: metrics.statusCounts.confirmed },
        { name: 'Cancelled', value: metrics.statusCounts.cancelled },
      ].filter((slice) => slice.value > 0),
    [metrics.statusCounts]
  );

  const filteredTransactions = useMemo(() => {
    if (paymentFilter === 'all') return allOrders;
    return allOrders.filter((order) => order.paymentStatus === paymentFilter);
  }, [allOrders, paymentFilter]);

  return (
    <div className="admin-revenue">
      <div className="admin-notice" role="note">
        <Info size={16} aria-hidden="true" />
        <span>
          <strong>Financial Distinction:</strong> Gross Order Value represents total
          customer payments to restaurants. Foodie&apos;s actual platform income is
          calculated separately at{' '}
          <strong>{Math.round(PLATFORM_COMMISSION_RATE * 100)}% commission</strong>{' '}
          after applicable refund deductions.
        </span>
      </div>

      {/* 8 Financial KPI Cards */}
      <section className="admin-kpi-grid" aria-label="Financial KPIs">
        <StatCard
          title="Gross Order Value"
          value={formatInr(metrics.grossRevenue)}
          subtitle="Total non-cancelled restaurant sales"
          icon={<IndianRupee size={20} />}
          tone="orange"
        />
        <StatCard
          title="Platform Commission"
          value={formatInr(Math.round(metrics.grossRevenue * PLATFORM_COMMISSION_RATE))}
          subtitle={`${Math.round(PLATFORM_COMMISSION_RATE * 100)}% gross platform fee`}
          icon={<Wallet size={20} />}
          tone="green"
        />
        <StatCard
          title="Net Platform Revenue"
          value={formatInr(metrics.netPlatformRevenue)}
          subtitle="After commission refund adjustment"
          icon={<TrendingUp size={20} />}
          tone="indigo"
        />
        <StatCard
          title="Average Order Value"
          value={formatInr(metrics.averageOrderValue)}
          subtitle="Across paid & active orders"
          icon={<IndianRupee size={20} />}
          tone="blue"
        />
        <StatCard
          title="Successful Payments"
          value={formatInr(paymentCounts.paid.amount)}
          subtitle={`${paymentCounts.paid.count} paid transactions`}
          icon={<CheckCircle2 size={20} />}
          tone="green"
        />
        <StatCard
          title="Pending Payments"
          value={formatInr(paymentCounts.pending.amount)}
          subtitle={`${paymentCounts.pending.count} COD / awaiting`}
          icon={<Clock size={20} />}
          tone="orange"
        />
        <StatCard
          title="Failed Payments"
          value={formatInr(paymentCounts.failed.amount)}
          subtitle={`${paymentCounts.failed.count} failed attempts`}
          icon={<AlertCircle size={20} />}
          tone="rose"
        />
        <StatCard
          title="Refund Amount"
          value={formatInr(paymentCounts.refunded.amount)}
          subtitle={`${paymentCounts.refunded.count} refunded orders`}
          icon={<RotateCcw size={20} />}
          tone="indigo"
        />
      </section>

      {/* Main Area Chart */}
      <RevenueChart />

      {/* Revenue by Restaurant + Order Status Donut */}
      <div className="admin-dash__split">
        <section className="admin-panel">
          <div className="admin-panel__head">
            <div>
              <h2>Revenue by Restaurant</h2>
              <p>Top kitchens from live orders</p>
            </div>
          </div>
          <div className="rev-chart-box">
            {metrics.topRestaurants.length === 0 ? (
              <div className="admin-empty-state admin-empty-state--tall">
                <strong>No restaurant revenue data yet</strong>
                <span>Sales by restaurant will appear once orders arrive.</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={270}>
                <BarChart
                  data={metrics.topRestaurants}
                  layout="vertical"
                  margin={{ top: 6, right: 20, left: 10, bottom: 6 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e6e8ee" horizontal={false} />
                  <XAxis
                    type="number"
                    tickFormatter={(val: number) => `₹${val}`}
                    tick={{ fill: '#6b7280', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={150}
                    tick={{ fill: '#374151', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [formatInr(Number(value ?? 0)), 'Revenue']}
                    contentStyle={{ borderRadius: '10px', border: '1px solid #e6e8ee' }}
                  />
                  <Bar dataKey="revenue" fill="#ff5a1f" radius={[0, 8, 8, 0]} barSize={22} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <div>
              <h2>Order Status Share</h2>
              <p>Distribution across {metrics.totalOrders} total orders</p>
            </div>
          </div>
          <div className="rev-chart-box">
            {statusPieData.length === 0 ? (
              <div className="admin-empty-state admin-empty-state--tall">
                <strong>No order status data yet</strong>
                <span>Status breakdown renders once orders are placed.</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={270}>
                <PieChart>
                  <Pie
                    data={statusPieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={62}
                    outerRadius={96}
                    paddingAngle={3}
                  >
                    {statusPieData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={STATUS_PIE_COLORS[entry.name] ?? '#94a3b8'}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [`${Number(value ?? 0)} orders`, String(name)]}
                    contentStyle={{ borderRadius: '10px', border: '1px solid #e6e8ee' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '0.82rem' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      </div>

      {/* Transaction History */}
      <section className="admin-panel">
        <div className="rev-table-head">
          <div>
            <h2>Transaction History</h2>
            <p>Showing {filteredTransactions.length} transactions</p>
          </div>
          <div className="rev-filter-pills" role="group" aria-label="Filter payments">
            {(['all', 'paid', 'pending', 'failed', 'refunded'] as PaymentFilter[]).map(
              (status) => (
                <button
                  key={status}
                  type="button"
                  className={`rev-pill ${
                    paymentFilter === status ? 'rev-pill--active' : ''
                  }`}
                  onClick={() => setPaymentFilter(status)}
                >
                  {status}
                </button>
              )
            )}
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="admin-empty-state">
            <strong>No transactions recorded yet</strong>
            <span>Completed and pending order payments will appear here.</span>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Restaurant</th>
                  <th>Method</th>
                  <th>Gross Amount</th>
                  <th>Platform Fee (18%)</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>
                      <strong>{tx.id}</strong>
                    </td>
                    <td>{tx.customerName}</td>
                    <td>{tx.restaurantName}</td>
                    <td>{tx.paymentMethod.toUpperCase()}</td>
                    <td>
                      <strong>{formatInr(tx.amount)}</strong>
                    </td>
                    <td>
                      {tx.orderStatus === 'cancelled'
                        ? '₹0'
                        : formatInr(Math.round(tx.amount * PLATFORM_COMMISSION_RATE))}
                    </td>
                    <td>
                      <span className={`pay-pill pay-pill--${tx.paymentStatus}`}>
                        {tx.paymentStatus}
                      </span>
                    </td>
                    <td>{tx.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
