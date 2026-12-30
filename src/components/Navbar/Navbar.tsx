import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Check,
  ChevronDown,
  History,
  LogOut,
  MapPin,
  Menu,
  Package,
  Shield,
  ShoppingBag,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useNotifications } from '../../context/NotificationsContext';
import { useOrders } from '../../context/OrdersContext';
import { LocationMapPicker } from '../LocationMapPicker/LocationMapPicker';
import type { SelectedMapLocation } from '../LocationMapPicker/LocationMapPicker';
import { SearchBar } from '../SearchBar/SearchBar';
import './Navbar.css';

interface DeliveryLocation {
  id: string;
  city: string;
  area: string;
  pincode: string;
  lat: number;
  lng: number;
  label?: string;
}

const DELIVERY_LOCATIONS: DeliveryLocation[] = [
  { id: 'indiranagar', city: 'Bengaluru', area: 'Indiranagar', pincode: '560038', lat: 12.9784, lng: 77.6408 },
  { id: 'koramangala', city: 'Bengaluru', area: 'Koramangala 4th Block', pincode: '560034', lat: 12.9352, lng: 77.6245 },
  { id: 'jayanagar', city: 'Bengaluru', area: 'Jayanagar 3rd Block', pincode: '560011', lat: 12.9308, lng: 77.5838 },
  { id: 'hsr', city: 'Bengaluru', area: 'HSR Layout Sector 2', pincode: '560102', lat: 12.9121, lng: 77.6446 },
  { id: 'mg-road', city: 'Bengaluru', area: 'Church Street & MG Road', pincode: '560001', lat: 12.9756, lng: 77.6066 },
  { id: 'whitefield', city: 'Bengaluru', area: 'Whitefield Main Road', pincode: '560066', lat: 12.9698, lng: 77.7499 },
  { id: 'jp-nagar', city: 'Bengaluru', area: 'JP Nagar 2nd Phase', pincode: '560078', lat: 12.9063, lng: 77.5857 },
  { id: 'btm', city: 'Bengaluru', area: 'BTM Layout 2nd Stage', pincode: '560076', lat: 12.9166, lng: 77.6101 },
  { id: 'malleshwaram', city: 'Bengaluru', area: 'Malleshwaram', pincode: '560003', lat: 13.0031, lng: 77.5643 },
  { id: 'bellandur', city: 'Bengaluru', area: 'Bellandur', pincode: '560103', lat: 12.9255, lng: 77.676 },
];

const LOCATION_STORAGE_KEY = 'foodie_selected_location_v2';

interface NavbarProps {
  onQuickSearch?: (query: string) => void;
  onLocationChange?: (locationLabel: string) => void;
  onLogout?: () => void;
}

