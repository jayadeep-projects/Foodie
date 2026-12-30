import { useState } from 'react';
import { Utensils } from 'lucide-react';
import type { FoodCategory } from '../../types';
import './CategoryCard.css';

export interface CategoryCardProps {
  category: FoodCategory;
  isActive?: boolean;
  onSelect: (category: FoodCategory) => void;
}

/**
 * Reusable food category tile used on the homepage and future filter strips.
 */
export function CategoryCard({
  category,
  isActive = false,
  onSelect,
}: CategoryCardProps) {
  const [imageError, setImageError] = useState<boolean>(false);

  return (
    <button
      type="button"
      className={`category-card ${isActive ? 'category-card--active' : ''}`}
      onClick={() => onSelect(category)}
      aria-pressed={isActive}
    >
      <div className="category-card__img-wrap">
        {imageError ? (
          <div className="category-card__fallback" aria-hidden="true">
            <Utensils size={24} />
          </div>
        ) : (
          <img
            src={category.image}
            alt={category.name}
            loading="lazy"
            onError={() => setImageError(true)}
          />
        )}
      </div>
      <span className="category-card__name">{category.name}</span>
      <span className="category-card__count">{category.itemCount} items</span>
    </button>
  );
}
