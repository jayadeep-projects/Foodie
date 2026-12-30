import { describe, expect, it } from 'vitest';
import { filterNotificationsForRecipient } from '../context/NotificationsContext';
import type { AppNotification } from '../context/NotificationsContext';
import type { User } from '../types';

const customerA: User = {
  id: 'u-a',
  fullName: 'Aarav',
  email: 'aarav@example.com',
  phone: '9876543210',
  role: 'customer',
  addresses: [],
};

const customerB: User = {
  id: 'u-b',
  fullName: 'Priya',
  email: 'priya@example.com',
  phone: '9876543211',
  role: 'customer',
  addresses: [],
};

const sampleNotifs: AppNotification[] = [
  {
    id: 'n-1',
    audience: 'customer',
    kind: 'order',
    title: 'Order A1',
    message: 'Confirmed',
    recipientUserId: 'u-a',
    recipientEmail: 'aarav@example.com',
    createdAt: '9:00 AM',
    read: false,
  },
  {
    id: 'n-2',
    audience: 'customer',
    kind: 'delivery',
    title: 'Order B1',
    message: 'On the way',
    recipientUserId: 'u-b',
    recipientEmail: 'priya@example.com',
    createdAt: '9:02 AM',
    read: false,
  },
  {
    id: 'n-3',
    audience: 'customer',
    kind: 'eta',
    title: 'Order A2',
    message: '5 mins left',
    recipientEmail: 'AARAV@example.com',
    createdAt: '9:05 AM',
    read: false,
  },
  {
    id: 'n-4',
    audience: 'customer',
    kind: 'order',
    title: 'Legacy unassigned',
    message: 'Old alert',
    createdAt: '8:00 AM',
    read: false,
  },
  {
    id: 'n-5',
    audience: 'admin',
    kind: 'order',
    title: 'Admin Alert',
    message: 'New order placed',
    createdAt: '9:01 AM',
    read: false,
  },
];

describe('Per-Customer Notification Isolation', () => {
  it('hides all customer notifications when logged out', () => {
    expect(filterNotificationsForRecipient(sampleNotifs, 'customer', null)).toEqual(
      []
    );
  });

  it('shows only notifications matching the signed-in customer', () => {
    expect(
      filterNotificationsForRecipient(sampleNotifs, 'customer', customerA).map(
        (n) => n.id
      )
    ).toEqual(['n-1', 'n-3']);

    expect(
      filterNotificationsForRecipient(sampleNotifs, 'customer', customerB).map(
        (n) => n.id
      )
    ).toEqual(['n-2']);
  });

  it('shows all admin notifications for admin audience', () => {
    expect(
      filterNotificationsForRecipient(sampleNotifs, 'admin').map((n) => n.id)
    ).toEqual(['n-5']);
  });
});