function getInitialLocation(): DeliveryLocation {
  try {
    const savedRaw = localStorage.getItem(LOCATION_STORAGE_KEY);
    if (savedRaw) {
      const parsed = JSON.parse(savedRaw) as Partial<DeliveryLocation>;
      if (
        typeof parsed.id === 'string' &&
        typeof parsed.city === 'string' &&
        typeof parsed.area === 'string' &&
        typeof parsed.pincode === 'string' &&
        typeof parsed.lat === 'number' &&
        typeof parsed.lng === 'number'
      ) {
        return {
          id: parsed.id,
          city: parsed.city,
          area: parsed.area,
          pincode: parsed.pincode,
          lat: parsed.lat,
          lng: parsed.lng,
          label: parsed.label,
        };
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return DELIVERY_LOCATIONS[0];
}

export function Navbar({ onQuickSearch, onLocationChange, onLogout }: NavbarProps) {
  const navigate = useNavigate();
  const { user, logout, saveAddress } = useAuth();
  const { summary } = useCart();
  const { orders } = useOrders();
  const { getForAudience, getUnreadCount, markRead, markAllRead, clearAudience } =
    useNotifications();
  const routeLocation = useLocation();
  const [searchValue, setSearchValue] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [locationMenuOpen, setLocationMenuOpen] = useState<boolean>(false);
  const [userMenuOpen, setUserMenuOpen] = useState<boolean>(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState<boolean>(false);
  const [selectedLocation, setSelectedLocation] = useState<DeliveryLocation>(
    getInitialLocation
  );
  const locationPickerRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifMenuRef = useRef<HTMLDivElement>(null);

  const customerNotifications = getForAudience('customer', user);
  const customerUnreadCount = getUnreadCount('customer', user);

  const userInitials = user
    ? user.fullName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('')
    : '';
  const userFirstName = user ? user.fullName.split(/\s+/)[0] : '';

  // Derive past order & saved locations for the signed-in user (deduplicated)
  const orderHistoryLocations = useMemo<DeliveryLocation[]>(() => {
    if (!user) return [];
    const seen = new Set<string>();
    const collected: DeliveryLocation[] = [];

    const pushAddress = (
      id: string,
      label: string,
      street: string,
      city: string,
      zipCode: string
    ) => {
      const key = `${street.trim().toLowerCase()}|${zipCode.trim()}`;
      if (seen.has(key)) return;
      seen.add(key);
      collected.push({
        id,
        label,
        area: street.trim(),
        city: city.trim() || 'Bengaluru',
        pincode: zipCode.trim() || '560001',
        lat: selectedLocation.lat,
        lng: selectedLocation.lng,
      });
    };

    // Locations from the signed-in user's past orders first
    for (const order of orders) {
      if (order.userId === user.id) {
        const addr = order.deliveryAddress;
        pushAddress(
          `ord-loc-${order.id}`,
          addr.label || 'Past Order',
          addr.street,
          addr.city,
          addr.zipCode
        );
      }
    }

    // Plus any saved addresses on the user profile
    for (const addr of user.addresses) {
      pushAddress(
        `saved-loc-${addr.id}`,
        addr.label || 'Saved',
        addr.street,
        addr.city,
        addr.zipCode
      );
    }

    return collected.slice(0, 5);
  }, [user, orders, selectedLocation.lat, selectedLocation.lng]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setLocationMenuOpen(false);
    setUserMenuOpen(false);
    setNotifMenuOpen(false);
  }, [routeLocation.pathname]);

  useEffect(() => {
    if (!locationMenuOpen && !userMenuOpen && !notifMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest?.('.map-picker-backdrop')) {
        return;
      }
      if (
        locationMenuOpen &&
        locationPickerRef.current &&
        !locationPickerRef.current.contains(event.target as Node)
      ) {
        setLocationMenuOpen(false);
      }
      if (
        userMenuOpen &&
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
      }
      if (
        notifMenuOpen &&
        notifMenuRef.current &&
        !notifMenuRef.current.contains(event.target as Node)
      ) {
        setNotifMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLocationMenuOpen(false);
        setUserMenuOpen(false);
        setNotifMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [locationMenuOpen, userMenuOpen, notifMenuOpen]);

  const handleSearchSubmit = (query: string) => {
    if (onQuickSearch) {
      onQuickSearch(query);
    }
    setMobileMenuOpen(false);
  };

  const handleSelectLocation = (loc: DeliveryLocation) => {
    setSelectedLocation(loc);
    setLocationMenuOpen(false);
    setMobileMenuOpen(false);
    try {
      localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(loc));
    } catch {
      // Ignore storage access errors
    }
    if (onLocationChange) {
      onLocationChange(`${loc.area}, ${loc.city}`);
    }
  };

  const handleConfirmMapLocation = (mapLoc: SelectedMapLocation) => {
    handleSelectLocation(mapLoc);
    if (user) {
      saveAddress({
        id: mapLoc.id,
        label: mapLoc.label || 'Map Pin',
        street: mapLoc.area,
        city: mapLoc.city,
        state: 'Karnataka',
        zipCode: mapLoc.pincode,
      });
    }
  };

  const handleLogout = () => {
    const wasAdmin = user?.role === 'admin';
    logout();
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    if (onLogout) {
      onLogout();
    }
    if (wasAdmin) {
      navigate('/login', { replace: true });
    }
  };

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        {/* Left: Brand + Interactive Map Location Selector */}
        <div className="navbar__left">
          <Link to="/" className="navbar__brand" aria-label="Foodie Home">
            <span className="navbar__logo-mark">
              <UtensilsCrossed size={20} strokeWidth={2.4} />
            </span>
            <span className="navbar__logo-text">
              Foodie<span className="navbar__logo-dot">.</span>
            </span>
          </Link>

          <div className="navbar__location-wrap" ref={locationPickerRef}>
            <button
              type="button"
              className={`navbar__location ${
                locationMenuOpen ? 'navbar__location--open' : ''
              }`}
              onClick={() => setLocationMenuOpen((prev) => !prev)}
              aria-haspopup="dialog"
              aria-expanded={locationMenuOpen}
              aria-label="Select delivery location"
            >
              <MapPin size={16} className="navbar__location-icon" />
              <span className="navbar__location-text">
                <strong>{selectedLocation.city}</strong>
                <span className="navbar__location-sub">
                  {selectedLocation.area}, {selectedLocation.pincode}
                </span>
              </span>
              <ChevronDown
                size={15}
                className={`navbar__location-caret ${
                  locationMenuOpen ? 'navbar__location-caret--rotated' : ''
                }`}
              />
            </button>

            {locationMenuOpen && (
              <div
                className="location-dropdown"
                role="dialog"
                aria-label="Select delivery location on map"
              >
                {/* 1st: Interactive Map Picker (ALWAYS visible at top!) */}
                <LocationMapPicker
                  initialLocation={selectedLocation}
                  onConfirm={handleConfirmMapLocation}
                />

                {/* 2nd: Signed-in User's Past Order Locations */}
                {user && orderHistoryLocations.length > 0 && (
                  <div className="location-dropdown__section">
                    <div className="location-dropdown__header">
                      <History size={13} /> Your order locations
                    </div>
                    {orderHistoryLocations.map((loc) => {
                      const isSelected =
                        loc.area.toLowerCase() ===
                          selectedLocation.area.toLowerCase() &&
                        loc.pincode === selectedLocation.pincode;
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          className={`location-dropdown__option ${
                            isSelected
                              ? 'location-dropdown__option--selected'
                              : ''
                          }`}
                          onClick={() => handleSelectLocation(loc)}
                        >
                          <History
                            size={15}
                            className="location-dropdown__pin"
                          />
                          <span className="location-dropdown__text">
                            <strong>
                              {loc.label ? `${loc.label} · ` : ''}
                              {loc.area}
                            </strong>
                            <span>
                              {loc.city} · {loc.pincode}
                            </span>
                          </span>
                          {isSelected && (
                            <Check
                              size={16}
                              className="location-dropdown__check"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* 3rd: Popular Delivery Areas */}
                <div className="location-dropdown__section">
                  <div className="location-dropdown__header">
                    Popular delivery areas
                  </div>
                  {DELIVERY_LOCATIONS.map((loc) => {
                    const isSelected = loc.id === selectedLocation.id;
                    return (
                      <button
                        key={loc.id}
                        type="button"
                        className={`location-dropdown__option ${
                          isSelected ? 'location-dropdown__option--selected' : ''
                        }`}
                        onClick={() => handleSelectLocation(loc)}
                      >
                        <MapPin size={15} className="location-dropdown__pin" />
                        <span className="location-dropdown__text">
                          <strong>{loc.area}</strong>
                          <span>
                            {loc.city} · {loc.pincode}
                          </span>
                        </span>
                        {isSelected && (
                          <Check
                            size={16}
                            className="location-dropdown__check"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Reusable SearchBar */}
        <div className="navbar__search">
          <SearchBar
            value={searchValue}
            onChange={setSearchValue}
            onSubmit={handleSearchSubmit}
            variant="compact"
          />
        </div>

        {/* Right: Primary Navigation */}
        <nav className="navbar__actions" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `navbar__nav-link ${isActive ? 'navbar__nav-link--active' : ''}`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/restaurants"
            className={({ isActive }) =>
              `navbar__nav-link ${isActive ? 'navbar__nav-link--active' : ''}`
            }
          >
            Restaurants
          </NavLink>
          {user ? (
            <div className="navbar__user-wrap" ref={userMenuRef}>
              <button
                type="button"
                className="navbar__user-btn"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={userMenuOpen}
              >
                <span className="navbar__avatar" aria-hidden="true">
                  {userInitials}
                </span>
                <span className="navbar__user-name">{userFirstName}</span>
                <ChevronDown size={14} />
              </button>

              {userMenuOpen && (
                <div className="user-dropdown" role="menu">
                  <div className="user-dropdown__header">
                    <strong>
                      {user.fullName}{' '}
                      <span className={`role-badge role-badge--${user.role}`}>
                        {user.role}
                      </span>
                    </strong>
                    <span>{user.email}</span>
                  </div>
                  {user.role === 'admin' && (
                    <Link to="/admin/dashboard" className="user-dropdown__item" role="menuitem">
                      <Shield size={15} /> Admin Dashboard
                    </Link>
                  )}
                  <Link to="/orders" className="user-dropdown__item" role="menuitem">
                    <Package size={15} /> My Orders
                  </Link>
                  <Link to="/cart" className="user-dropdown__item" role="menuitem">
                    <ShoppingBag size={15} /> Your Cart ({summary.itemCount})
                  </Link>
                  <button
                    type="button"
                    className="user-dropdown__item user-dropdown__item--danger"
                    role="menuitem"
                    onClick={handleLogout}
                  >
                    <LogOut size={15} /> Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `btn btn-ghost navbar__auth-link ${
                    isActive ? 'navbar__auth-link--active' : ''
                  }`
                }
              >
                Log in
              </NavLink>
              <Link to="/register" className="btn btn-primary navbar__signup-btn">
                Sign up
              </Link>
            </>
          )}
          {/* Customer Notification Bell */}
          <div className="navbar__notif-wrap" ref={notifMenuRef}>
            <button
              type="button"
              className="navbar__notif-btn"
              onClick={() => {
                setNotifMenuOpen((prev) => !prev);
                setUserMenuOpen(false);
                setLocationMenuOpen(false);
              }}
              aria-label={`Notifications (${customerUnreadCount} unread)`}
              aria-expanded={notifMenuOpen}
            >
              <Bell size={18} />
              {customerUnreadCount > 0 && (
                <span className="navbar__notif-badge">
                  {customerUnreadCount > 9 ? '9+' : customerUnreadCount}
                </span>
              )}
            </button>

            {notifMenuOpen && (
              <div className="notif-dropdown" role="dialog" aria-label="Order notifications">
                <div className="notif-dropdown__head">
                  <strong>Notifications</strong>
                  {user && customerNotifications.length > 0 && (
                    <div className="notif-dropdown__actions">
                      <button
                        type="button"
                        onClick={() => markAllRead('customer', user)}
                      >
                        Mark all read
                      </button>
                      <button
                        type="button"
                        onClick={() => clearAudience('customer', user)}
                      >
                        Clear
                      </button>
                    </div>
                  )}
                </div>

                {!user ? (
                  <div className="notif-dropdown__empty">
                    Log in to view your personal order notifications.
                  </div>
                ) : customerNotifications.length === 0 ? (
                  <div className="notif-dropdown__empty">
                    No notifications yet for {user.fullName}. Order updates and delivery ETAs will appear here.
                  </div>
                ) : (
                  <div className="notif-dropdown__list">
                    {customerNotifications.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={`notif-item ${
                          !item.read ? 'notif-item--unread' : ''
                        }`}
                        onClick={() => {
                          markRead(item.id);
                          setNotifMenuOpen(false);
                          if (item.orderId) {
                            navigate('/orders');
                          }
                        }}
                      >
                        <div className="notif-item__top">
                          <strong>{item.title}</strong>
                          <span>{item.createdAt}</span>
                        </div>
                        <p>{item.message}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <NavLink
            to="/cart"
            className={({ isActive }) =>
              `navbar__cart-btn ${isActive ? 'navbar__cart-btn--active' : ''}`
            }
            aria-label={`Shopping cart with ${summary.itemCount} items`}
          >
            <ShoppingBag size={20} />
            <span className="navbar__cart-badge">{summary.itemCount}</span>
          </NavLink>
        </nav>

        {/* Mobile Controls */}
        <div className="navbar__mobile-controls">
          <Link
            to="/cart"
            className="navbar__cart-btn"
            aria-label={`Shopping cart with ${summary.itemCount} items`}
          >
            <ShoppingBag size={20} />
            <span className="navbar__cart-badge">{summary.itemCount}</span>
          </Link>
          <button
            type="button"
            className="navbar__menu-toggle"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="navbar__mobile-drawer">
          <div className="navbar__mobile-search">
            <SearchBar
              value={searchValue}
              onChange={setSearchValue}
              onSubmit={handleSearchSubmit}
              variant="compact"
            />
          </div>

          <div className="navbar__mobile-location">
            <LocationMapPicker
              initialLocation={selectedLocation}
              onConfirm={handleConfirmMapLocation}
            />
            {user && orderHistoryLocations.length > 0 && (
              <>
                <span className="navbar__mobile-label">Your order locations</span>
                <div className="navbar__mobile-location-pills">
                  {orderHistoryLocations.map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      className={`location-pill ${
                        loc.area === selectedLocation.area
                          ? 'location-pill--active'
                          : ''
                      }`}
                      onClick={() => handleSelectLocation(loc)}
                    >
                      {loc.area}
                    </button>
                  ))}
                </div>
              </>
            )}
            <span className="navbar__mobile-label">Popular areas</span>
            <div className="navbar__mobile-location-pills">
              {DELIVERY_LOCATIONS.slice(0, 4).map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  className={`location-pill ${
                    loc.id === selectedLocation.id ? 'location-pill--active' : ''
                  }`}
                  onClick={() => handleSelectLocation(loc)}
                >
                  {loc.area.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="navbar__mobile-links">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/restaurants"
              className={({ isActive }) =>
                `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`
              }
            >
              Restaurants
            </NavLink>
            <NavLink
              to="/orders"
              className={({ isActive }) =>
                `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`
              }
            >
              My Orders
            </NavLink>
            {user?.role === 'admin' && (
              <NavLink
                to="/admin/dashboard"
                className={({ isActive }) =>
                  `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`
                }
              >
                Admin Dashboard
              </NavLink>
            )}
            <NavLink
              to="/checkout"
              className={({ isActive }) =>
                `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`
              }
            >
              Checkout
            </NavLink>
            {user ? (
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleLogout}
              >
                <LogOut size={16} /> Log out ({userFirstName})
              </button>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline">
                  Log in
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
