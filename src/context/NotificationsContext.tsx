import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import type { User } from '../types';

const NOTIFICATIONS_STORAGE_KEY = 'foodie_notifications';

export type NotificationAudience = 'customer' | 'admin';
export type NotificationKind = 'order' | 'eta' | 'delivery' | 'alert';

export interface AppNotification {
  id: string;
  audience: NotificationAudience;
  kind: NotificationKind;
  title: string;
  message: string;
  orderId?: string;
  recipientUserId?: string;
  recipientEmail?: string;
  createdAt: string;
  read: boolean;
}

export interface NewNotificationInput {
  audience: NotificationAudience;
  kind: NotificationKind;
  title: string;
  message: string;
  orderId?: string;
  recipientUserId?: string;
  recipientEmail?: string;
}

export function isNotificationForRecipient(
  item: AppNotification,
  audience: NotificationAudience,
  user?: User | null
): boolean {
  if (item.audience !== audience) return false;
  if (audience === 'admin') return true;
  if (!user) return false;

  const userEmail = user.email.trim().toLowerCase();
  const itemEmail = (item.recipientEmail ?? '').trim().toLowerCase();
  return (
    (Boolean(item.recipientUserId) && item.recipientUserId === user.id) ||
    (Boolean(itemEmail) && itemEmail === userEmail)
  );
}

export function filterNotificationsForRecipient(
  notifications: AppNotification[],
  audience: NotificationAudience,
  user?: User | null
): AppNotification[] {
  return notifications.filter((item) =>
    isNotificationForRecipient(item, audience, user)
  );
}

export interface NotificationsContextValue {
  notifications: AppNotification[];
  pushNotification: (input: NewNotificationInput) => void;
  markRead: (id: string) => void;
  markAllRead: (audience: NotificationAudience, user?: User | null) => void;
  clearAudience: (audience: NotificationAudience, user?: User | null) => void;
  getForAudience: (
    audience: NotificationAudience,
    user?: User | null
  ) => AppNotification[];
  getUnreadCount: (audience: NotificationAudience, user?: User | null) => number;
}

const NotificationsContext = createContext<
  NotificationsContextValue | undefined
>(undefined);

interface NotificationsProviderProps {
  children: ReactNode;
}

function loadNotifications(): AppNotification[] {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AppNotification[]) : [];
  } catch {
    return [];
  }
}

/**
 * Shared real-time notification center for both Customer and Admin portals.
 * Customer notifications are strictly scoped to the signed-in customer account.
 */
export function NotificationsProvider({ children }: NotificationsProviderProps) {
  const [notifications, setNotifications] =
    useState<AppNotification[]>(loadNotifications);

  useEffect(() => {
    try {
      localStorage.setItem(
        NOTIFICATIONS_STORAGE_KEY,
        JSON.stringify(notifications.slice(0, 80))
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [notifications]);

  const pushNotification = useCallback((input: NewNotificationInput) => {
    const entry: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...input,
      createdAt: new Date().toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
      }),
      read: false,
    };
    setNotifications((prev) => [entry, ...prev].slice(0, 80));
  }, []);

  const markRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  }, []);

  const markAllRead = useCallback(
    (audience: NotificationAudience, user?: User | null) => {
      setNotifications((prev) =>
        prev.map((item) =>
          isNotificationForRecipient(item, audience, user)
            ? { ...item, read: true }
            : item
        )
      );
    },
    []
  );

  const clearAudience = useCallback(
    (audience: NotificationAudience, user?: User | null) => {
      setNotifications((prev) =>
        prev.filter((item) => !isNotificationForRecipient(item, audience, user))
      );
    },
    []
  );

  const getForAudience = useCallback(
    (audience: NotificationAudience, user?: User | null) =>
      filterNotificationsForRecipient(notifications, audience, user),
    [notifications]
  );

  const getUnreadCount = useCallback(
    (audience: NotificationAudience, user?: User | null) =>
      filterNotificationsForRecipient(notifications, audience, user).filter(
        (item) => !item.read
      ).length,
    [notifications]
  );

  const value = useMemo<NotificationsContextValue>(
    () => ({
      notifications,
      pushNotification,
      markRead,
      markAllRead,
      clearAudience,
      getForAudience,
      getUnreadCount,
    }),
    [
      notifications,
      pushNotification,
      markRead,
      markAllRead,
      clearAudience,
      getForAudience,
      getUnreadCount,
    ]
  );

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications(): NotificationsContextValue {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error(
      'useNotifications must be used within a NotificationsProvider'
    );
  }
  return context;
}
