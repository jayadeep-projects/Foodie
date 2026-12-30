import { useEffect, useMemo, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Eye,
  IndianRupee,
  Info,
  Repeat,
  Search,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrdersContext';
import type { CustomerSummary } from '../../types/admin.types';
import { StatCard } from '../components/StatCard';
import { formatInr, mapLiveOrderToAdminView } from '../utils/adminMetrics';
import { buildCustomerSummaries } from '../utils/customerMetrics';
import './Customers.css';

interface CustomersProps {
  onNotify: (message: string) => void;
}

const INACTIVE_CUSTOMERS_KEY = 'foodie_admin_inactive_customers';

type StatusFilter = 'all' | 'active' | 'inactive';

function loadInactiveIds(): string[] {
  try {
    const raw = localStorage.getItem(INACTIVE_CUSTOMERS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

export function Customers({ onNotify }: CustomersProps) {
  const { registeredAccounts } = useAuth();
  const { orders: liveOrders } = useOrders();
  const [inactiveIds, setInactiveIds] = useState<string[]>(loadInactiveIds);
  const [query, setQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [viewingCustomer, setViewingCustomer] =
    useState<CustomerSummary | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(INACTIVE_CUSTOMERS_KEY, JSON.stringify(inactiveIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [inactiveIds]);

  const metrics = useMemo(
    () =>
      buildCustomerSummaries(
        registeredAccounts.map((acc) => acc.user),
        liveOrders,
        inactiveIds
      ),
    [registeredAccounts, liveOrders, inactiveIds]
  );

  const filteredCustomers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return metrics.customers.filter((customer) => {
      if (statusFilter !== 'all' && customer.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        customer.fullName.toLowerCase().includes(q) ||
        customer.email.toLowerCase().includes(q) ||
        customer.phone.toLowerCase().includes(q)
      );
    });
  }, [metrics.customers, query, statusFilter]);

  const toggleCustomerStatus = (customer: CustomerSummary) => {
    const isInactive = inactiveIds.includes(customer.id);
    setInactiveIds((prev) =>
      isInactive
        ? prev.filter((id) => id !== customer.id)
        : [...prev, customer.id]
    );
    onNotify(
      `Account for "${customer.fullName}" marked as ${
        isInactive ? 'active' : 'inactive'
      }.`
    );
  };

  const viewingOrders = useMemo(() => {
    if (!viewingCustomer) return [];
    const emailLower = viewingCustomer.email.toLowerCase();
    return liveOrders
      .filter(
        (ord) =>
          ord.userId === viewingCustomer.id ||
          (ord.customerEmail ?? '').toLowerCase() === emailLower
      )
      .map((ord) => mapLiveOrderToAdminView(ord, viewingCustomer.fullName));
  }, [viewingCustomer, liveOrders]);

  return (
    <div className="admin-customers">
      <div className="admin-notice" role="note">
        <Info size={16} aria-hidden="true" />
        <span>
          <strong>Live Registered Customers Only:</strong> No seed customer
          profiles loaded. Accounts registered via <code>/register</code> and
          their Checkout orders appear here dynamically.
        </span>
      </div>

      <section className="admin-kpi-grid" aria-label="Customer KPIs">
        <StatCard
          title="Total Customers"
          value={metrics.totalCustomers.toString()}
          subtitle="Registered in this browser"
          icon={<Users size={20} />}
          tone="indigo"
        />
        <StatCard
          title="Active Customers"
          value={metrics.activeCustomers.toString()}
          subtitle="Enabled accounts"
          icon={<UserCheck size={20} />}
          tone="green"
        />
        <StatCard
          title="Repeat Customers"
          value={metrics.repeatCustomers.toString()}
          subtitle="2 or more orders placed"
          icon={<Repeat size={20} />}
          tone="blue"
        />
        <StatCard
          title="Total Customer Spend"
          value={formatInr(metrics.totalSpending)}
          subtitle="Non-cancelled orders"
          icon={<IndianRupee size={20} />}
          tone="orange"
        />
      </section>

      <section className="admin-panel">
        <div className="catalog-toolbar">
          <div className="orders-search">
            <Search size={16} className="orders-search__icon" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search name, email, or phone..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search customers"
            />
          </div>

          <div className="catalog-toolbar__right">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              aria-label="Filter by account status"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {filteredCustomers.length === 0 ? (
          <div className="admin-empty-state admin-empty-state--tall">
            <strong>
              {metrics.totalCustomers === 0
                ? 'No registered customers yet'
                : 'No customers match your filters'}
            </strong>
            <span>
              {metrics.totalCustomers === 0
                ? 'When customers sign up on /register, their profiles and spending appear here.'
                : 'Try adjusting your search or status filter.'}
            </span>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Total Orders</th>
                  <th>Total Spending</th>
                  <th>Status</th>
                  <th className="order-table__actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <strong>{customer.fullName}</strong>
                    </td>
                    <td>{customer.email}</td>
                    <td>{customer.phone}</td>
                    <td>{customer.totalOrders}</td>
                    <td>
                      <strong>{formatInr(customer.totalSpent)}</strong>
                    </td>
                    <td>
                      <span
                        className={`cust-pill cust-pill--${customer.status}`}
                      >
                        {customer.status}
                      </span>
                    </td>
                    <td className="order-table__actions-col">
                      <div className="order-table__actions">
                        <button
                          type="button"
                          className="ord-action-btn"
                          title="View profile & orders"
                          onClick={() => setViewingCustomer(customer)}
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          className={`ord-action-btn ${
                            customer.status === 'active'
                              ? 'ord-action-btn--danger'
                              : 'ord-action-btn--success'
                          }`}
                          title={
                            customer.status === 'active'
                              ? 'Deactivate account'
                              : 'Activate account'
                          }
                          onClick={() => toggleCustomerStatus(customer)}
                        >
                          {customer.status === 'active' ? (
                            <Ban size={15} />
                          ) : (
                            <CheckCircle2 size={15} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {viewingCustomer && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setViewingCustomer(null)}
        >
          <div
            className="admin-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal__head">
              <div>
                <h2>{viewingCustomer.fullName}</h2>
                <p>
                  {viewingCustomer.email} · {viewingCustomer.phone}
                </p>
              </div>
              <button
                type="button"
                className="admin-modal__close"
                onClick={() => setViewingCustomer(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="admin-modal__body">
              <div className="order-detail-grid">
                <div>
                  <span>Account Status</span>
                  <strong className="capitalize">
                    {viewingCustomer.status}
                  </strong>
                </div>
                <div>
                  <span>Total Orders</span>
                  <strong>{viewingCustomer.totalOrders}</strong>
                </div>
                <div>
                  <span>Total Spent</span>
                  <strong>{formatInr(viewingCustomer.totalSpent)}</strong>
                </div>
                <div>
                  <span>Complaints</span>
                  <strong>{viewingCustomer.complaintsCount}</strong>
                </div>
              </div>

              <div className="order-detail-box">
                <span>Order History ({viewingOrders.length})</span>
                {viewingOrders.length === 0 ? (
                  <p>This customer has not placed any orders yet.</p>
                ) : (
                  <ul className="order-detail-items">
                    {viewingOrders.map((ord) => (
                      <li key={ord.id}>
                        <span>
                          {ord.id} · {ord.restaurantName} ({ord.orderStatus})
                        </span>
                        <strong>{formatInr(ord.amount)}</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="admin-modal__foot">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setViewingCustomer(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
