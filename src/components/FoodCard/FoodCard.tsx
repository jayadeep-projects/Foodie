import { useState } from 'react';
import { Clock, Minus, Plus, Star, UtensilsCrossed } from 'lucide-react';
import type { FoodItem } from '../../types';
import './FoodCard.css';

export type FoodCardLayout = 'grid' | 'row';

export interface FoodCardProps {
  food: FoodItem;
  layout?: FoodCardLayout;
  showRestaurantName?: boolean;
  quantity?: number;
  onAdd: (food: FoodItem) => void;
  onUpdateQuantity?: (foodId: string, quantity: number) => void;
}

/**
 * Reusable dish card supporting grid display (homepage), horizontal row layout (menus),
 * and an inline quantity stepper when the item is already in the cart.
 */
export function FoodCard({
  food,
  layout = 'grid',
  showRestaurantName = true,
  quantity = 0,
  onAdd,
  onUpdateQuantity,
}: FoodCardProps) {
  const [imageError, setImageError] = useState<boolean>(false);

  return (
    <article className={`food-card food-card--${layout}`}>
      <div className="food-card__media">
        {imageError ? (
          <div className="food-card__fallback" aria-hidden="true">
            <UtensilsCrossed size={28} />
          </div>
        ) : (
          <img
            src={food.image}
            alt={food.name}
            loading="lazy"
            onError={() => setImageError(true)}
          />
        )}
        {food.isBestseller && (
          <span className="food-card__badge">Bestseller</span>
        )}
      </div>

      <div className="food-card__body">
        <div className="food-card__top">
          <span
            className={`diet-dot ${
              food.dietary === 'non-veg' ? 'diet-dot--non-veg' : ''
            }`}
            title={food.dietary === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}
            aria-label={food.dietary === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}
          />
          {showRestaurantName && (
            <span className="food-card__restaurant">{food.restaurantName}</span>
          )}
          <span className="food-card__rating">
            <Star size={12} fill="currentColor" aria-hidden="true" />
            {food.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="food-card__name">{food.name}</h3>
        <p className="food-card__desc">{food.description}</p>

        <div className="food-card__footer">
          <div className="food-card__meta">
            <div className="food-card__price-group">
              <span className="food-card__price">₹{food.price}</span>
              {food.originalPrice && (
                <span className="food-card__original">₹{food.originalPrice}</span>
              )}
            </div>
            <span className="food-card__prep">
              <Clock size={12} aria-hidden="true" />
              {food.preparationTime}
            </span>
          </div>

          {quantity > 0 && onUpdateQuantity ? (
            <div
              className="food-card__stepper"
              role="group"
              aria-label={`Quantity controls for ${food.name}`}
            >
              <button
                type="button"
                className="food-card__stepper-btn"
                onClick={() => onUpdateQuantity(food.id, quantity - 1)}
                aria-label={`Decrease quantity of ${food.name}`}
              >
                <Minus size={14} strokeWidth={2.6} />
              </button>
              <span className="food-card__stepper-qty" aria-live="polite">
                {quantity}
              </span>
              <button
                type="button"
                className="food-card__stepper-btn"
                onClick={() => onUpdateQuantity(food.id, quantity + 1)}
                aria-label={`Increase quantity of ${food.name}`}
              >
                <Plus size={14} strokeWidth={2.6} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="food-card__add-btn"
              onClick={() => onAdd(food)}
              aria-label={`Add ${food.name} to cart`}
            >
              <Plus size={16} strokeWidth={2.5} aria-hidden="true" />
              Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
