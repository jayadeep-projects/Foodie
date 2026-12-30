import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Star, Store } from 'lucide-react';
import type { Restaurant } from '../../types';
import './RestaurantCard.css';

export interface RestaurantCardProps {
  restaurant: Restaurant;
}

/**
 * Reusable restaurant summary card linking to the restaurant details route.
 */
export function RestaurantCard({ restaurant }: RestaurantCardProps) {
  const [imageError, setImageError] = useState<boolean>(false);

  return (
    <Link
      to={`/restaurant/${restaurant.id}`}
      className="restaurant-card"
      aria-label={`View menu for ${restaurant.name}`}
    >
      <div className="restaurant-card__media">
        {imageError ? (
          <div className="restaurant-card__fallback" aria-hidden="true">
            <Store size={36} />
          </div>
        ) : (
          <img
            src={restaurant.image}
            alt={restaurant.name}
            loading="lazy"
            onError={() => setImageError(true)}
          />
        )}

        {restaurant.isPromoted && (
          <span className="restaurant-card__promoted">Featured</span>
        )}

        {restaurant.offerText && (
          <span className="restaurant-card__offer">{restaurant.offerText}</span>
        )}

        <span className="restaurant-card__time">
          <Clock size={13} aria-hidden="true" />
          {restaurant.deliveryTime}
        </span>
      </div>

      <div className="restaurant-card__body">
        <div className="restaurant-card__row">
          <h3 className="restaurant-card__name">{restaurant.name}</h3>
          <span className="rating-pill" aria-label={`Rated ${restaurant.rating} out of 5`}>
            <Star size={12} fill="currentColor" aria-hidden="true" />
            {restaurant.rating.toFixed(1)}
          </span>
        </div>

        <p className="restaurant-card__cuisines">
          {restaurant.cuisines.join(' · ')}
        </p>

        <div className="restaurant-card__meta">
          <span>₹{restaurant.priceForTwo} for two</span>
          <span className="restaurant-card__dot" aria-hidden="true" />
          <span>
            {restaurant.deliveryFee === 0
              ? 'Free delivery'
              : `₹${restaurant.deliveryFee} delivery`}
          </span>
          <span className="restaurant-card__dot" aria-hidden="true" />
          <span>{restaurant.distanceKm.toFixed(1)} km</span>
        </div>
      </div>
    </Link>
  );
}
