import type { CartItem, CartSummary } from './cart.types';
import type { Address } from './user.types';

export type PaymentMethod = 'card' | 'upi' | 'cod';

export type OrderPaymentStatus = 'paid' | 'pending' | 'failed' | 'refunded';

export type OrderStatus =
  | 'confirmed'
  | 'preparing'
  | 'out-for-delivery'
  | 'delivered'
  | 'cancelled';

export interface Order {
  id: string;
  userId: string;
  customerName?: string;
  customerEmail?: string;
  items: CartItem[];
  summary: CartSummary;
  deliveryAddress: Address;
  paymentMethod: PaymentMethod;
  paymentStatus?: OrderPaymentStatus;
  status: OrderStatus;
  deliveryPartnerId?: string;
  deliveryPartnerName?: string;
  deliveryPartnerPhone?: string;
  deliveryPartnerVehicle?: string;
  deliveryPartnerRating?: number;
  cancellationReason?: string;
  estimatedDelivery: string;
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
  createdAt: string;
  isoDate?: string;
}
