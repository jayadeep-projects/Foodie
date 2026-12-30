import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { ADMIN_CONFIG } from '../../config/admin.config';
import { useAuth } from '../../context/AuthContext';
import './AdminStageOne.css';

const ADMIN_ROADMAP = [
  { stage: 'Stage 1', title: 'Admin Authentication & Role-Based Routing', done: true },
  { stage: 'Stage 2', title: 'Admin Layout, Collapsible Sidebar & Navbar', done: true },
  { stage: 'Stage 3', title: 'Dashboard Overview & Business KPI Cards', done: false },
  { stage: 'Stage 4', title: 'Revenue Charts & Order Analytics (Recharts)', done: false },
  { stage: 'Stage 5', title: 'Orders Management Table, Filters & Status Updates', done: false },
  { stage: 'Stage 6', title: 'Restaurant & Food / Menu Management', done: false },
  { stage: 'Stage 7', title: 'Delivery Management & Partner Profiles', done: false },
  { stage: 'Stage 8', title: 'Customer Management & Order History', done: false },
  { stage: 'Stage 9', title: 'Ratings, Reviews & Moderation', done: false },
  { stage: 'Stage 10', title: 'Coupons, Reports & CSV/PDF Export', done: false },
  { stage: 'Stage 11', title: 'Responsive Design & Final Testing', done: false },
];

/**
 * Dashboard home view for Admin Stage 2 verification inside AdminLayout.
 * Replaced with full KPI overview & analytics in Stages 3–4.
 */
export function AdminStageOne() {
  const { user, registeredAccounts } = useAuth();

  return (
    <div className="admin-s1-inner">
      <section className="admin-s1__hero">
        <span className="admin-s1__pill">
          <ShieldCheck size={15} /> Stage 2 Layout Active · Collapsible Sidebar &amp; Navbar
        </span>
        <h1>Welcome, {user?.fullName ?? 'Admin'}</h1>
        <p>
          Try collapsing the dark sidebar on desktop, opening the mobile drawer on
          narrow screens, checking notifications, searching orders, or clicking any
          module on the left.
        </p>

        <div className="admin-s1__meta">
          <div>
            <span>Signed-in Email</span>
            <strong>{user?.email ?? '—'}</strong>
          </div>
          <div>
            <span>Verified Role</span>
            <strong>ADMIN</strong>
          </div>
          <div>
            <span>Configured Admin Emails</span>
            <strong>{ADMIN_CONFIG.configuredAdminEmails.join(', ')}</strong>
          </div>
          <div>
            <span>Registered Accounts</span>
            <strong>{registeredAccounts.length}</strong>
          </div>
        </div>
      </section>

      <section className="admin-s1__roadmap">
        <div className="admin-s1__roadmap-head">
          <h2>Admin Dashboard Implementation Stages</h2>
          <p>Stages 1 &amp; 2 are complete. Confirm when you are ready for Stage 3.</p>
        </div>

        <ul className="admin-s1__list">
          {ADMIN_ROADMAP.map((item) => (
            <li
              key={item.stage}
              className={`admin-s1__item ${item.done ? 'admin-s1__item--done' : ''}`}
            >
              <span className="admin-s1__item-icon">
                {item.done ? <CheckCircle2 size={17} /> : <ArrowRight size={15} />}
              </span>
              <span className="admin-s1__item-stage">{item.stage}</span>
              <span className="admin-s1__item-title">{item.title}</span>
              {item.done && <span className="admin-s1__item-badge">Done</span>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
