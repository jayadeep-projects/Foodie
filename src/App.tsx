import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { ArrowLeft, Info, Layers } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { DeliveryProvider } from './context/DeliveryContext';
import { NotificationsProvider } from './context/NotificationsContext';
import { OrdersProvider } from './context/OrdersContext';
import { ReviewsProvider } from './context/ReviewsContext';
import { ErrorBoundary } from './components/ErrorBoundary/ErrorBoundary';
import { OrderLifecycleManager } from './components/OrderLifecycleManager';
import { ProtectedRoute } from './components/ProtectedRoute/ProtectedRoute';
import { Navbar } from './components/Navbar/Navbar';
import { Footer } from './components/Footer/Footer';
import { Home } from './pages/Home/Home';
import { Restaurants } from './pages/Restaurants/Restaurants';
import { RestaurantDetails } from './pages/RestaurantDetails/RestaurantDetails';
import { Cart } from './pages/Cart/Cart';
import { Login } from './pages/Login/Login';
import { Register } from './pages/Register/Register';
import { Checkout } from './pages/Checkout/Checkout';
import { Orders } from './pages/Orders/Orders';
import type { FoodItem } from './types';

// Lazy-loaded Admin Dashboard modules keep the customer bundle lightweight
const AdminCatalogProvider = lazy(() =>
  import('./admin/context/AdminCatalogContext').then((m) => ({
    default: m.AdminCatalogProvider,
  }))
);
const AdminLayout = lazy(() =>
  import('./admin/layouts/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminDashboard = lazy(() =>
  import('./admin/pages/Dashboard').then((m) => ({ default: m.Dashboard }))
);
const AdminOrders = lazy(() =>
  import('./admin/pages/Orders').then((m) => ({ default: m.Orders }))
);
const AdminRevenue = lazy(() =>
  import('./admin/pages/Revenue').then((m) => ({ default: m.Revenue }))
);
const AdminRestaurants = lazy(() =>
  import('./admin/pages/Restaurants').then((m) => ({ default: m.Restaurants }))
);
const AdminFoodManagement = lazy(() =>
  import('./admin/pages/FoodManagement').then((m) => ({
    default: m.FoodManagement,
  }))
);
const AdminDeliveryManagement = lazy(() =>
  import('./admin/pages/DeliveryManagement').then((m) => ({
    default: m.DeliveryManagement,
  }))
);
const AdminCustomers = lazy(() =>
  import('./admin/pages/Customers').then((m) => ({ default: m.Customers }))
);
const AdminReviews = lazy(() =>
  import('./admin/pages/Reviews').then((m) => ({ default: m.Reviews }))
);
const AdminCoupons = lazy(() =>
  import('./admin/pages/Coupons').then((m) => ({ default: m.Coupons }))
);
const AdminReports = lazy(() =>
  import('./admin/pages/Reports').then((m) => ({ default: m.Reports }))
);
const AdminSettings = lazy(() =>
  import('./admin/pages/Settings').then((m) => ({ default: m.Settings }))
);

interface StagePlaceholderProps {
  stage: string;
  title: string;
  description: string;
}

function StagePlaceholder({ stage, title, description }: StagePlaceholderProps) {
  return (
    <main className="stage-placeholder">
      <div className="stage-placeholder__card">
        <span className="stage-placeholder__badge">
          <Layers size={14} /> Planned for {stage}
        </span>
        <h1 className="stage-placeholder__title">{title}</h1>
        <p className="stage-placeholder__desc">{description}</p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={16} /> Back to Home
        </Link>
      </div>
    </main>
  );
}

function RouteLoader() {
  return (
    <div className="route-loader" role="status" aria-live="polite">
      <span className="route-loader__spinner" aria-hidden="true" />
      <span>Loading view...</span>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const { addItem } = useCart();
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isAdminRoute = location.pathname.startsWith('/admin');

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleGlobalSearch = useCallback(
    (query: string) => {
      if (!query) {
        showToast('Enter a dish or restaurant name to search.');
        return;
      }
      navigate(`/restaurants?q=${encodeURIComponent(query)}`);
    },
    [navigate, showToast]
  );

  const handleLocationChange = useCallback(
    (locationLabel: string) => {
      showToast(`Delivery location updated to ${locationLabel}.`);
    },
    [showToast]
  );

  const handleAddToCart = useCallback(
    (food: FoodItem) => {
      addItem(food);
      showToast(`Added "${food.name}" to your cart.`);
    },
    [addItem, showToast]
  );

  const handleLogout = useCallback(() => {
    showToast('You have been logged out.');
  }, [showToast]);

  return (
    <div className="app-shell">
      <ScrollToTop />
      <OrderLifecycleManager onNotify={showToast} />

      {/* Customer chrome is intentionally hidden on separate /admin/* routes */}
      {!isAdminRoute && (
        <Navbar
          onQuickSearch={handleGlobalSearch}
          onLocationChange={handleLocationChange}
          onLogout={handleLogout}
        />
      )}

      <Suspense fallback={<RouteLoader />}>
        <Routes>
          {/* Customer Storefront Routes */}
          <Route
            path="/"
            element={<Home onNotify={showToast} onSearch={handleGlobalSearch} />}
          />
          <Route path="/restaurants" element={<Restaurants />} />
          <Route
            path="/restaurant/:id"
            element={<RestaurantDetails onAddFood={handleAddToCart} />}
          />
          <Route path="/cart" element={<Cart onNotify={showToast} />} />
          <Route path="/login" element={<Login onNotify={showToast} />} />
          <Route path="/register" element={<Register onNotify={showToast} />} />
          <Route path="/checkout" element={<Checkout onNotify={showToast} />} />
          <Route path="/orders" element={<Orders onNotify={showToast} />} />

          {/* Backwards-compatible alias */}
          <Route
            path="/dashboard"
            element={<Navigate to="/admin/dashboard" replace />}
          />

          {/* Protected Admin Routes (completely separate layout & navigation) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']} redirectTo="/login">
                <AdminCatalogProvider>
                  <AdminLayout onLogout={handleLogout} />
                </AdminCatalogProvider>
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route
              path="orders"
              element={<AdminOrders onNotify={showToast} />}
            />
            <Route path="revenue" element={<AdminRevenue />} />
            <Route
              path="restaurants"
              element={<AdminRestaurants onNotify={showToast} />}
            />
            <Route
              path="food-management"
              element={<AdminFoodManagement onNotify={showToast} />}
            />
            <Route
              path="delivery"
              element={<AdminDeliveryManagement onNotify={showToast} />}
            />
            <Route
              path="customers"
              element={<AdminCustomers onNotify={showToast} />}
            />
            <Route
              path="reviews"
              element={<AdminReviews onNotify={showToast} />}
            />
            <Route
              path="coupons"
              element={<AdminCoupons onNotify={showToast} />}
            />
            <Route
              path="reports"
              element={<AdminReports onNotify={showToast} />}
            />
            <Route
              path="settings"
              element={<AdminSettings onNotify={showToast} />}
            />
          </Route>

          <Route
            path="*"
            element={
              <StagePlaceholder
                stage="Foodie"
                title="Page Not Found"
                description="The page you are looking for does not exist. Head back to the Foodie homepage."
              />
            }
          />
        </Routes>
      </Suspense>

      {!isAdminRoute && <Footer />}

      {toastMessage && (
        <div className="toast" role="status" aria-live="polite">
          <span className="toast__accent">
            <Info size={18} />
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <NotificationsProvider>
            <DeliveryProvider>
              <ReviewsProvider>
                <OrdersProvider>
                  <CartProvider>
                    <AppShell />
                  </CartProvider>
                </OrdersProvider>
              </ReviewsProvider>
            </DeliveryProvider>
          </NotificationsProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
