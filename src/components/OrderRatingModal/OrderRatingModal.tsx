import { useState } from 'react';
import type { FormEvent } from 'react';
import { Bike, Smartphone, Star, Store, X } from 'lucide-react';
import type { Order } from '../../types';
import './OrderRatingModal.css';

export type RatingModalMode = 'entry' | 'full';

export interface OrderRatingSubmission {
  partnerRating: number;
  partnerComment: string;
  platformRating: number;
  platformComment: string;
  restaurantRating?: number;
  restaurantComment?: string;
}

interface OrderRatingModalProps {
  order: Order;
  /** 'entry' (auto-popup on /orders) shows Partner + Platform only. 'full' (Rate button/tab) shows Partner + Restaurant + Platform. */
  mode: RatingModalMode;
  onSubmit: (submission: OrderRatingSubmission) => void;
  onClose: () => void;
}

const STAR_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

interface StarRowProps {
  label: string;
  value: number;
  onChange: (stars: number) => void;
}

function StarRow({ label, value, onChange }: StarRowProps) {
  const [hovered, setHovered] = useState<number>(0);
  const active = hovered || value;

  return (
    <div className="rating-stars-wrap">
      <div className="rating-stars" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star === 1 ? '' : 's'}`}
            className={`rating-star-btn ${
              star <= active ? 'rating-star-btn--filled' : ''
            }`}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => onChange(star)}
          >
            <Star
              size={26}
              fill={star <= active ? '#f59e0b' : 'none'}
              stroke={star <= active ? '#d97706' : '#9ca3af'}
            />
          </button>
        ))}
      </div>
      {active > 0 && (
        <span className="rating-star-caption">{STAR_LABELS[active]}</span>
      )}
    </div>
  );
}

export function OrderRatingModal({
  order,
  mode,
  onSubmit,
  onClose,
}: OrderRatingModalProps) {
  const showRestaurant = mode === 'full';

  const [partnerRating, setPartnerRating] = useState<number>(
    order.partnerRating ?? 0
  );
  const [partnerComment, setPartnerComment] = useState<string>(
    order.partnerReviewComment ?? ''
  );
  const [platformRating, setPlatformRating] = useState<number>(
    order.platformRating ?? 0
  );
  const [platformComment, setPlatformComment] = useState<string>(
    order.platformReviewComment ?? ''
  );
  const [restaurantRating, setRestaurantRating] = useState<number>(
    order.restaurantRating ?? 0
  );
  const [restaurantComment, setRestaurantComment] = useState<string>(
    order.restaurantReviewComment ?? ''
  );
  const [error, setError] = useState<string>('');

  const restaurantName = order.items[0]?.food.restaurantName ?? 'Restaurant';
  const partnerName = order.deliveryPartnerName ?? 'Delivery Partner';

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (partnerRating === 0 || platformRating === 0) {
      setError('Please rate both the delivery partner and the Foodie platform.');
      return;
    }
    if (showRestaurant && restaurantRating === 0) {
      setError(
        'Please rate the delivery partner, restaurant, and Foodie platform.'
      );
      return;
    }

    onSubmit({
      partnerRating,
      partnerComment: partnerComment.trim(),
      platformRating,
      platformComment: platformComment.trim(),
      ...(showRestaurant
        ? {
            restaurantRating,
            restaurantComment: restaurantComment.trim(),
          }
        : {}),
    });
  };

  return (
    <div
      className="rating-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rate-order-title"
    >
      <div className="rating-modal" onClick={(e) => e.stopPropagation()}>
        <div className="rating-modal__head">
          <div>
            <span className="rating-modal__badge">
              {showRestaurant ? 'Full Order Rating' : 'Quick Feedback'}
            </span>
            <h2 id="rate-order-title">
              {showRestaurant
                ? `Rate Partner, Restaurant & Platform · ${order.id}`
                : `Rate Partner & Platform · ${order.id}`}
            </h2>
            <p>
              {showRestaurant
                ? 'Share ratings for your delivery partner, the restaurant, and Foodie.'
                : 'Tell us how your delivery partner and the Foodie platform did.'}
            </p>
          </div>
          <button
            type="button"
            className="rating-modal__close"
            onClick={onClose}
            aria-label="Rate later"
          >
            <X size={18} />
          </button>
        </div>

        <form className="rating-modal__body" onSubmit={handleFormSubmit}>
          {/* 1. Delivery Partner Rating (shown in both 'entry' and 'full') */}
          <div className="rating-section">
            <div className="rating-section__head">
              <span className="rating-section__icon rating-section__icon--blue">
                <Bike size={18} />
              </span>
              <div>
                <strong>{partnerName}</strong>
                <span>
                  Delivery Partner · {order.deliveryPartnerVehicle ?? 'Courier'}
                </span>
              </div>
            </div>

            <StarRow
              label={`Rate delivery partner ${partnerName}`}
              value={partnerRating}
              onChange={(stars) => {
                setPartnerRating(stars);
                setError('');
              }}
            />

            <textarea
              rows={2}
              placeholder="How was the delivery speed & behaviour? (optional)"
              value={partnerComment}
              onChange={(e) => setPartnerComment(e.target.value)}
            />
          </div>

          {/* 2. Restaurant Rating (shown ONLY in 'full' mode when clicking Rate tab/button) */}
          {showRestaurant && (
            <div className="rating-section">
              <div className="rating-section__head">
                <span className="rating-section__icon rating-section__icon--orange">
                  <Store size={18} />
                </span>
                <div>
                  <strong>{restaurantName}</strong>
                  <span>Restaurant &amp; Food Freshness</span>
                </div>
              </div>

              <StarRow
                label={`Rate restaurant ${restaurantName}`}
                value={restaurantRating}
                onChange={(stars) => {
                  setRestaurantRating(stars);
                  setError('');
                }}
              />

              <textarea
                rows={2}
                placeholder="How was the food taste, freshness & packaging? (optional)"
                value={restaurantComment}
                onChange={(e) => setRestaurantComment(e.target.value)}
              />
            </div>
          )}

          {/* 3. Platform Rating (shown in both 'entry' and 'full') */}
          <div className="rating-section">
            <div className="rating-section__head">
              <span className="rating-section__icon rating-section__icon--indigo">
                <Smartphone size={18} />
              </span>
              <div>
                <strong>Foodie Platform</strong>
                <span>App experience, ordering &amp; live tracking</span>
              </div>
            </div>

            <StarRow
              label="Rate the Foodie platform"
              value={platformRating}
              onChange={(stars) => {
                setPlatformRating(stars);
                setError('');
              }}
            />

            <textarea
              rows={2}
              placeholder="How was your overall Foodie ordering experience? (optional)"
              value={platformComment}
              onChange={(e) => setPlatformComment(e.target.value)}
            />
          </div>

          {error && (
            <p className="rating-modal__error" role="alert">
              {error}
            </p>
          )}

          <div className="rating-modal__foot">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Rate Later
            </button>
            <button type="submit" className="btn btn-primary">
              Submit Ratings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
