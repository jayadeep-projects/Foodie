import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  CheckCircle2,
  Info,
  Percent,
  Plus,
  Search,
  Tag,
  TicketPercent,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import type { Coupon } from '../../types/admin.types';
import { StatCard } from '../components/StatCard';
import { SEED_COUPONS } from '../data/adminMockData';
import './Coupons.css';

interface CouponsProps {
  onNotify: (message: string) => void;
}

const COUPONS_STORAGE_KEY = 'foodie_admin_coupons';

interface CouponFormState {
  code: string;
  description: string;
  discountPercent: string;
  maxDiscount: string;
  minOrderValue: string;
  validFrom: string;
  validUntil: string;
}

function defaultForm(): CouponFormState {
  const today = new Date().toISOString().slice(0, 10);
  const nextMonth = new Date(Date.now() + 30 * 86400000)
    .toISOString()
    .slice(0, 10);
  return {
    code: '',
    description: '',
    discountPercent: '20',
    maxDiscount: '100',
    minOrderValue: '249',
    validFrom: today,
    validUntil: nextMonth,
  };
}

function loadCoupons(): Coupon[] {
  try {
    const raw = localStorage.getItem(COUPONS_STORAGE_KEY);
    if (!raw) return SEED_COUPONS;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Coupon[]) : SEED_COUPONS;
  } catch {
    return SEED_COUPONS;
  }
}

