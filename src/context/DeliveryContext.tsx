import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { SEED_DELIVERY_PARTNERS } from '../admin/data/adminMockData';
import type { Order } from '../types';
import type { DeliveryPartner } from '../types/admin.types';
import {
  pickAvailableDeliveryPartner,
  pickPartnerForRoute,
} from '../utils/deliveryAssignment';
import { computeUpdatedAverageRating } from '../utils/ratingHelpers';
import type {
  PartnerAssignmentResult,
  RouteDescriptor,
} from '../utils/deliveryAssignment';

export const PARTNERS_STORAGE_KEY = 'foodie_admin_delivery_partners';

export interface DeliveryContextValue {
  partners: DeliveryPartner[];
  addPartner: (partner: DeliveryPartner) => void;
  updatePartner: (partner: DeliveryPartner) => void;
  removePartner: (partnerId: string) => void;
  assignNextAvailablePartner: (
    excludePartnerIds?: ReadonlySet<string>
  ) => DeliveryPartner | null;
  assignPartnerForRoute: (
    activeOrders: Order[],
    candidateRoute: RouteDescriptor,
    excludePartnerIds?: ReadonlySet<string>
  ) => PartnerAssignmentResult | null;
  releasePartner: (partnerId?: string, completed?: boolean) => void;
  markPartnerAssigned: (partnerId: string, previousPartnerId?: string) => void;
  recordPartnerRating: (partnerId: string, stars: number) => void;
}

const DeliveryContext = createContext<DeliveryContextValue | undefined>(
  undefined
);

interface DeliveryProviderProps {
  children: ReactNode;
}

function loadInitialPartners(): DeliveryPartner[] {
  try {
    const raw = localStorage.getItem(PARTNERS_STORAGE_KEY);
    if (!raw) return SEED_DELIVERY_PARTNERS;
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as DeliveryPartner[];
    }
    return SEED_DELIVERY_PARTNERS;
  } catch {
    return SEED_DELIVERY_PARTNERS;
  }
}

/**
 * Shared delivery partner fleet context used by both Customer Checkout
 * (auto-assignment + live tracking) and Admin Delivery Management.
 * Uses a synchronous ref (`partnersRef`) so consecutive assignments in the
 * same render/tick NEVER double-book the same partner to different orders.
 */
export function DeliveryProvider({ children }: DeliveryProviderProps) {
  const [partners, setPartners] =
    useState<DeliveryPartner[]>(loadInitialPartners);
  const partnersRef = useRef<DeliveryPartner[]>(partners);

  const commitPartners = useCallback(
    (updater: (prev: DeliveryPartner[]) => DeliveryPartner[]) => {
      const next = updater(partnersRef.current);
      partnersRef.current = next;
      setPartners(next);
    },
    []
  );

  useEffect(() => {
    partnersRef.current = partners;
    try {
      localStorage.setItem(PARTNERS_STORAGE_KEY, JSON.stringify(partners));
    } catch {
      // Ignore storage quota errors
    }
  }, [partners]);

  const addPartner = useCallback(
    (partner: DeliveryPartner) => {
      commitPartners((prev) => [partner, ...prev]);
    },
    [commitPartners]
  );

  const updatePartner = useCallback(
    (partner: DeliveryPartner) => {
      commitPartners((prev) =>
        prev.map((item) => (item.id === partner.id ? partner : item))
      );
    },
    [commitPartners]
  );

  const removePartner = useCallback(
    (partnerId: string) => {
      commitPartners((prev) => prev.filter((item) => item.id !== partnerId));
    },
    [commitPartners]
  );

  const assignNextAvailablePartner = useCallback(
    (excludePartnerIds?: ReadonlySet<string>): DeliveryPartner | null => {
      const selected = pickAvailableDeliveryPartner(
        partnersRef.current,
        excludePartnerIds
      );
      if (!selected) return null;

      commitPartners((prev) =>
        prev.map((item) =>
          item.id === selected.id
            ? {
                ...item,
                status: 'on-delivery',
                activeOrdersCount: item.activeOrdersCount + 1,
              }
            : item
        )
      );
      return selected;
    },
    [commitPartners]
  );

  const assignPartnerForRoute = useCallback(
    (
      activeOrders: Order[],
      candidateRoute: RouteDescriptor,
      excludePartnerIds?: ReadonlySet<string>
    ): PartnerAssignmentResult | null => {
      const result = pickPartnerForRoute(
        partnersRef.current,
        activeOrders,
        candidateRoute,
        excludePartnerIds
      );
      if (!result) return null;

      commitPartners((prev) =>
        prev.map((item) =>
          item.id === result.partner.id
            ? {
                ...item,
                status: 'on-delivery',
                activeOrdersCount: item.activeOrdersCount + 1,
              }
            : item
        )
      );
      return result;
    },
    [commitPartners]
  );

  const releasePartner = useCallback(
    (partnerId?: string, completed = false) => {
      if (!partnerId) return;
      commitPartners((prev) =>
        prev.map((item) => {
          if (item.id !== partnerId) return item;
          const nextActive = Math.max(0, item.activeOrdersCount - 1);
          return {
            ...item,
            activeOrdersCount: nextActive,
            status:
              item.status === 'offline'
                ? 'offline'
                : nextActive === 0
                ? 'available'
                : 'on-delivery',
            completedDeliveries: completed
              ? item.completedDeliveries + 1
              : item.completedDeliveries,
          };
        })
      );
    },
    [commitPartners]
  );

  const markPartnerAssigned = useCallback(
    (partnerId: string, previousPartnerId?: string) => {
      if (partnerId === previousPartnerId) return;
      commitPartners((prev) =>
        prev.map((item) => {
          if (item.id === previousPartnerId) {
            const nextActive = Math.max(0, item.activeOrdersCount - 1);
            return {
              ...item,
              activeOrdersCount: nextActive,
              status:
                item.status === 'offline'
                  ? 'offline'
                  : nextActive === 0
                  ? 'available'
                  : 'on-delivery',
            };
          }
          if (item.id === partnerId) {
            return {
              ...item,
              status: 'on-delivery',
              activeOrdersCount: item.activeOrdersCount + 1,
            };
          }
          return item;
        })
      );
    },
    [commitPartners]
  );

  const recordPartnerRating = useCallback(
    (partnerId: string, stars: number) => {
      commitPartners((prev) =>
        prev.map((item) => {
          if (item.id !== partnerId) return item;
          const updated = computeUpdatedAverageRating(
            item.rating,
            item.totalReviews,
            stars
          );
          return {
            ...item,
            rating: updated.rating,
            totalReviews: updated.totalReviews,
          };
        })
      );
    },
    [commitPartners]
  );

  const value = useMemo<DeliveryContextValue>(
    () => ({
      partners,
      addPartner,
      updatePartner,
      removePartner,
      assignNextAvailablePartner,
      assignPartnerForRoute,
      releasePartner,
      markPartnerAssigned,
      recordPartnerRating,
    }),
    [
      partners,
      addPartner,
      updatePartner,
      removePartner,
      assignNextAvailablePartner,
      assignPartnerForRoute,
      releasePartner,
      markPartnerAssigned,
      recordPartnerRating,
    ]
  );

  return (
    <DeliveryContext.Provider value={value}>
      {children}
    </DeliveryContext.Provider>
  );
}

export function useDelivery(): DeliveryContextValue {
  const context = useContext(DeliveryContext);
  if (!context) {
    throw new Error('useDelivery must be used within a DeliveryProvider');
  }
  return context;
}
