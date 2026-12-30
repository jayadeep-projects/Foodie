import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import type { Order, OrderPaymentStatus, OrderStatus, User } from '../types';

const ORDERS_STORAGE_KEY = 'foodie_orders';

export function filterOrdersForUser(
  orders: Order[],
  user: User | null
): Order[] {
  if (!user) return [];
  const emailLower = user.email.trim().toLowerCase();
  return orders.filter(
    (order) =>
      order.userId === user.id ||
      (order.customerEmail ?? '').trim().toLowerCase() === emailLower
  );
}

export interface OrderUpdatePatch {
  status?: OrderStatus;
  paymentStatus?: OrderPaymentStatus;
  deliveryPartnerId?: string;
  deliveryPartnerName?: string;
  deliveryPartnerPhone?: string;
  deliveryPartnerVehicle?: string;
  deliveryPartnerRating?: number;
  cancellationReason?: string;
  estimatedDelivery?: string;
  etaMinutes?: number;
  expectedDeliveryAt?: string;
  restaurantCoords?: { lat: number; lng: number };
  customerCoords?: { lat: number; lng: number };
  notifiedMilestones?: string[];
  partnerRating?: number;
  partnerReviewComment?: string;
  restaurantRating?: number;
  restaurantReviewComment?: string;
  platformRating?: number;
  platformReviewComment?: string;
  ratedAt?: string;
}

export interface OrdersContextValue {
  orders: Order[];
  addOrder: (order: Order) => void;
  updateOrder: (orderId: string, patch: OrderUpdatePatch) => void;
  clearOrders: () => void;
  clearOrdersForUser: (user: User) => void;
}

const OrdersContext = createContext<OrdersContextValue | undefined>(undefined);

interface OrdersProviderProps {
  children: ReactNode;
}

function isValidOrder(value: unknown): value is Order {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    Array.isArray(candidate.items) &&
    typeof candidate.summary === 'object' &&
    candidate.summary !== null &&
    typeof candidate.deliveryAddress === 'object' &&
    candidate.deliveryAddress !== null
  );
}

function loadInitialOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidOrder);
  } catch {
    return [];
  }
}

/**
 * Persistent demo order history context backed by localStorage.
 */
export function OrdersProvider({ children }: OrdersProviderProps) {
  const [orders, setOrders] = useState<Order[]>(loadInitialOrders);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  const addOrder = useCallback((order: Order) => {
    setOrders((prev) => [order, ...prev]);
  }, []);

  const updateOrder = useCallback((orderId: string, patch: OrderUpdatePatch) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, ...patch } : order
      )
    );
  }, []);

  const clearOrders = useCallback(() => {
    setOrders([]);
  }, []);

  const clearOrdersForUser = useCallback((targetUser: User) => {
    const emailLower = targetUser.email.trim().toLowerCase();
    setOrders((prev) =>
      prev.filter(
        (order) =>
          order.userId !== targetUser.id &&
          (order.customerEmail ?? '').trim().toLowerCase() !== emailLower
      )
    );
  }, []);

  const value = useMemo<OrdersContextValue>(
    () => ({
      orders,
      addOrder,
      updateOrder,
      clearOrders,
      clearOrdersForUser,
    }),
    [orders, addOrder, updateOrder, clearOrders, clearOrdersForUser]
  );

  return (
    <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>
  );
}

export function useOrders(): OrdersContextValue {
  const context = useContext(OrdersContext);
  if (!context) {
    throw new Error('useOrders must be used within an OrdersProvider');
  }
  return context;
}
