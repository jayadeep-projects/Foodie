import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
  Store,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationsContext';
import './AdminNavbar.css';

interface AdminNavbarProps {
  pageTitle: string;
  onOpenMobileSidebar: () => void;
  onLogout: () => void;
}

export function AdminNavbar({
  pageTitle,
  onOpenMobileSidebar,
  onLogout,
}: AdminNavbarProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getForAudience, getUnreadCount, markRead, markAllRead, clearAudience } =
    useNotifications();
  const adminNotifications = getForAudience('admin');
  const adminUnreadCount = getUnreadCount('admin');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [notifOpen, setNotifOpen] = useState<boolean>(false);
  const [profileOpen, setProfileOpen] = useState<boolean>(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const formattedDate = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const initials = (user?.fullName ?? 'Admin')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  useEffect(() => {
    if (!notifOpen && !profileOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [notifOpen, profileOpen]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    navigate(`/admin/orders?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <header className="admin-navbar">
      <div className="admin-navbar__left">
        <button
          type="button"
          className="admin-navbar__mobile-btn"
          onClick={onOpenMobileSidebar}
          aria-label="Open sidebar"
        >
          <Menu size={21} />
        </button>

        <div>
          <h1 className="admin-navbar__title">{pageTitle}</h1>
          <span className="admin-navbar__date">{formattedDate}</span>
        </div>
      </div>

      <div className="admin-navbar__right">
        <form className="admin-navbar__search" onSubmit={handleSearch} role="search">
          <Search size={15} className="admin-navbar__search-icon" aria-hidden="true" />
          <input
            type="text"
            placeholder="Search orders, IDs..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            aria-label="Search admin orders"
          />
        </form>

        {/* Notifications Dropdown */}
        <div className="admin-navbar__menu-wrap" ref={notifRef}>
          <button
            type="button"
            className="admin-navbar__icon-btn"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            aria-expanded={notifOpen}
          >
            <Bell size={18} />
            {adminUnreadCount > 0 && (
              <span className="admin-navbar__dot" aria-hidden="true" />
            )}
          </button>

          {notifOpen && (
            <div className="admin-dropdown admin-dropdown--notif">
              <div className="admin-dropdown__head">
                <strong>Notifications</strong>
                <span>
                  {adminUnreadCount} unread · {adminNotifications.length} total
                </span>
                {adminNotifications.length > 0 && (
                  <div className="notif-dropdown__actions" style={{ marginTop: 6 }}>
                    <button type="button" onClick={() => markAllRead('admin')}>
                      Mark all read
                    </button>
                    <button type="button" onClick={() => clearAudience('admin')}>
                      Clear
                    </button>
                  </div>
                )}
              </div>
              {adminNotifications.length === 0 ? (
                <div className="admin-notif-empty">No notifications yet.</div>
              ) : (
                <div style={{ maxHeight: 280, overflowY: 'auto' }}>
                  {adminNotifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`notif-item ${!item.read ? 'notif-item--unread' : ''}`}
                      onClick={() => {
                        markRead(item.id);
                        setNotifOpen(false);
                        navigate('/admin/orders');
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

        {/* Admin Profile Dropdown */}
        <div className="admin-navbar__menu-wrap" ref={profileRef}>
          <button
            type="button"
            className="admin-profile-btn"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-expanded={profileOpen}
          >
            <span className="admin-profile-btn__avatar" aria-hidden="true">
              {initials}
            </span>
            <span className="admin-profile-btn__text">
              <strong>{user?.fullName ?? 'Admin'}</strong>
              <span>ADMIN</span>
            </span>
            <ChevronDown size={14} />
          </button>

          {profileOpen && (
            <div className="admin-dropdown">
              <div className="admin-dropdown__head">
                <strong>{user?.fullName ?? 'Admin'}</strong>
                <span>{user?.email ?? 'admin@foodie.com'}</span>
              </div>
              <Link
                to="/admin/settings"
                className="admin-dropdown__item"
                onClick={() => setProfileOpen(false)}
              >
                <Settings size={15} /> Settings
              </Link>
              <Link
                to="/"
                className="admin-dropdown__item"
                onClick={() => setProfileOpen(false)}
              >
                <Store size={15} /> View Storefront
              </Link>
              <button
                type="button"
                className="admin-dropdown__item admin-dropdown__item--danger"
                onClick={onLogout}
              >
                <LogOut size={15} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
