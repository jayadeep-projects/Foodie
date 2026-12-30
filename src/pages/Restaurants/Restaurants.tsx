import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  RotateCcw,
  SearchX,
  SlidersHorizontal,
  Star,
  Truck,
} from 'lucide-react';
import { RestaurantCard } from '../../components/RestaurantCard/RestaurantCard';
import { SearchBar } from '../../components/SearchBar/SearchBar';
import { FOODS } from '../../data/foods';
import { ALL_CUISINES, RESTAURANTS } from '../../data/restaurants';
import type { Restaurant, RestaurantSortOption } from '../../types';
import './Restaurants.css';

interface RatingOption {
  label: string;
  value: number;
}

const RATING_OPTIONS: RatingOption[] = [
  { label: 'All ratings', value: 0 },
  { label: '4.0+', value: 4.0 },
  { label: '4.5+', value: 4.5 },
  { label: '4.8+', value: 4.8 },
];

const SORT_OPTIONS: { label: string; value: RestaurantSortOption }[] = [
  { label: 'Recommended', value: 'recommended' },
  { label: 'Rating: High to Low', value: 'rating' },
  { label: 'Delivery Time: Fastest', value: 'deliveryTime' },
  { label: 'Cost: Low to High', value: 'priceLow' },
];

function RestaurantSkeletonCard() {
  return (
    <div className="skeleton-card" aria-hidden="true">
      <div className="skeleton-card__media shimmer" />
      <div className="skeleton-card__body">
        <div className="skeleton-line skeleton-line--title shimmer" />
        <div className="skeleton-line skeleton-line--sub shimmer" />
        <div className="skeleton-line skeleton-line--meta shimmer" />
      </div>
    </div>
  );
}

