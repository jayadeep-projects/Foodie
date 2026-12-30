import type { Order, User } from '../../types';
import type { CustomerSummary } from '../../types/admin.types';

export interface CustomerMetricsResult {
  customers: CustomerSummary[];
  totalCustomers: number;
  activeCustomers: number;
  repeatCustomers: number;
  totalSpending: number;
}

export function buildCustomerSummaries(
  registeredUsers: User[],
  orders: Order[],
  inactiveCustomerIds: string[]
): CustomerMetricsResult {
  const inactiveSet = new Set(inactiveCustomerIds);
  const customerUsers = registeredUsers.filter((u) => u.role === 'customer');

  const customers: CustomerSummary[] = customerUsers.map((user) => {
    const emailLower = user.email.toLowerCase();
    const userOrders = orders.filter(
      (ord) =>
        ord.userId === user.id ||
        (ord.customerEmail ?? '').toLowerCase() === emailLower
    );
    const totalSpent = userOrders
      .filter((ord) => ord.status !== 'cancelled')
      .reduce((acc, ord) => acc + ord.summary.total, 0);

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone || '—',
      registeredAt: 'Registered locally',
      totalOrders: userOrders.length,
      totalSpent,
      status: inactiveSet.has(user.id) ? 'inactive' : 'active',
      complaintsCount: 0,
    };
  });

  const activeCustomers = customers.filter((c) => c.status === 'active').length;
  const repeatCustomers = customers.filter((c) => c.totalOrders >= 2).length;
  const totalSpending = customers.reduce((acc, c) => acc + c.totalSpent, 0);

  return {
    customers,
    totalCustomers: customers.length,
    activeCustomers,
    repeatCustomers,
    totalSpending,
  };
}
