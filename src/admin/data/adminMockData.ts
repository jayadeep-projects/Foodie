import type {
  AdminDateRange,
  AdminOrderView,
  Coupon,
  CustomerSummary,
  DeliveryPartner,
  RevenuePoint,
  Review,
} from '../../types/admin.types';

/**
 * Operational datasets for the Foodie Admin Dashboard.
 * Orders, customers, reviews, coupons, and revenue series start intentionally
 * empty until live browser activity occurs. The delivery partner fleet is
 * pre-seeded with 8 active Bengaluru partners as requested for automatic
 * order assignment and live tracking.
 */
export const PLATFORM_COMMISSION_RATE = 0.18;

export const SEED_DELIVERY_PARTNERS: DeliveryPartner[] = [
  {
    id: 'dp-01',
    fullName: 'Rohan Verma',
    phone: '+91 98450 11223',
    vehicle: 'EV Scooter · KA-01-EQ-4512',
    status: 'available',
    activeOrdersCount: 0,
    completedDeliveries: 318,
    delayedDeliveries: 9,
    averageDeliveryMinutes: 23,
    rating: 4.8,
    totalReviews: 142,
    joinedAt: '2025-04-12',
  },
  {
    id: 'dp-02',
    fullName: 'Kiran Gowda',
    phone: '+91 98801 44512',
    vehicle: 'Bike · KA-03-JK-7821',
    status: 'available',
    activeOrdersCount: 0,
    completedDeliveries: 274,
    delayedDeliveries: 14,
    averageDeliveryMinutes: 26,
    rating: 4.6,
    totalReviews: 118,
    joinedAt: '2025-06-08',
  },
  {
    id: 'dp-03',
    fullName: 'Imran Khan',
    phone: '+91 99002 66741',
    vehicle: 'EV Scooter · KA-05-EM-1903',
    status: 'available',
    activeOrdersCount: 0,
    completedDeliveries: 412,
    delayedDeliveries: 6,
    averageDeliveryMinutes: 21,
    rating: 4.9,
    totalReviews: 205,
    joinedAt: '2025-01-20',
  },
  {
    id: 'dp-04',
    fullName: 'Sneha Nair',
    phone: '+91 97411 33490',
    vehicle: 'Scooter · KA-01-HM-6610',
    status: 'available',
    activeOrdersCount: 0,
    completedDeliveries: 196,
    delayedDeliveries: 11,
    averageDeliveryMinutes: 25,
    rating: 4.7,
    totalReviews: 88,
    joinedAt: '2025-09-14',
  },
  {
    id: 'dp-05',
    fullName: 'Arjun Shetty',
    phone: '+91 98442 55019',
    vehicle: 'EV Scooter · KA-04-ER-2218',
    status: 'available',
    activeOrdersCount: 0,
    completedDeliveries: 289,
    delayedDeliveries: 8,
    averageDeliveryMinutes: 24,
    rating: 4.8,
    totalReviews: 129,
    joinedAt: '2025-05-19',
  },
  {
    id: 'dp-06',
    fullName: 'Karthik Reddy',
    phone: '+91 99803 77124',
    vehicle: 'Bike · KA-02-MB-3109',
    status: 'available',
    activeOrdersCount: 0,
    completedDeliveries: 224,
    delayedDeliveries: 10,
    averageDeliveryMinutes: 27,
    rating: 4.7,
    totalReviews: 97,
    joinedAt: '2025-07-03',
  },
  {
    id: 'dp-07',
    fullName: 'Pooja Deshmukh',
    phone: '+91 97310 66285',
    vehicle: 'EV Scooter · KA-01-EL-8840',
    status: 'available',
    activeOrdersCount: 0,
    completedDeliveries: 168,
    delayedDeliveries: 5,
    averageDeliveryMinutes: 22,
    rating: 4.9,
    totalReviews: 81,
    joinedAt: '2025-11-11',
  },
  {
    id: 'dp-08',
    fullName: 'Deepak Sharma',
    phone: '+91 96112 77832',
    vehicle: 'Bike · KA-51-AB-9234',
    status: 'offline',
    activeOrdersCount: 0,
    completedDeliveries: 148,
    delayedDeliveries: 17,
    averageDeliveryMinutes: 31,
    rating: 4.3,
    totalReviews: 64,
    joinedAt: '2026-01-05',
  },
];

export const SEED_ADMIN_ORDERS: AdminOrderView[] = [];

export const SEED_CUSTOMERS: CustomerSummary[] = [];

export const SEED_REVIEWS: Review[] = [];

export const SEED_COUPONS: Coupon[] = [];

export const REVENUE_SERIES_BY_RANGE: Record<AdminDateRange, RevenuePoint[]> = {
  daily: [],
  weekly: [],
  monthly: [],
  yearly: [],
};