export function Restaurants() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const initialCuisine = searchParams.get('cuisine') ?? 'All';

  const [searchInput, setSearchInput] = useState<string>(initialQuery);
  const [selectedCuisine, setSelectedCuisine] = useState<string>(initialCuisine);
  const [minRating, setMinRating] = useState<number>(0);
  const [freeDeliveryOnly, setFreeDeliveryOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<RestaurantSortOption>('recommended');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Sync local input when URL query param changes (e.g., searching from Navbar)
  useEffect(() => {
    setSearchInput(searchParams.get('q') ?? '');
    const paramCuisine = searchParams.get('cuisine');
    if (paramCuisine) {
      setSelectedCuisine(paramCuisine);
    }
  }, [searchParams]);

  // Brief skeleton shimmer on initial mount to demonstrate loading state cleanly
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsLoading(false);
    }, 300);
    return () => window.clearTimeout(timer);
  }, []);

  const updateUrlQuery = (query: string, cuisine: string) => {
    const nextParams = new URLSearchParams();
    if (query.trim()) {
      nextParams.set('q', query.trim());
    }
    if (cuisine !== 'All') {
      nextParams.set('cuisine', cuisine);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    updateUrlQuery(value, selectedCuisine);
  };

  const handleSearchSubmit = (query: string) => {
    setSearchInput(query);
    updateUrlQuery(query, selectedCuisine);
  };

  const handleCuisineChange = (cuisine: string) => {
    setSelectedCuisine(cuisine);
    updateUrlQuery(searchInput, cuisine);
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setSelectedCuisine('All');
    setMinRating(0);
    setFreeDeliveryOnly(false);
    setSortBy('recommended');
    setSearchParams({}, { replace: true });
  };

  const matchingRestaurantIdsByDish = useMemo<Set<string>>(() => {
    const normalized = searchInput.trim().toLowerCase();
    if (!normalized) return new Set<string>();
    return new Set<string>(
      FOODS.filter(
        (food) =>
          food.name.toLowerCase().includes(normalized) ||
          food.category.toLowerCase().includes(normalized)
      ).map((food) => food.restaurantId)
    );
  }, [searchInput]);

  const filteredRestaurants = useMemo<Restaurant[]>(() => {
    const normalizedQuery = searchInput.trim().toLowerCase();

    const filtered = RESTAURANTS.filter((restaurant) => {
      const matchesSearch =
        !normalizedQuery ||
        restaurant.name.toLowerCase().includes(normalizedQuery) ||
        restaurant.cuisines.some((c) => c.toLowerCase().includes(normalizedQuery)) ||
        restaurant.address.toLowerCase().includes(normalizedQuery) ||
        matchingRestaurantIdsByDish.has(restaurant.id);

      const matchesCuisine =
        selectedCuisine === 'All' ||
        restaurant.cuisines.some(
          (c) => c.toLowerCase() === selectedCuisine.toLowerCase()
        );

      const matchesRating = restaurant.rating >= minRating;
      const matchesDelivery = !freeDeliveryOnly || restaurant.deliveryFee === 0;

      return matchesSearch && matchesCuisine && matchesRating && matchesDelivery;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case 'deliveryTime':
        sorted.sort((a, b) => a.deliveryTimeMinutes - b.deliveryTimeMinutes);
        break;
      case 'priceLow':
        sorted.sort((a, b) => a.priceForTwo - b.priceForTwo);
        break;
      case 'recommended':
      default:
        sorted.sort((a, b) => {
          const scoreA = (a.isPromoted ? 2 : 0) + (a.isFeatured ? 1 : 0);
          const scoreB = (b.isPromoted ? 2 : 0) + (b.isFeatured ? 1 : 0);
          return scoreB - scoreA || b.rating - a.rating;
        });
        break;
    }

    return sorted;
  }, [
    searchInput,
    selectedCuisine,
    minRating,
    freeDeliveryOnly,
    sortBy,
    matchingRestaurantIdsByDish,
  ]);

  const hasActiveFilters =
    searchInput.trim().length > 0 ||
    selectedCuisine !== 'All' ||
    minRating > 0 ||
    freeDeliveryOnly ||
    sortBy !== 'recommended';

  return (
    <main className="restaurants-page">
      {/* Page Header */}
      <section className="restaurants-hero">
        <div className="container">
          <div className="restaurants-hero__top">
            <div>
              <span className="restaurants-hero__eyebrow">
                {RESTAURANTS.length} open kitchens near you
              </span>
              <h1 className="restaurants-hero__title">
                Discover restaurants & cuisines
              </h1>
              <p className="restaurants-hero__subtitle">
                Search by restaurant name, cuisine, or favorite dish — then filter
                by rating, delivery fee, and speed.
              </p>
            </div>

            <div className="restaurants-hero__search">
              <SearchBar
                value={searchInput}
                onChange={handleSearchChange}
                onSubmit={handleSearchSubmit}
                placeholder="Search biryani, sushi, Spice Route..."
                ariaLabel="Filter restaurants and dishes"
                variant="compact"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Sort Bar */}
      <section className="restaurants-controls">
        <div className="container">
          <div className="controls-bar">
            <div className="controls-bar__group">
              <span className="controls-bar__label">
                <SlidersHorizontal size={15} />
                Filters
              </span>

              <div className="rating-chips" role="group" aria-label="Minimum rating">
                {RATING_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`filter-chip ${
                      minRating === option.value ? 'filter-chip--active' : ''
                    }`}
                    onClick={() => setMinRating(option.value)}
                    aria-pressed={minRating === option.value}
                  >
                    {option.value > 0 && <Star size={13} fill="currentColor" />}
                    {option.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className={`filter-chip ${
                  freeDeliveryOnly ? 'filter-chip--active' : ''
                }`}
                onClick={() => setFreeDeliveryOnly((prev) => !prev)}
                aria-pressed={freeDeliveryOnly}
              >
                <Truck size={14} />
                Free delivery
              </button>
            </div>

            <div className="controls-bar__right">
              <label className="sort-select">
                <ArrowUpDown size={15} className="sort-select__icon" />
                <span className="sort-select__label">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(event) =>
                    setSortBy(event.target.value as RestaurantSortOption)
                  }
                  aria-label="Sort restaurants"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              {hasActiveFilters && (
                <button
                  type="button"
                  className="btn-reset"
                  onClick={handleResetFilters}
                >
                  <RotateCcw size={14} />
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Cuisine Strip */}
          <div className="cuisine-strip" role="tablist" aria-label="Filter by cuisine">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCuisine === 'All'}
              className={`cuisine-chip ${
                selectedCuisine === 'All' ? 'cuisine-chip--active' : ''
              }`}
              onClick={() => handleCuisineChange('All')}
            >
              All Cuisines
            </button>
            {ALL_CUISINES.map((cuisine) => {
              const isSelected =
                selectedCuisine.toLowerCase() === cuisine.toLowerCase();
              return (
                <button
                  key={cuisine}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`cuisine-chip ${
                    isSelected ? 'cuisine-chip--active' : ''
                  }`}
                  onClick={() => handleCuisineChange(isSelected ? 'All' : cuisine)}
                >
                  {cuisine}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Results Grid */}
      <section className="section restaurants-results">
        <div className="container">
          <div className="results-meta">
            <p className="results-meta__count">
              {isLoading ? (
                'Loading restaurants...'
              ) : (
                <>
                  Showing <strong>{filteredRestaurants.length}</strong>{' '}
                  {filteredRestaurants.length === 1 ? 'restaurant' : 'restaurants'}
                  {searchInput.trim() && (
                    <>
                      {' '}
                      for <span className="results-meta__query">“{searchInput.trim()}”</span>
                    </>
                  )}
                  {selectedCuisine !== 'All' && (
                    <>
                      {' '}
                      in <strong>{selectedCuisine}</strong>
                    </>
                  )}
                </>
              )}
            </p>
          </div>

          {isLoading ? (
            <div className="restaurants-grid">
              {Array.from({ length: 6 }).map((_, index) => (
                <RestaurantSkeletonCard key={index} />
              ))}
            </div>
          ) : filteredRestaurants.length > 0 ? (
            <div className="restaurants-grid">
              {filteredRestaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-state__icon">
                <SearchX size={34} />
              </span>
              <h2>No matching restaurants found</h2>
              <p>
                We couldn&apos;t find any kitchens matching your current search or
                filters. Try clearing a filter or searching for another dish.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleResetFilters}
              >
                <RotateCcw size={16} />
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
