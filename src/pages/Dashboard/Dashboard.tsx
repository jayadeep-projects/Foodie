import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Package,
  Shield,
  Store,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrdersContext';
import { FOODS } from '../../data/foods';
import { RESTAURANTS } from '../../data/restaurants';
import './Dashboard.css';

export function Dashboard() {
  const { user, registeredAccounts } = useAuth();
  const { orders } = useOrders();
  const [showPasswords, setShowPasswords] = useState<boolean>(false);

  if (!user || user.role !== 'admin') {
    return (
      <main className="stage-placeholder">
        <div className="stage-placeholder__card">
          <span className="stage-placeholder__badge">
            <Shield size={14} /> Admin Access
          </span>
          <h1 className="stage-placeholder__title">
            Admin sign-in required
          </h1>
          <p className="stage-placeholder__desc">
            Log in or register as an <strong>Admin</strong> (Foodie Owner) to view
            the management dashboard.
          </p>
          <div className="dashboard-gate-actions">
            <Link to="/login" className="btn btn-primary">
              Go to Login <ArrowRight size={16} />
            </Link>
            <Link to="/register" className="btn btn-outline">
              Register Admin Account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const totalRevenue = orders.reduce((acc, ord) => acc + ord.summary.total, 0);

  return (
    <main className="dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <span className="role-badge role-badge--admin">
              Admin · Foodie Owner
            </span>
            <h1>Welcome, {user.fullName}</h1>
            <p>
              Overview of restaurants, dishes, orders, and registered accounts
              across Foodie.
            </p>
          </div>
          <Link to="/restaurants" className="btn btn-outline">
            View Storefront <ArrowRight size={16} />
          </Link>
        </div>

        {/* KPI Cards */}
        <section className="dashboard-stats" aria-label="Key metrics">
          <article className="stat-card">
            <span className="stat-card__icon">
              <Store size={20} />
            </span>
            <div>
              <strong>{RESTAURANTS.length}</strong>
              <span>Active Restaurants</span>
            </div>
          </article>

          <article className="stat-card">
            <span className="stat-card__icon">
              <UtensilsCrossed size={20} />
            </span>
            <div>
              <strong>{FOODS.length}</strong>
              <span>Menu Items Live</span>
            </div>
          </article>

          <article className="stat-card">
            <span className="stat-card__icon stat-card__icon--green">
              <Package size={20} />
            </span>
            <div>
              <strong>{orders.length}</strong>
              <span>Orders Placed (₹{totalRevenue})</span>
            </div>
          </article>

          <article className="stat-card">
            <span className="stat-card__icon stat-card__icon--indigo">
              <Users size={20} />
            </span>
            <div>
              <strong>{registeredAccounts.length}</strong>
              <span>Registered Accounts</span>
            </div>
          </article>
        </section>

        {/* Registered Accounts Table */}
        <section className="dashboard-panel">
          <div className="dashboard-panel__head">
            <div>
              <h2>Registered Users &amp; Admins</h2>
              <p>
                Credentials registered in local demo mode are displayed here and on
                the Login form.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline dashboard-toggle-btn"
              onClick={() => setShowPasswords((prev) => !prev)}
            >
              {showPasswords ? <EyeOff size={15} /> : <Eye size={15} />}
              {showPasswords ? 'Hide passwords' : 'Show passwords'}
            </button>
          </div>

          {registeredAccounts.length > 0 ? (
            <div className="dashboard-table-wrap">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Email</th>
                    <th>Password (Demo)</th>
                  </tr>
                </thead>
                <tbody>
                  {registeredAccounts.map((acc) => (
                    <tr key={`${acc.user.role}-${acc.user.id}`}>
                      <td>
                        <strong>{acc.user.fullName}</strong>
                      </td>
                      <td>
                        <span className={`role-badge role-badge--${acc.user.role}`}>
                          {acc.user.role}
                        </span>
                      </td>
                      <td>{acc.user.email}</td>
                      <td>
                        <code>
                          {showPasswords ? acc.demoPassword || '••••••' : '••••••••'}
                        </code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="dashboard-empty">
              No registered accounts yet. Register an Admin or Customer to see them
              listed here.
            </p>
          )}
        </section>

        {/* Recent Orders */}
        <section className="dashboard-panel">
          <div className="dashboard-panel__head">
            <div>
              <h2>Recent Orders</h2>
              <p>Orders submitted from Checkout across the application.</p>
            </div>
            <Link to="/orders" className="btn btn-outline">
              Open Orders Page
            </Link>
          </div>

          {orders.length > 0 ? (
            <div className="dashboard-table-wrap">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Payment</th>
                    <th>Location</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 8).map((order) => (
                    <tr key={order.id}>
                      <td>
                        <strong>{order.id}</strong>
                      </td>
                      <td>{order.createdAt}</td>
                      <td>{order.summary.itemCount} items</td>
                      <td>{order.paymentMethod.toUpperCase()}</td>
                      <td>
                        {order.deliveryAddress.city} ({order.deliveryAddress.zipCode})
                      </td>
                      <td>
                        <strong>₹{order.summary.total}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="dashboard-empty">
              No orders placed yet. Add dishes to your cart and complete Checkout to
              track them here.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
