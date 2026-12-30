import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  Flame,
  MapPin,
  RotateCcw,
  Star,
  Store,
  Tag,
  Truck,
} from 'lucide-react';
import { FoodCard } from '../../components/FoodCard/FoodCard';
import { SearchBar } from '../../components/SearchBar/SearchBar';
import { useCart } from '../../context/CartContext';
import { getFoodsByRestaurant } from '../../data/foods';
import { RESTAURANTS } from '../../data/restaurants';
import type { DietaryType, FoodItem } from '../../types';
import './RestaurantDetails.css';

interface RestaurantDetailsProps {
  onAddFood: (food: FoodItem) => void;
}

type DietaryFilter = 'all' | DietaryType;

export function RestaurantDetails({ onAddFood }: RestaurantDetailsProps) {
  const { id } = useParams<{ id: string }>();
  const { updateQuantity, getItemQuantity } = useCart();
  const [imageError, setImageError] = useState<boolean>(false);
  const [menuQuery, setMenuQuery] = useState<string>('');
  const [dietaryFilter, setDietaryFilter] = useState<DietaryFilter>('all');
  const [bestsellerOnly, setBestsellerOnly] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const restaurant = useMemo(
    () => RESTAURANTS.find((item) => item.id === id),
    [id]
  );

  const menuItems = useMemo(
    () => (restaurant ? getFoodsByRestaurant(restaurant.id) : []),
    [restaurant]
  );

  const menuCategories = useMemo<string[]>(() => {
    const categories = Array.from(new Set(menuItems.map((item) => item.category)));
    return ['All', ...categories];
  }, [menuItems]);

  const filteredMenu = useMemo<FoodItem[]>(() => {
    const normalized = menuQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesSearch =
        !normalized ||
        item.name.toLowerCase().includes(normalized) ||
        item.description.toLowerCase().includes(normalized) ||
        item.category.toLowerCase().includes(normalized);
      const matchesDiet =
        dietaryFilter === 'all' || item.dietary === dietaryFilter;
      const matchesBestseller = !bestsellerOnly || Boolean(item.isBestseller);
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;

      return matchesSearch && matchesDiet && matchesBestseller && matchesCategory;
    });
  }, [menuItems, menuQuery, dietaryFilter, bestsellerOnly, selectedCategory]);

  const handleResetMenuFilters = () => {
    setMenuQuery('');
    setDietaryFilter('all');
    setBestsellerOnly(false);
    setSelectedCategory('All');
  };

  if (!restaurant) {
    return (
      <main className="stage-placeholder">
        <div className="stage-placeholder__card">
          <span className="stage-placeholder__badge">
            <Store size={14} /> Restaurant Not Found
          </span>
          <h1 className="stage-placeholder__title">We couldn&apos;t find this kitchen</h1>
          <p className="stage-placeholder__desc">
            The restaurant you&apos;re looking for may have moved or the link may be
            incorrect.
          </p>
          <Link to="/restaurants" className="btn btn-primary">
            <ArrowLeft size={16} /> Browse Restaurants
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="details-page">
      {/* Restaurant Banner Header */}
      <section className="details-hero">
        <div className="container">
          <nav className="details-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/restaurants">Restaurants</Link>
            <span>/</span>
            <span className="details-breadcrumb__current">{restaurant.name}</span>
          </nav>

          <div className="details-card">
            <div className="details-card__media">
              {imageError ? (
                <div className="details-card__fallback" aria-hidden="true">
                  <Store size={42} />
                </div>
              ) : (
                <img
                  src={restaurant.image}
                  alt={restaurant.name}
                  onError={() => setImageError(true)}
                />
              )}
              {restaurant.isOpen && (
                <span className="details-card__status">Open Now</span>
              )}
            </div>

            <div className="details-card__info">
              <div className="details-card__title-row">
                <div>
                  <h1 className="details-card__name">{restaurant.name}</h1>
                  <p className="details-card__cuisines">
                    {restaurant.cuisines.join(' · ')}
                  </p>
                </div>

                <div className="details-rating-box">
                  <span className="details-rating-box__score">
                    <Star size={15} fill="currentColor" aria-hidden="true" />
                    {restaurant.rating.toFixed(1)}
                  </span>
                  <span className="details-rating-box__count">
                    {restaurant.reviewCount.toLocaleString()} ratings
                  </span>
                </div>
              </div>

              <p className="details-card__address">
                <MapPin size={15} aria-hidden="true" />
                {restaurant.address} · {restaurant.distanceKm.toFixed(1)} km away
              </p>

              <div className="details-metrics">
                <div className="details-metric">
                  <Clock size={16} aria-hidden="true" />
                  <div>
                    <strong>{restaurant.deliveryTime}</strong>
                    <span>Delivery time</span>
                  </div>
                </div>
                <div className="details-metric">
                  <Truck size={16} aria-hidden="true" />
                  <div>
                    <strong>
                      {restaurant.deliveryFee === 0
                        ? 'Free'
                        : `₹${restaurant.deliveryFee}`}
                    </strong>
                    <span>Delivery fee</span>
                  </div>
                </div>
                <div className="details-metric">
                  <span className="details-metric__rupee">₹</span>
                  <div>
                    <strong>₹{restaurant.priceForTwo}</strong>
                    <span>Cost for two</span>
                  </div>
                </div>
              </div>

              {restaurant.offerText && (
                <div className="details-offer">
                  <Tag size={15} aria-hidden="true" />
                  <span>{restaurant.offerText}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Menu Section */}
      <section className="details-menu">
        <div className="container">
          <div className="menu-header">
            <div>
              <h2 className="menu-header__title">Menu</h2>
              <p className="menu-header__subtitle">
                Showing {filteredMenu.length} of {menuItems.length} freshly prepared
                items
              </p>
            </div>

            <div className="menu-header__search">
              <SearchBar
                value={menuQuery}
                onChange={setMenuQuery}
                onSubmit={setMenuQuery}
                placeholder={`Search ${restaurant.name} menu...`}
                ariaLabel={`Search ${restaurant.name} menu`}
                variant="compact"
              />
            </div>
          </div>

          {/* Menu Filter Controls */}
          <div className="menu-filters">
            <div className="menu-filters__group" role="group" aria-label="Dietary filter">
              <button
                type="button"
                className={`menu-chip ${
                  dietaryFilter === 'all' ? 'menu-chip--active' : ''
                }`}
                onClick={() => setDietaryFilter('all')}
                aria-pressed={dietaryFilter === 'all'}
              >
                All Items
              </button>
              <button
                type="button"
                className={`menu-chip ${
                  dietaryFilter === 'veg' ? 'menu-chip--veg-active' : ''
                }`}
                onClick={() =>
                  setDietaryFilter((prev) => (prev === 'veg' ? 'all' : 'veg'))
                }
                aria-pressed={dietaryFilter === 'veg'}
              >
                <span className="diet-dot" aria-hidden="true" />
                Veg Only
              </button>
              <button
                type="button"
                className={`menu-chip ${
                  dietaryFilter === 'non-veg' ? 'menu-chip--nonveg-active' : ''
                }`}
                onClick={() =>
                  setDietaryFilter((prev) =>
                    prev === 'non-veg' ? 'all' : 'non-veg'
                  )
                }
                aria-pressed={dietaryFilter === 'non-veg'}
              >
                <span className="diet-dot diet-dot--non-veg" aria-hidden="true" />
                Non-Veg
              </button>
              <button
                type="button"
                className={`menu-chip ${
                  bestsellerOnly ? 'menu-chip--active' : ''
                }`}
                onClick={() => setBestsellerOnly((prev) => !prev)}
                aria-pressed={bestsellerOnly}
              >
                <Flame size={14} aria-hidden="true" />
                Bestsellers
              </button>
            </div>

            {menuCategories.length > 2 && (
              <div className="menu-categories" role="tablist" aria-label="Menu categories">
                {menuCategories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === category}
                    className={`menu-cat-pill ${
                      selectedCategory === category ? 'menu-cat-pill--active' : ''
                    }`}
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Menu Items */}
          {filteredMenu.length > 0 ? (
            <div className="menu-grid">
              {filteredMenu.map((food) => (
                <FoodCard
                  key={food.id}
                  food={food}
                  layout="row"
                  showRestaurantName={false}
                  quantity={getItemQuantity(food.id)}
                  onAdd={onAddFood}
                  onUpdateQuantity={updateQuantity}
                />
              ))}
            </div>
          ) : (
            <div className="menu-empty">
              <h3>No dishes match your filters</h3>
              <p>Try clearing your dietary filter or search term to view the full menu.</p>
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleResetMenuFilters}
              >
                <RotateCcw size={15} /> Reset menu filters
              </button>
            </div>
          )}

          <div className="details-back-bar">
            <Link to="/restaurants" className="btn btn-outline">
              <ArrowLeft size={16} /> Explore more restaurants
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
