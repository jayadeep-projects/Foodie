import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  Info,
  PencilLine,
  Plus,
  Search,
  Star,
  Trash2,
  Truck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDelivery } from '../../context/DeliveryContext';
import { useOrders } from '../../context/OrdersContext';
import type { DeliveryPartner } from '../../types/admin.types';
import { getPerformanceDecision } from '../../utils/ratingHelpers';
import { StatCard } from '../components/StatCard';
import { formatInr, mapLiveOrderToAdminView } from '../utils/adminMetrics';
import { computeDeliveryMetrics } from '../utils/deliveryMetrics';
import './DeliveryManagement.css';

interface DeliveryManagementProps {
  onNotify: (message: string) => void;
}

type PartnerStatus = DeliveryPartner['status'];
type StatusFilter = 'all' | PartnerStatus;

interface PartnerFormState {
  fullName: string;
  phone: string;
  vehicle: string;
  status: PartnerStatus;
}

const EMPTY_FORM: PartnerFormState = {
  fullName: '',
  phone: '',
  vehicle: '',
  status: 'available',
};

export function DeliveryManagement({ onNotify }: DeliveryManagementProps) {
  const { user } = useAuth();
  const { orders: liveOrders } = useOrders();
  const { partners, addPartner, updatePartner, removePartner } = useDelivery();
  const [query, setQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingPartner, setEditingPartner] = useState<DeliveryPartner | null>(
    null
  );
  const [form, setForm] = useState<PartnerFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string>('');

  const [viewingPartner, setViewingPartner] = useState<DeliveryPartner | null>(
    null
  );
  const [deletingPartner, setDeletingPartner] =
    useState<DeliveryPartner | null>(null);

  const mappedOrders = useMemo(
    () =>
      liveOrders.map((order) =>
        mapLiveOrderToAdminView(order, user?.fullName ?? 'Customer')
      ),
    [liveOrders, user?.fullName]
  );

  const metrics = useMemo(
    () => computeDeliveryMetrics(partners, mappedOrders),
    [partners, mappedOrders]
  );

  const filteredPartners = useMemo(() => {
    const q = query.trim().toLowerCase();
    return partners.filter((partner) => {
      if (statusFilter !== 'all' && partner.status !== statusFilter) return false;
      if (!q) return true;
      return (
        partner.fullName.toLowerCase().includes(q) ||
        partner.phone.toLowerCase().includes(q) ||
        partner.vehicle.toLowerCase().includes(q)
      );
    });
  }, [partners, query, statusFilter]);

  const openAddModal = () => {
    setEditingPartner(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (partner: DeliveryPartner) => {
    setEditingPartner(partner);
    setForm({
      fullName: partner.fullName,
      phone: partner.phone,
      vehicle: partner.vehicle,
      status: partner.status,
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fullName = form.fullName.trim();
    const phone = form.phone.trim();
    const vehicle = form.vehicle.trim();

    if (fullName.length < 2) {
      setFormError('Partner name must be at least 2 characters.');
      return;
    }
    if (phone.length < 8) {
      setFormError('Please enter a valid contact phone number.');
      return;
    }
    if (!vehicle) {
      setFormError('Please enter vehicle details.');
      return;
    }

    if (editingPartner) {
      updatePartner({
        ...editingPartner,
        fullName,
        phone,
        vehicle,
        status: form.status,
      });
      onNotify(`Updated delivery partner "${fullName}".`);
    } else {
      const nextPartner: DeliveryPartner = {
        id: `dp-${Date.now()}`,
        fullName,
        phone,
        vehicle,
        status: form.status,
        activeOrdersCount: 0,
        completedDeliveries: 0,
        delayedDeliveries: 0,
        averageDeliveryMinutes: 0,
        rating: 0,
        totalReviews: 0,
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      addPartner(nextPartner);
      onNotify(`Added delivery partner "${fullName}".`);
    }

    setFormOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deletingPartner) return;
    removePartner(deletingPartner.id);
    onNotify(`Removed delivery partner "${deletingPartner.fullName}".`);
    setDeletingPartner(null);
  };

  const partnerOrders = useMemo(() => {
    if (!viewingPartner) return [];
    const target = viewingPartner.fullName.toLowerCase();
    return mappedOrders.filter(
      (ord) => (ord.deliveryPartnerName ?? '').toLowerCase() === target
    );
  }, [viewingPartner, mappedOrders]);

  return (
    <div className="admin-delivery">
      <div className="admin-notice" role="note">
        <Info size={16} aria-hidden="true" />
        <span>
          <strong>Live Shared Fleet ({partners.length} partners):</strong> When
          a customer places an order at Checkout, an available partner is
          assigned automatically and released when the order is delivered or
          cancelled.
        </span>
      </div>

      {/* 8 Delivery KPI Cards */}
      <section className="admin-kpi-grid" aria-label="Delivery KPIs">
        <StatCard
          title="Total Delivery Partners"
          value={metrics.totalPartners.toString()}
          subtitle="Registered fleet"
          icon={<Users size={20} />}
          tone="indigo"
        />
        <StatCard
          title="Available Partners"
          value={metrics.availablePartners.toString()}
          subtitle="Ready for dispatch"
          icon={<UserCheck size={20} />}
          tone="green"
        />
        <StatCard
          title="Active Deliveries"
          value={metrics.activeDeliveries.toString()}
          subtitle="Currently out for delivery"
          icon={<Truck size={20} />}
          tone="blue"
        />
        <StatCard
          title="Completed Deliveries"
          value={metrics.completedDeliveries.toString()}
          subtitle="Fulfilled orders"
          icon={<CheckCircle2 size={20} />}
          tone="green"
        />
        <StatCard
          title="Delayed Deliveries"
          value={metrics.delayedDeliveries.toString()}
          subtitle="Exceeded ETA window"
          icon={<AlertTriangle size={20} />}
          tone="rose"
        />
        <StatCard
          title="Avg. Delivery Time"
          value={
            metrics.averageDeliveryMinutes > 0
              ? `${metrics.averageDeliveryMinutes} min`
              : '—'
          }
          subtitle="Across active fleet"
          icon={<Clock size={20} />}
          tone="orange"
        />
        <StatCard
          title="Delivery Success Rate"
          value={
            metrics.successRatePercent !== null
              ? `${metrics.successRatePercent}%`
              : '—'
          }
          subtitle="On-time completion share"
          icon={<CheckCircle2 size={20} />}
          tone="blue"
        />
        <StatCard
          title="Partner Rating"
          value={
            metrics.averageRating !== null
              ? `${metrics.averageRating} / 5`
              : '—'
          }
          subtitle="Customer delivery feedback"
          icon={<Star size={20} />}
          tone="orange"
        />
      </section>

      {/* Partners Directory */}
      <section className="admin-panel">
        <div className="catalog-toolbar">
          <div className="orders-search">
            <Search size={16} className="orders-search__icon" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search partner name, phone, vehicle..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search delivery partners"
            />
          </div>

          <div className="catalog-toolbar__right">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              aria-label="Filter by partner status"
            >
              <option value="all">All Statuses</option>
              <option value="available">Available</option>
              <option value="on-delivery">On Delivery</option>
              <option value="offline">Offline</option>
            </select>

            <button
              type="button"
              className="btn btn-primary catalog-add-btn"
              onClick={openAddModal}
            >
              <Plus size={16} /> Add Partner
            </button>
          </div>
        </div>

        {filteredPartners.length === 0 ? (
          <div className="admin-empty-state admin-empty-state--tall">
            <strong>
              {partners.length === 0
                ? 'No delivery partners added yet'
                : 'No partners match your filters'}
            </strong>
            <span>
              {partners.length === 0
                ? 'Click "Add Partner" to register your first delivery executive.'
                : 'Try adjusting your search or status filter.'}
            </span>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Partner</th>
                  <th>Phone</th>
                  <th>Vehicle</th>
                  <th>Status</th>
                  <th>Active</th>
                  <th>Completed</th>
                  <th>Delayed</th>
                  <th>Rating</th>
                  <th>Admin Decision</th>
                  <th className="order-table__actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPartners.map((partner) => {
                  const decision = getPerformanceDecision(
                    partner.rating,
                    partner.totalReviews
                  );
                  return (
                  <tr key={partner.id}>
                    <td>
                      <div className="order-table__cell-stack">
                        <strong>{partner.fullName}</strong>
                        <span>Joined {partner.joinedAt}</span>
                      </div>
                    </td>
                    <td>{partner.phone}</td>
                    <td>{partner.vehicle}</td>
                    <td>
                      <span
                        className={`dp-pill dp-pill--${partner.status}`}
                      >
                        {partner.status.replace(/-/g, ' ')}
                      </span>
                    </td>
                    <td>{partner.activeOrdersCount}</td>
                    <td>{partner.completedDeliveries}</td>
                    <td>{partner.delayedDeliveries}</td>
                    <td>
                      {partner.rating > 0 ? (
                        <strong className="rating-inline">
                          ★ {partner.rating.toFixed(1)}{' '}
                          <span style={{ color: '#6b7280', fontWeight: 500, fontSize: '0.74rem' }}>
                            ({partner.totalReviews})
                          </span>
                        </strong>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      <span className={`perf-pill perf-pill--${decision.tone}`}>
                        {decision.label}
                      </span>
                    </td>
                    <td className="order-table__actions-col">
                      <div className="order-table__actions">
                        <button
                          type="button"
                          className="ord-action-btn"
                          title="View profile & delivery history"
                          onClick={() => setViewingPartner(partner)}
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          className="ord-action-btn ord-action-btn--primary"
                          title="Edit partner"
                          onClick={() => openEditModal(partner)}
                        >
                          <PencilLine size={15} />
                        </button>
                        <button
                          type="button"
                          className="ord-action-btn ord-action-btn--danger"
                          title="Remove partner"
                          onClick={() => setDeletingPartner(partner)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Add / Edit Partner Modal */}
      {formOpen && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setFormOpen(false)}
        >
          <div
            className="admin-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal__head">
              <div>
                <h2>
                  {editingPartner
                    ? 'Edit Delivery Partner'
                    : 'Add Delivery Partner'}
                </h2>
                <p>Partner records persist in this browser.</p>
              </div>
              <button
                type="button"
                className="admin-modal__close"
                onClick={() => setFormOpen(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <form className="admin-modal__body" onSubmit={handleSave}>
              <div className="admin-form-field">
                <label htmlFor="dp-name">Full Name</label>
                <input
                  id="dp-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="e.g. Rohan Verma"
                />
              </div>

              <div className="admin-form-field">
                <label htmlFor="dp-phone">Phone Number</label>
                <input
                  id="dp-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98450 11223"
                />
              </div>

              <div className="admin-form-row-2">
                <div className="admin-form-field">
                  <label htmlFor="dp-vehicle">Vehicle</label>
                  <input
                    id="dp-vehicle"
                    type="text"
                    value={form.vehicle}
                    onChange={(e) =>
                      setForm({ ...form, vehicle: e.target.value })
                    }
                    placeholder="EV Scooter · KA-01-EQ-4512"
                  />
                </div>

                <div className="admin-form-field">
                  <label htmlFor="dp-status">Availability Status</label>
                  <select
                    id="dp-status"
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as PartnerStatus })
                    }
                  >
                    <option value="available">Available</option>
                    <option value="on-delivery">On Delivery</option>
                    <option value="offline">Offline</option>
                  </select>
                </div>
              </div>

              {formError && (
                <p className="admin-modal__error" role="alert">
                  {formError}
                </p>
              )}

              <div className="admin-modal__foot">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setFormOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingPartner ? 'Save Changes' : 'Add Partner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Partner Profile & History Modal */}
      {viewingPartner && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setViewingPartner(null)}
        >
          <div
            className="admin-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal__head">
              <div>
                <h2>{viewingPartner.fullName}</h2>
                <p>
                  {viewingPartner.vehicle} · {viewingPartner.phone}
                </p>
              </div>
              <button
                type="button"
                className="admin-modal__close"
                onClick={() => setViewingPartner(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="admin-modal__body">
              <div className="order-detail-grid">
                <div>
                  <span>Status</span>
                  <strong className="capitalize">
                    {viewingPartner.status.replace(/-/g, ' ')}
                  </strong>
                </div>
                <div>
                  <span>Joined</span>
                  <strong>{viewingPartner.joinedAt}</strong>
                </div>
                <div>
                  <span>Completed / Delayed</span>
                  <strong>
                    {viewingPartner.completedDeliveries} /{' '}
                    {viewingPartner.delayedDeliveries}
                  </strong>
                </div>
                <div>
                  <span>Rating</span>
                  <strong>
                    {viewingPartner.rating > 0
                      ? `★ ${viewingPartner.rating.toFixed(1)}`
                      : 'Unrated'}
                  </strong>
                </div>
              </div>

              <div className="order-detail-box">
                <span>Assigned Order History ({partnerOrders.length})</span>
                {partnerOrders.length === 0 ? (
                  <p>
                    No live orders assigned to {viewingPartner.fullName} yet.
                  </p>
                ) : (
                  <ul className="order-detail-items">
                    {partnerOrders.map((ord) => (
                      <li key={ord.id}>
                        <span>
                          {ord.id} · {ord.restaurantName} ({ord.orderStatus})
                        </span>
                        <strong>{formatInr(ord.amount)}</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="admin-modal__foot">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setViewingPartner(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deletingPartner && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeletingPartner(null)}
        >
          <div
            className="admin-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal__head">
              <div>
                <h2>Remove Partner</h2>
                <p>{deletingPartner.fullName}</p>
              </div>
              <button
                type="button"
                className="admin-modal__close"
                onClick={() => setDeletingPartner(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <div className="admin-modal__body">
              <p className="admin-modal__warn">
                Remove <strong>{deletingPartner.fullName}</strong> from your
                delivery fleet?
              </p>
              <div className="admin-modal__foot">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setDeletingPartner(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-danger-solid"
                  onClick={handleConfirmDelete}
                >
                  Remove Partner
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
