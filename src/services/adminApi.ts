import apiClient from './api';
import type {
  AdminOrderView,
  Coupon,
  CustomerSummary,
  DeliveryPartner,
  PaymentRecord,
  Review,
} from '../types/admin.types';

/**
 * Typed Admin API service layer ready for backend integration.
 * Stages 2–10 consume structured mock data initially; swap these functions
 * to real endpoints once the backend API is deployed.
 */
export const adminApi = {
  async fetchOrders(): Promise<AdminOrderView[]> {
    const { data } = await apiClient.get<AdminOrderView[]>('/admin/orders');
    return data;
  },
  async fetchPayments(): Promise<PaymentRecord[]> {
    const { data } = await apiClient.get<PaymentRecord[]>('/admin/payments');
    return data;
  },
  async fetchDeliveryPartners(): Promise<DeliveryPartner[]> {
    const { data } = await apiClient.get<DeliveryPartner[]>('/admin/delivery-partners');
    return data;
  },
  async fetchCustomers(): Promise<CustomerSummary[]> {
    const { data } = await apiClient.get<CustomerSummary[]>('/admin/customers');
    return data;
  },
  async fetchReviews(): Promise<Review[]> {
    const { data } = await apiClient.get<Review[]>('/admin/reviews');
    return data;
  },
  async fetchCoupons(): Promise<Coupon[]> {
    const { data } = await apiClient.get<Coupon[]>('/admin/coupons');
    return data;
  },
};
