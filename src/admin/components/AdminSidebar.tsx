import { NavLink, Link } from 'react-router-dom';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Settings,
  ShoppingBag,
  Star,
  Store,
  Tag,
  Truck,
  Users,
  UtensilsCrossed,
  Wallet,
  X,
} from 'lucide-react';
import './AdminSidebar.css';

interface AdminNavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: string;
}

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/revenue', label: 'Revenue & Payments', icon: Wallet },
  { to: '/admin/restaurants', label: 'Restaurants', icon: Store },
  { to: '/admin/food-management', label: 'Food & Menu', icon: UtensilsCrossed },
  { to: '/admin/delivery', label: 'Delivery Management', icon: Truck },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/reviews', label: 'Ratings & Reviews', icon: Star },
  { to: '/admin/coupons', label: 'Offers & Coupons', icon: Tag },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export interface AdminSidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onLogout: () => void;
}

export function AdminSidebar({
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
  onLogout,
}: AdminSidebarProps) {
  return (
    <>
      {mobileOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`admin-sidebar ${collapsed ? 'admin-sidebar--collapsed' : ''} ${
          mobileOpen ? 'admin-sidebar--mobile-open' : ''
        }`}
        aria-label="Admin navigation"
      >
        {/* Brand Header */}
        <div className="admin-sidebar__header">
          <Link
            to="/admin/dashboard"
            className="admin-sidebar__brand"
            onClick={onCloseMobile}
          >
            <span className="admin-sidebar__logo">
              <UtensilsCrossed size={18} strokeWidth={2.4} />
            </span>
            {!collapsed && (
              <span className="admin-sidebar__brand-text">
                <strong>Foodie</strong>
                <span>Admin Panel</span>
              </span>
            )}
          </Link>

          <button
            type="button"
            className="admin-sidebar__close-mobile"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>

          <button
            type="button"
            className="admin-sidebar__collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="admin-sidebar__nav">
          {!collapsed && <span className="admin-sidebar__group-label">Operations</span>}
          {ADMIN_NAV_ITEMS.slice(0, 6).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={collapsed ? item.label : undefined}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `admin-sidebar__link ${isActive ? 'admin-sidebar__link--active' : ''}`
                }
              >
                <Icon size={18} className="admin-sidebar__icon" aria-hidden="true" />
                {!collapsed && <span className="admin-sidebar__label">{item.label}</span>}
              </NavLink>
            );
          })}

          {!collapsed && <span className="admin-sidebar__group-label">Insights &amp; Admin</span>}
          {ADMIN_NAV_ITEMS.slice(6).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={collapsed ? item.label : undefined}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `admin-sidebar__link ${isActive ? 'admin-sidebar__link--active' : ''}`
                }
              >
                <Icon size={18} className="admin-sidebar__icon" aria-hidden="true" />
                {!collapsed && <span className="admin-sidebar__label">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="admin-sidebar__footer">
          <Link
            to="/"
            className="admin-sidebar__link"
            title={collapsed ? 'View Storefront' : undefined}
            onClick={onCloseMobile}
          >
            <Store size={18} className="admin-sidebar__icon" aria-hidden="true" />
            {!collapsed && <span className="admin-sidebar__label">View Storefront</span>}
          </Link>
          <button
            type="button"
            className="admin-sidebar__link admin-sidebar__logout"
            title={collapsed ? 'Log out' : undefined}
            onClick={onLogout}
          >
            <LogOut size={18} className="admin-sidebar__icon" aria-hidden="true" />
            {!collapsed && <span className="admin-sidebar__label">Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