export function Coupons({ onNotify }: CouponsProps) {
  const [coupons, setCoupons] = useState<Coupon[]>(loadCoupons);
  const [query, setQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>(
    'all'
  );
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [form, setForm] = useState<CouponFormState>(defaultForm);
  const [formError, setFormError] = useState<string>('');

  useEffect(() => {
    try {
      localStorage.setItem(COUPONS_STORAGE_KEY, JSON.stringify(coupons));
    } catch {
      // Ignore storage quota errors
    }
  }, [coupons]);

  const stats = useMemo(() => {
    const active = coupons.filter((c) => c.isActive).length;
    const totalUsage = coupons.reduce((acc, c) => acc + c.usageCount, 0);
    return {
      total: coupons.length,
      active,
      inactive: coupons.length - active,
      totalUsage,
    };
  }, [coupons]);

  const filteredCoupons = useMemo(() => {
    const q = query.trim().toLowerCase();
    return coupons.filter((coupon) => {
      if (statusFilter === 'active' && !coupon.isActive) return false;
      if (statusFilter === 'inactive' && coupon.isActive) return false;
      if (!q) return true;
      return (
        coupon.code.toLowerCase().includes(q) ||
        coupon.description.toLowerCase().includes(q)
      );
    });
  }, [coupons, query, statusFilter]);

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = form.code.trim().toUpperCase();
    const discountPercent = Number(form.discountPercent);
    const maxDiscount = Number(form.maxDiscount);
    const minOrderValue = Number(form.minOrderValue);

    if (!/^[A-Z0-9_-]{3,20}$/.test(code)) {
      setFormError('Code must be 3–20 uppercase letters, digits, - or _.');
      return;
    }
    if (coupons.some((c) => c.code === code)) {
      setFormError(`Coupon code "${code}" already exists.`);
      return;
    }
    if (Number.isNaN(discountPercent) || discountPercent < 1 || discountPercent > 90) {
      setFormError('Discount percentage must be between 1% and 90%.');
      return;
    }
    if (Number.isNaN(maxDiscount) || maxDiscount < 1) {
      setFormError('Enter a valid maximum discount amount.');
      return;
    }
    if (Number.isNaN(minOrderValue) || minOrderValue < 0) {
      setFormError('Enter a valid minimum order value.');
      return;
    }
    if (form.validUntil < form.validFrom) {
      setFormError('End date must be on or after the start date.');
      return;
    }

    const nextCoupon: Coupon = {
      id: `cpn-${Date.now()}`,
      code,
      description:
        form.description.trim() ||
        `${discountPercent}% off up to ₹${maxDiscount} on orders ₹${minOrderValue}+`,
      discountPercent,
      maxDiscount,
      minOrderValue,
      validFrom: form.validFrom,
      validUntil: form.validUntil,
      isActive: true,
      usageCount: 0,
    };

    setCoupons((prev) => [nextCoupon, ...prev]);
    setFormOpen(false);
    onNotify(`Created coupon "${code}".`);
  };

  const handleToggle = (coupon: Coupon) => {
    setCoupons((prev) =>
      prev.map((c) =>
        c.id === coupon.id ? { ...c, isActive: !c.isActive } : c
      )
    );
    onNotify(
      `Coupon "${coupon.code}" ${coupon.isActive ? 'deactivated' : 'activated'}.`
    );
  };

  const handleDelete = (coupon: Coupon) => {
    setCoupons((prev) => prev.filter((c) => c.id !== coupon.id));
    onNotify(`Deleted coupon "${coupon.code}".`);
  };

  return (
    <div className="admin-coupons">
      <div className="admin-notice" role="note">
        <Info size={16} aria-hidden="true" />
        <span>
          <strong>Empty Seed State:</strong> Coupons start empty (
          <code>[]</code>). Offers created here are stored locally in this
          browser.
        </span>
      </div>

      <section className="admin-kpi-grid" aria-label="Coupon KPIs">
        <StatCard
          title="Total Coupons"
          value={stats.total.toString()}
          subtitle="Configured promo codes"
          icon={<Tag size={20} />}
          tone="indigo"
        />
        <StatCard
          title="Active Coupons"
          value={stats.active.toString()}
          subtitle="Currently redeemable"
          icon={<CheckCircle2 size={20} />}
          tone="green"
        />
        <StatCard
          title="Inactive Coupons"
          value={stats.inactive.toString()}
          subtitle="Paused or expired"
          icon={<XCircle size={20} />}
          tone="rose"
        />
        <StatCard
          title="Total Redemptions"
          value={stats.totalUsage.toString()}
          subtitle="Recorded coupon uses"
          icon={<TicketPercent size={20} />}
          tone="orange"
        />
      </section>

      <section className="admin-panel">
        <div className="catalog-toolbar">
          <div className="orders-search">
            <Search size={16} className="orders-search__icon" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search coupon code or description..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search coupons"
            />
          </div>

          <div className="catalog-toolbar__right">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')
              }
              aria-label="Filter by coupon status"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <button
              type="button"
              className="btn btn-primary catalog-add-btn"
              onClick={() => {
                setForm(defaultForm());
                setFormError('');
                setFormOpen(true);
              }}
            >
              <Plus size={16} /> Create Coupon
            </button>
          </div>
        </div>

        {filteredCoupons.length === 0 ? (
          <div className="admin-empty-state admin-empty-state--tall">
            <strong>
              {coupons.length === 0
                ? 'No coupons created yet'
                : 'No coupons match your filters'}
            </strong>
            <span>
              {coupons.length === 0
                ? 'Click "Create Coupon" to launch your first promotional offer.'
                : 'Try adjusting your search or status filter.'}
            </span>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Min Order</th>
                  <th>Validity</th>
                  <th>Usage</th>
                  <th>Status</th>
                  <th className="order-table__actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCoupons.map((coupon) => (
                  <tr key={coupon.id}>
                    <td>
                      <div className="order-table__cell-stack">
                        <code className="coupon-code-chip">{coupon.code}</code>
                        <span>{coupon.description}</span>
                      </div>
                    </td>
                    <td>
                      <strong>{coupon.discountPercent}%</strong> up to ₹
                      {coupon.maxDiscount}
                    </td>
                    <td>₹{coupon.minOrderValue}</td>
                    <td>
                      {coupon.validFrom} → {coupon.validUntil}
                    </td>
                    <td>{coupon.usageCount}</td>
                    <td>
                      <button
                        type="button"
                        className={`avail-toggle ${
                          coupon.isActive
                            ? 'avail-toggle--on'
                            : 'avail-toggle--off'
                        }`}
                        onClick={() => handleToggle(coupon)}
                      >
                        {coupon.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="order-table__actions-col">
                      <button
                        type="button"
                        className="ord-action-btn ord-action-btn--danger"
                        title="Delete coupon"
                        onClick={() => handleDelete(coupon)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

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
                <h2>Create Coupon</h2>
                <p>Configure discount rules and validity dates.</p>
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

            <form className="admin-modal__body" onSubmit={handleCreate}>
              <div className="admin-form-field">
                <label htmlFor="cpn-code">Coupon Code</label>
                <input
                  id="cpn-code"
                  type="text"
                  value={form.code}
                  onChange={(e) =>
                    setForm({ ...form, code: e.target.value.toUpperCase() })
                  }
                  placeholder="e.g. FOODIE50"
                />
              </div>

              <div className="admin-form-field">
                <label htmlFor="cpn-desc">Description</label>
                <input
                  id="cpn-desc"
                  type="text"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="e.g. 50% off first feast up to ₹100"
                />
              </div>

              <div className="admin-form-row-2">
                <div className="admin-form-field">
                  <label htmlFor="cpn-pct">
                    <Percent size={12} /> Discount %
                  </label>
                  <input
                    id="cpn-pct"
                    type="number"
                    min={1}
                    max={90}
                    value={form.discountPercent}
                    onChange={(e) =>
                      setForm({ ...form, discountPercent: e.target.value })
                    }
                  />
                </div>
                <div className="admin-form-field">
                  <label htmlFor="cpn-max">Max Discount (₹)</label>
                  <input
                    id="cpn-max"
                    type="number"
                    min={1}
                    value={form.maxDiscount}
                    onChange={(e) =>
                      setForm({ ...form, maxDiscount: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="admin-form-field">
                <label htmlFor="cpn-min">Minimum Order Value (₹)</label>
                <input
                  id="cpn-min"
                  type="number"
                  min={0}
                  value={form.minOrderValue}
                  onChange={(e) =>
                    setForm({ ...form, minOrderValue: e.target.value })
                  }
                />
              </div>

              <div className="admin-form-row-2">
                <div className="admin-form-field">
                  <label htmlFor="cpn-from">Valid From</label>
                  <input
                    id="cpn-from"
                    type="date"
                    value={form.validFrom}
                    onChange={(e) =>
                      setForm({ ...form, validFrom: e.target.value })
                    }
                  />
                </div>
                <div className="admin-form-field">
                  <label htmlFor="cpn-until">Valid Until</label>
                  <input
                    id="cpn-until"
                    type="date"
                    value={form.validUntil}
                    onChange={(e) =>
                      setForm({ ...form, validUntil: e.target.value })
                    }
                  />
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
                  Save Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
