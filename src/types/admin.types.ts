import type { OrderStatus, PaymentMethod } from './order.types';

export type PaymentStatus = 'paid' | 'pending' | 'failed' | 'refunded';

export type RestaurantApprovalStatus = 'approved' | 'pending' | 'rejected' | 'inactive';

export type ReviewTargetType = 'restaurant' | 'food' | 'delivery' | 'platform';

export interface Admin {
  id: string;
  fullName: string;
  email: string;
  role: 'admin';
  permissions: string[];
  lastLoginAt: string;
}

export interface CustomerSummary {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  registeredAt: string;
  totalOrders: number;
  totalSpent: number;
  status: 'active' | 'inactive';
  complaintsCount: number;
}

export interface DeliveryPartner {
  id: string;
  fullName: string;
  phone: string;
  vehicle: string;
  status: 'available' | 'on-delivery' | 'offline';
  activeOrdersCount: number;
  completedDeliveries: number;
  delayedDeliveries: number;
  averageDeliveryMinutes: number;
  rating: number;
  totalReviews: number;
  joinedAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  customerName: string;
  restaurantName: string;
  grossAmount: number;
  platformCommission: number;
  netRestaurantPayout: number;
  refundAmount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  createdAt: string;
}

export interface Review {
  id: string;
  orderId: string;
  customerName: string;
  targetType: ReviewTargetType;
  targetName: string;
  rating: number;
  comment: string;
  isComplaint: boolean;
  isFlagged: boolean;
  status: 'published' | 'hidden' | 'resolved';
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountPercent: number;
  maxDiscount: number;
  minOrderValue: number;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
  usageCount: number;
}

export interface AuditLogEntry {
  id: string;
  adminName: string;
  action: string;
  entityType: 'order' | 'restaurant' | 'food' | 'coupon' | 'customer' | 'review';
  entityId: string;
  createdAt: string;
}

export interface AdminOrderView {
  id: string;
  customerName: string;
  customerEmail: string;
  restaurantName: string;
  itemsSummary: string;
  itemCount: number;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  deliveryPartnerName?: string;
  cancellationReason?: string;
  createdAt: string;
  isoDate: string;
}

export interface RevenuePoint {
  label: string;
  grossRevenue: number;
  platformCommission: number;
  orders: number;
  refunds: number;
}

export type AdminDateRange = 'daily' | 'weekly' | 'monthly' | 'yearly';

export type ApprovalStatus = RestaurantApprovalStatus;
