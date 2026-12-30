import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Ban,
  CheckCircle2,
  Eye,
  PencilLine,
  Plus,
  Search,
  Star,
  Store,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrdersContext';
import { useReviews } from '../../context/ReviewsContext';
import type { Restaurant } from '../../types';
import type { RestaurantApprovalStatus } from '../../types/admin.types';
import {
  computeRestaurantRatingMap,
  getPerformanceDecision,
} from '../../utils/ratingHelpers';
import { StatCard } from '../components/StatCard';
import { useAdminCatalog } from '../context/AdminCatalogContext';
import type { ManagedRestaurant } from '../context/AdminCatalogContext';
import { formatInr, mapLiveOrderToAdminView } from '../utils/adminMetrics';
import './Restaurants.css';

interface AdminRestaurantsProps {
  onNotify: (message: string) => void;
}

type ApprovalFilter = 'all' | RestaurantApprovalStatus;

interface RestaurantFormState {
  name: string;
  address: string;
  cuisines: string;
  image: string;
  deliveryTime: string;
  deliveryFee: string;
  priceForTwo: string;
  approvalStatus: RestaurantApprovalStatus;
}

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const EMPTY_FORM: RestaurantFormState = {
  name: '',
  address: '',
  cuisines: '',
  image: '',
  deliveryTime: '25–30 min',
  deliveryFee: '29',
  priceForTwo: '600',
  approvalStatus: 'pending',
};

