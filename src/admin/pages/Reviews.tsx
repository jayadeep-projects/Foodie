import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Flag,
  Info,
  MessageSquare,
  Search,
  Star,
  ThumbsDown,
  Trash2,
} from 'lucide-react';
import { useReviews } from '../../context/ReviewsContext';
import type { Review, ReviewTargetType } from '../../types/admin.types';
import { StatCard } from '../components/StatCard';
import { computeReviewMetrics } from '../utils/reviewMetrics';
import './Reviews.css';

interface ReviewsProps {
  onNotify: (message: string) => void;
}

type ReviewTab = 'all' | ReviewTargetType | 'complaints';
type RatingFilter = 'all' | '5' | '4' | '3' | 'low';

export function Reviews({ onNotify }: ReviewsProps) {
  const { reviews, updateReview, deleteReview } = useReviews();
  const [activeTab, setActiveTab] = useState<ReviewTab>('all');
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>('all');
  const [query, setQuery] = useState<string>('');

  const metrics = useMemo(() => computeReviewMetrics(reviews), [reviews]);

  const filteredReviews = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reviews.filter((rev) => {
      if (activeTab === 'complaints' && !rev.isComplaint) return false;
      if (
        activeTab !== 'all' &&
        activeTab !== 'complaints' &&
        rev.targetType !== activeTab
      ) {
        return false;
      }
      if (ratingFilter === '5' && rev.rating !== 5) return false;
      if (ratingFilter === '4' && rev.rating !== 4) return false;
      if (ratingFilter === '3' && rev.rating !== 3) return false;
      if (ratingFilter === 'low' && rev.rating > 2) return false;
      if (!q) return true;
      return (
        rev.customerName.toLowerCase().includes(q) ||
        rev.targetName.toLowerCase().includes(q) ||
        rev.comment.toLowerCase().includes(q) ||
        rev.orderId.toLowerCase().includes(q)
      );
    });
  }, [reviews, activeTab, ratingFilter, query]);

  const handleToggleHide = (review: Review) => {
    const nextStatus = review.status === 'hidden' ? 'published' : 'hidden';
    updateReview(review.id, { status: nextStatus });
    onNotify(
      `Review ${review.id} ${nextStatus === 'hidden' ? 'hidden' : 'published'}.`
    );
  };

  const handleResolve = (review: Review) => {
    updateReview(review.id, { status: 'resolved', isFlagged: false });
    onNotify(`Marked complaint ${review.id} as resolved.`);
  };

  const handleToggleFlag = (review: Review) => {
    updateReview(review.id, { isFlagged: !review.isFlagged });
    onNotify(
      `Review ${review.id} ${review.isFlagged ? 'unflagged' : 'flagged'}.`
    );
  };

  const handleDelete = (review: Review) => {
    deleteReview(review.id);
    onNotify(`Deleted review ${review.id}.`);
  };

  return (
    <div className="admin-reviews">
      <div className="admin-notice" role="note">
        <Info size={16} aria-hidden="true" />
        <span>
          <strong>Live Customer Ratings:</strong> Ratings submitted on{' '}
          <code>/orders</code> after delivery appear here immediately and sync
          with <strong>Delivery Management</strong> and{' '}
          <strong>Restaurant Management</strong>.
        </span>
      </div>

      <section className="admin-kpi-grid" aria-label="Review KPIs">
        <StatCard
          title="Average Rating"
          value={
            metrics.averageRating !== null
              ? `${metrics.averageRating} / 5`
              : '—'
          }
          subtitle="Across all review types"
          icon={<Star size={20} />}
          tone="orange"
        />
        <StatCard
          title="Total Reviews"
          value={metrics.totalReviews.toString()}
          subtitle={`R: ${metrics.averageByType.restaurant ?? '—'} · F: ${metrics.averageByType.food ?? '—'} · D: ${metrics.averageByType.delivery ?? '—'}`}
          icon={<MessageSquare size={20} />}
          tone="blue"
        />
        <StatCard
          title="5-Star Reviews"
          value={metrics.fiveStarCount.toString()}
          subtitle="Top rated feedback"
          icon={<CheckCircle2 size={20} />}
          tone="green"
        />
        <StatCard
          title="Negative Reviews"
          value={metrics.negativeCount.toString()}
          subtitle="1–2 star ratings"
          icon={<ThumbsDown size={20} />}
          tone="rose"
        />
        <StatCard
          title="Open Complaints"
          value={metrics.complaintCount.toString()}
          subtitle="Pending admin resolution"
          icon={<AlertTriangle size={20} />}
          tone="rose"
        />
        <StatCard
          title="Flagged Items"
          value={metrics.flaggedCount.toString()}
          subtitle="Reported for moderation"
          icon={<Flag size={20} />}
          tone="indigo"
        />
      </section>

      <section className="admin-panel">
        <div className="review-tabs" role="tablist" aria-label="Review category">
          {(
            [
              { id: 'all', label: 'All Reviews' },
              {
                id: 'restaurant',
                label: `Restaurants (${metrics.averageByType.restaurant ?? '—'})`,
              },
              {
                id: 'food',
                label: `Food Quality (${metrics.averageByType.food ?? '—'})`,
              },
              {
                id: 'delivery',
                label: `Delivery Partners (${metrics.averageByType.delivery ?? '—'})`,
              },
              {
                id: 'platform',
                label: `Platform (${metrics.averageByType.platform ?? '—'})`,
              },
              {
                id: 'complaints',
                label: `Complaints (${metrics.complaintCount})`,
              },
            ] as { id: ReviewTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`review-tab ${
                activeTab === tab.id ? 'review-tab--active' : ''
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="catalog-toolbar">
          <div className="orders-search">
            <Search size={16} className="orders-search__icon" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search customer, order ID, restaurant, comment..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search reviews"
            />
          </div>

          <div className="catalog-toolbar__right">
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value as RatingFilter)}
              aria-label="Filter by star rating"
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="low">1–2 Stars (Negative)</option>
            </select>
          </div>
        </div>

        {filteredReviews.length === 0 ? (
          <div className="admin-empty-state admin-empty-state--tall">
            <strong>
              {reviews.length === 0
                ? 'No customer reviews yet'
                : 'No reviews match your filters'}
            </strong>
            <span>
              {reviews.length === 0
                ? 'Restaurant, food quality, and delivery ratings will appear here once submitted.'
                : 'Try switching tabs or adjusting your search and rating filter.'}
            </span>
          </div>
        ) : (
          <div className="reviews-list">
            {filteredReviews.map((review) => (
              <article
                key={review.id}
                className={`review-card ${
                  review.status === 'hidden' ? 'review-card--hidden' : ''
                }`}
              >
                <div className="review-card__head">
                  <div>
                    <div className="review-card__meta-row">
                      <strong>{review.customerName}</strong>
                      <span className={`rev-type-badge rev-type-badge--${review.targetType}`}>
                        {review.targetType}
                      </span>
                      <span className="review-card__target">{review.targetName}</span>
                      {review.isComplaint && (
                        <span className="rev-flag-badge rev-flag-badge--complaint">
                          Complaint
                        </span>
                      )}
                      {review.isFlagged && (
                        <span className="rev-flag-badge">Flagged</span>
                      )}
                    </div>
                    <p className="review-card__sub">
                      Order {review.orderId} · {review.createdAt} · Status:{' '}
                      <strong className="capitalize">{review.status}</strong>
                    </p>
                  </div>

                  <div className="review-card__stars" aria-label={`${review.rating} out of 5 stars`}>
                    ★ {review.rating}.0
                  </div>
                </div>

                <p className="review-card__comment">{review.comment}</p>

                <div className="review-card__actions">
                  {review.isComplaint && review.status !== 'resolved' && (
                    <button
                      type="button"
                      className="rev-action-btn rev-action-btn--success"
                      onClick={() => handleResolve(review)}
                    >
                      <CheckCircle2 size={14} /> Mark Resolved
                    </button>
                  )}
                  <button
                    type="button"
                    className="rev-action-btn"
                    onClick={() => handleToggleHide(review)}
                  >
                    {review.status === 'hidden' ? (
                      <>
                        <Eye size={14} /> Publish
                      </>
                    ) : (
                      <>
                        <EyeOff size={14} /> Hide
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="rev-action-btn"
                    onClick={() => handleToggleFlag(review)}
                  >
                    <Flag size={14} /> {review.isFlagged ? 'Unflag' : 'Flag'}
                  </button>
                  <button
                    type="button"
                    className="rev-action-btn rev-action-btn--danger"
                    onClick={() => handleDelete(review)}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
