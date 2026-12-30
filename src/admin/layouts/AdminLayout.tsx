import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AdminNavbar } from '../components/AdminNavbar';
import { AdminSidebar } from '../components/AdminSidebar';
import './AdminLayout.css';

const PAGE_TITLES: Record<string, string> = {
  '/admin/dashboard': 'Dashboard Overview',
  '/admin/orders': 'Orders Management',
  '/admin/revenue': 'Revenue & Payments',
  '/admin/restaurants': 'Restaurant Management',
  '/admin/food-management': 'Food & Menu Management',
  '/admin/delivery': 'Delivery Management',
  '/admin/customers': 'Customer Management',
  '/admin/reviews': 'Ratings & Reviews',
  '/admin/coupons': 'Offers & Coupons',
  '/admin/reports': 'Reports & Analytics',
  '/admin/settings': 'Admin Settings',
};

interface AdminLayoutProps {
  onLogout: () => void;
}

export function AdminLayout({ onLogout }: AdminLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  const pageTitle = PAGE_TITLES[location.pathname] ?? 'Admin Panel';

  const handleLogout = () => {
    logout();
    onLogout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="admin-layout">
      <AdminSidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="admin-layout__body">
        <AdminNavbar
          pageTitle={pageTitle}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onLogout={handleLogout}
        />

        <main className="admin-layout__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