export function Restaurants({ onNotify }: AdminRestaurantsProps) {
  const { user } = useAuth();
  const { orders: liveOrders } = useOrders();
  const { reviews } = useReviews();
  const restaurantRatings = useMemo(
    () => computeRestaurantRatingMap(reviews),
    [reviews]
  );
  const {
    restaurants,
    addRestaurant,
    updateRestaurant,
    deleteRestaurant,
    setRestaurantApproval,
  } = useAdminCatalog();

  const [query, setQuery] = useState<string>('');
  const [approvalFilter, setApprovalFilter] = useState<ApprovalFilter>('all');

  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingRest, setEditingRest] = useState<ManagedRestaurant | null>(null);
  const [form, setForm] = useState<RestaurantFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string>('');

  const [viewingRest, setViewingRest] = useState<ManagedRestaurant | null>(null);
  const [deletingRest, setDeletingRest] = useState<ManagedRestaurant | null>(null);

  const liveOrderStats = useMemo(() => {
    const map = new Map<string, { orders: number; revenue: number }>();
    for (const raw of liveOrders) {
      const view = mapLiveOrderToAdminView(raw, user?.fullName ?? 'Customer');
      if (view.orderStatus === 'cancelled') continue;
      const existing = map.get(view.restaurantName) ?? { orders: 0, revenue: 0 };
      map.set(view.restaurantName, {
        orders: existing.orders + 1,
        revenue: existing.revenue + view.amount,
      });
    }
    return map;
  }, [liveOrders, user?.fullName]);

  const counts = useMemo(() => {
    let approved = 0;
    let pending = 0;
    let inactive = 0;
    for (const r of restaurants) {
      if (r.approvalStatus === 'approved') approved += 1;
      else if (r.approvalStatus === 'pending') pending += 1;
      else inactive += 1;
    }
    return { total: restaurants.length, approved, pending, inactive };
  }, [restaurants]);

  const filteredRestaurants = useMemo(() => {
    const q = query.trim().toLowerCase();
    return restaurants.filter((rest) => {
      if (approvalFilter !== 'all' && rest.approvalStatus !== approvalFilter) {
        return false;
      }
      if (!q) return true;
      return (
        rest.name.toLowerCase().includes(q) ||
        rest.address.toLowerCase().includes(q) ||
        rest.cuisines.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [restaurants, query, approvalFilter]);

  const openAddModal = () => {
    setEditingRest(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (rest: ManagedRestaurant) => {
    setEditingRest(rest);
    setForm({
      name: rest.name,
      address: rest.address,
      cuisines: rest.cuisines.join(', '),
      image: rest.image,
      deliveryTime: rest.deliveryTime,
      deliveryFee: String(rest.deliveryFee),
      priceForTwo: String(rest.priceForTwo),
      approvalStatus: rest.approvalStatus,
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = form.name.trim();
    const address = form.address.trim();
    const cuisines = form.cuisines
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);

    if (name.length < 2) {
      setFormError('Restaurant name must be at least 2 characters.');
      return;
    }
    if (!address) {
      setFormError('Please enter the restaurant location.');
      return;
    }
    if (cuisines.length === 0) {
      setFormError('Enter at least one cuisine type.');
      return;
    }

    const deliveryFee = Math.max(0, Number(form.deliveryFee) || 0);
    const priceForTwo = Math.max(100, Number(form.priceForTwo) || 500);
    const image = form.image.trim() || DEFAULT_IMAGE;

    if (editingRest) {
      const updated: Restaurant = {
        ...editingRest,
        name,
        slug: slugify(name) || editingRest.slug,
        address,
        cuisines,
        image,
        deliveryTime: form.deliveryTime.trim() || '25–30 min',
        deliveryFee,
        priceForTwo,
        isOpen: form.approvalStatus === 'approved',
      };
      updateRestaurant(updated);
      setRestaurantApproval(editingRest.id, form.approvalStatus);
      onNotify(`Updated restaurant "${name}".`);
    } else {
      const newRest: Restaurant = {
        id: `rest-admin-${Date.now()}`,
        name,
        slug: slugify(name) || `restaurant-${Date.now()}`,
        address,
        cuisines,
        image,
        rating: 0,
        reviewCount: 0,
        deliveryTime: form.deliveryTime.trim() || '25–30 min',
        deliveryTimeMinutes: 28,
        deliveryFee,
        priceForTwo,
        distanceKm: 2.0,
        isOpen: form.approvalStatus === 'approved',
      };
      addRestaurant(newRest, form.approvalStatus);
      onNotify(`Added restaurant "${name}" (${form.approvalStatus}).`);
    }

    setFormOpen(false);
  };

  const handleApprovalChange = (
    rest: ManagedRestaurant,
    status: RestaurantApprovalStatus
  ) => {
    setRestaurantApproval(rest.id, status);
    onNotify(`"${rest.name}" marked as ${status}.`);
  };

  const handleConfirmDelete = () => {
    if (!deletingRest) return;
    deleteRestaurant(deletingRest.id);
    onNotify(`Removed restaurant "${deletingRest.name}".`);
    setDeletingRest(null);
  };

  const viewingOrders = useMemo(() => {
    if (!viewingRest) return [];
    return liveOrders
      .map((order) => mapLiveOrderToAdminView(order, user?.fullName ?? 'Customer'))
      .filter((ord) => ord.restaurantName === viewingRest.name);
  }, [viewingRest, liveOrders, user?.fullName]);

  return (
    <div className="admin-restaurants">
      <section className="admin-kpi-grid" aria-label="Restaurant stats">
        <StatCard
          title="Total Restaurants"
          value={counts.total.toString()}
          subtitle="Live catalog & admin additions"
          icon={<Store size={20} />}
          tone="orange"
        />
        <StatCard
          title="Approved"
          value={counts.approved.toString()}
          subtitle="Active on storefront"
          icon={<CheckCircle2 size={20} />}
          tone="green"
        />
        <StatCard
          title="Pending Approval"
          value={counts.pending.toString()}
          subtitle="Awaiting admin review"
          icon={<Star size={20} />}
          tone="blue"
        />
        <StatCard
          title="Inactive / Rejected"
          value={counts.inactive.toString()}
          subtitle="Hidden or deactivated"
          icon={<Ban size={20} />}
          tone="rose"
        />
      </section>

      <section className="admin-panel">
        <div className="catalog-toolbar">
          <div className="orders-search">
            <Search size={16} className="orders-search__icon" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search restaurant name, cuisine, location..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search restaurants"
            />
          </div>

          <div className="catalog-toolbar__right">
            <select
              value={approvalFilter}
              onChange={(event) =>
                setApprovalFilter(event.target.value as ApprovalFilter)
              }
              aria-label="Filter by approval status"
            >
              <option value="all">All Statuses</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
              <option value="inactive">Inactive</option>
            </select>

            <button
              type="button"
              className="btn btn-primary catalog-add-btn"
              onClick={openAddModal}
            >
              <Plus size={16} /> Add Restaurant
            </button>
          </div>
        </div>

        {filteredRestaurants.length === 0 ? (
          <div className="admin-empty-state">
            <strong>No restaurants match your filter</strong>
            <span>Try adjusting your search or add a new restaurant.</span>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table rest-table">
              <thead>
                <tr>
                  <th>Restaurant</th>
                  <th>Location</th>
                  <th>Cuisine</th>
                  <th>Rating</th>
                  <th>Admin Decision</th>
                  <th>Orders</th>
                  <th>Revenue</th>
                  <th>Status</th>
                  <th className="order-table__actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRestaurants.map((rest) => {
                  const stats = liveOrderStats.get(rest.name) ?? {
                    orders: 0,
                    revenue: 0,
                  };
                  const liveRate = restaurantRatings.get(
                    rest.name.trim().toLowerCase()
                  );
                  const displayRating = liveRate ? liveRate.avg : rest.rating;
                  const displayCount = liveRate ? liveRate.count : 0;
                  const decision = getPerformanceDecision(
                    displayRating,
                    liveRate ? liveRate.count : rest.reviewCount
                  );
                  return (
                    <tr key={rest.id}>
                      <td>
                        <div className="rest-cell">
                          <img src={rest.image} alt={rest.name} />
                          <div>
                            <strong>{rest.name}</strong>
                            <span>₹{rest.priceForTwo} for two</span>
                          </div>
                        </div>
                      </td>
                      <td className="rest-loc-cell">{rest.address}</td>
                      <td>
                        <div className="cuisine-tags">
                          {rest.cuisines.slice(0, 2).map((c) => (
                            <span key={c} className="cuisine-tag">
                              {c}
                            </span>
                          ))}
                          {rest.cuisines.length > 2 && (
                            <span className="cuisine-tag">
                              +{rest.cuisines.length - 2}
                            </span>
                          )}
                        </div>
                      </td>
                      <td>
                        {displayRating > 0 ? (
                          <strong className="rating-inline">
                            ★ {displayRating.toFixed(1)}{' '}
                            {displayCount > 0 && (
                              <span style={{ color: '#6b7280', fontWeight: 500, fontSize: '0.73rem' }}>
                                ({displayCount} new)
                              </span>
                            )}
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
                      <td>{stats.orders}</td>
                      <td>
                        <strong>{formatInr(stats.revenue)}</strong>
                      </td>
                      <td>
                        <span
                          className={`approval-pill approval-pill--${rest.approvalStatus}`}
                        >
                          {rest.approvalStatus}
                        </span>
                      </td>
                      <td className="order-table__actions-col">
                        <div className="order-table__actions">
                          <button
                            type="button"
                            className="ord-action-btn"
                            title="View details & orders"
                            onClick={() => setViewingRest(rest)}
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            className="ord-action-btn ord-action-btn--primary"
                            title="Edit restaurant"
                            onClick={() => openEditModal(rest)}
                          >
                            <PencilLine size={15} />
                          </button>
                          {rest.approvalStatus !== 'approved' && (
                            <button
                              type="button"
                              className="ord-action-btn ord-action-btn--success"
                              title="Approve restaurant"
                              onClick={() => handleApprovalChange(rest, 'approved')}
                            >
                              <CheckCircle2 size={15} />
                            </button>
                          )}
                          {rest.approvalStatus === 'pending' && (
                            <button
                              type="button"
                              className="ord-action-btn ord-action-btn--danger"
                              title="Reject restaurant"
                              onClick={() => handleApprovalChange(rest, 'rejected')}
                            >
                              <XCircle size={15} />
                            </button>
                          )}
                          {rest.approvalStatus === 'approved' && (
                            <button
                              type="button"
                              className="ord-action-btn"
                              title="Deactivate restaurant"
                              onClick={() => handleApprovalChange(rest, 'inactive')}
                            >
                              <Ban size={15} />
                            </button>
                          )}
                          <button
                            type="button"
                            className="ord-action-btn ord-action-btn--danger"
                            title="Delete restaurant"
                            onClick={() => setDeletingRest(rest)}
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

      {/* Add / Edit Restaurant Modal */}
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
                <h2>{editingRest ? 'Edit Restaurant' : 'Add Restaurant'}</h2>
                <p>Changes are persisted in local admin state.</p>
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
                <label htmlFor="rest-name">Restaurant Name</label>
                <input
                  id="rest-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Royal Spice Bistro"
                />
              </div>

              <div className="admin-form-field">
                <label htmlFor="rest-address">Location / Address</label>
                <input
                  id="rest-address"
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="e.g. 12 MG Road, Bengaluru"
                />
              </div>

              <div className="admin-form-field">
                <label htmlFor="rest-cuisines">Cuisines (comma separated)</label>
                <input
                  id="rest-cuisines"
                  type="text"
                  value={form.cuisines}
                  onChange={(e) => setForm({ ...form, cuisines: e.target.value })}
                  placeholder="e.g. Biryani, North Indian, Tandoor"
                />
              </div>

              <div className="admin-form-row-2">
                <div className="admin-form-field">
                  <label htmlFor="rest-fee">Delivery Fee (₹)</label>
                  <input
                    id="rest-fee"
                    type="number"
                    min={0}
                    value={form.deliveryFee}
                    onChange={(e) =>
                      setForm({ ...form, deliveryFee: e.target.value })
                    }
                  />
                </div>
                <div className="admin-form-field">
                  <label htmlFor="rest-two">Price for Two (₹)</label>
                  <input
                    id="rest-two"
                    type="number"
                    min={100}
                    value={form.priceForTwo}
                    onChange={(e) =>
                      setForm({ ...form, priceForTwo: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="admin-form-row-2">
                <div className="admin-form-field">
                  <label htmlFor="rest-time">Delivery Time</label>
                  <input
                    id="rest-time"
                    type="text"
                    value={form.deliveryTime}
                    onChange={(e) =>
                      setForm({ ...form, deliveryTime: e.target.value })
                    }
                  />
                </div>
                <div className="admin-form-field">
                  <label htmlFor="rest-status">Approval Status</label>
                  <select
                    id="rest-status"
                    value={form.approvalStatus}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        approvalStatus: e.target.value as RestaurantApprovalStatus,
                      })
                    }
                  >
                    <option value="approved">Approved</option>
                    <option value="pending">Pending</option>
                    <option value="rejected">Rejected</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="admin-form-field">
                <label htmlFor="rest-image">Image URL (optional)</label>
                <input
                  id="rest-image"
                  type="url"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="https://..."
                />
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
                  {editingRest ? 'Save Changes' : 'Create Restaurant'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Restaurant Details & Order History Modal */}
      {viewingRest && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setViewingRest(null)}
        >
          <div
            className="admin-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal__head">
              <div>
                <h2>{viewingRest.name}</h2>
                <p>{viewingRest.address}</p>
              </div>
              <button
                type="button"
                className="admin-modal__close"
                onClick={() => setViewingRest(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="admin-modal__body">
              <img
                src={viewingRest.image}
                alt={viewingRest.name}
                className="rest-modal-banner"
              />
              <div className="order-detail-grid">
                <div>
                  <span>Cuisines</span>
                  <strong>{viewingRest.cuisines.join(', ')}</strong>
                </div>
                <div>
                  <span>Status</span>
                  <strong className="capitalize">
                    {viewingRest.approvalStatus}
                  </strong>
                </div>
                <div>
                  <span>Delivery Time / Fee</span>
                  <strong>
                    {viewingRest.deliveryTime} · ₹{viewingRest.deliveryFee}
                  </strong>
                </div>
                <div>
                  <span>Price for Two</span>
                  <strong>₹{viewingRest.priceForTwo}</strong>
                </div>
              </div>

              <div className="order-detail-box">
                <span>Live Order History ({viewingOrders.length})</span>
                {viewingOrders.length === 0 ? (
                  <p>No live orders recorded for this restaurant yet.</p>
                ) : (
                  <ul className="order-detail-items">
                    {viewingOrders.map((ord) => (
                      <li key={ord.id}>
                        <span>
                          {ord.id} · {ord.customerName} ({ord.orderStatus})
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
                  onClick={() => setViewingRest(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingRest && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeletingRest(null)}
        >
          <div
            className="admin-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal__head">
              <div>
                <h2>Delete Restaurant</h2>
                <p>{deletingRest.name}</p>
              </div>
              <button
                type="button"
                className="admin-modal__close"
                onClick={() => setDeletingRest(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <div className="admin-modal__body">
              <p className="admin-modal__warn">
                Remove <strong>{deletingRest.name}</strong> from the admin
                restaurant list? You can re-add it later if needed.
              </p>
              <div className="admin-modal__foot">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setDeletingRest(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-danger-solid"
                  onClick={handleConfirmDelete}
                >
                  Delete Restaurant
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
