import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpDown,
  Flame,
  RotateCcw,
  Sparkles,
  Tag,
} from 'lucide-react';
import { CategoryCard } from '../../components/CategoryCard/CategoryCard';
import { FoodCard } from '../../components/FoodCard/FoodCard';
import { HeroTrackingCard } from '../../components/HeroTrackingCard/HeroTrackingCard';
import { RestaurantCard } from '../../components/RestaurantCard/RestaurantCard';
import { SearchBar } from '../../components/SearchBar/SearchBar';
import { useCart } from '../../context/CartContext';
import { FOODS, FOOD_CATEGORIES, POPULAR_DISHES } from '../../data/foods';
import { FEATURED_RESTAURANTS } from '../../data/restaurants';
import type { DietaryType, FoodCategory, FoodItem } from '../../types';
import './Home.css';

interface HomeProps {
  onNotify: (message: string) => void;
  onSearch: (query: string) => void;
}

interface StyleFilter {
  label: string;
  keywords: readonly string[];
}

type DishSortOption = 'popular' | 'rating' | 'priceLow' | 'priceHigh';
type DietaryFilter = 'all' | DietaryType;

const CATEGORY_STYLES: Record<string, readonly StyleFilter[]> = {
  Biryani: [
    { label: 'Hyderabadi', keywords: ['hyderabadi', 'nizami', 'nizam', 'zafrani'] },
    { label: 'Donne', keywords: ['donne'] },
    { label: 'Pot / Handi', keywords: ['handi', 'pot', 'bamboo'] },
    { label: 'Andhra / Spicy', keywords: ['guntur', 'gongura', 'bejawada', 'ulava', 'pepper'] },
    { label: 'Coastal / Fish', keywords: ['fish', 'prawn', 'bhatkali', 'thalassery'] },
    { label: 'Regional Classic', keywords: ['lucknowi', 'kolkata', 'ambur', 'dindigul', 'sindhi', 'bombay', 'memoni'] },
    { label: 'Mini & Family', keywords: ['mini', 'family'] },
  ],
  Pizza: [
    { label: 'Woodfire / Artisan', keywords: ['neapolitan', 'burrata', 'truffle', 'diavola', 'capricciosa', 'bianca', 'sicilian', 'calabrian'] },
    { label: 'Cheese Burst', keywords: ['cheese', 'quattro', 'triple', 'double'] },
    { label: 'Thin Crust', keywords: ['thin crust'] },
    { label: 'Desi Fusion', keywords: ['tandoori', 'tikka', 'butter chicken', 'keema', 'peppy paneer'] },
    { label: 'Spicy & BBQ', keywords: ['bbq', 'peri-peri', 'buffalo', 'mexican', 'jalapeño', 'spicy'] },
  ],
  Burgers: [
    { label: 'Smash Burgers', keywords: ['smash', 'double', 'monster', 'lamb'] },
    { label: 'Crispy Chicken', keywords: ['chicken', 'nashville', 'gochujang', 'cajun', 'buffalo'] },
    { label: 'Paneer & Veg', keywords: ['paneer', 'aloo', 'veg', 'bean', 'falafel', 'caprese', 'mushroom'] },
    { label: 'Gourmet', keywords: ['truffle', 'swiss', 'charcoal', 'teriyaki', 'avocado'] },
    { label: 'Sliders', keywords: ['slider'] },
  ],
  Sushi: [
    { label: 'Maki Rolls', keywords: ['roll', 'maki', 'uramaki'] },
    { label: 'Nigiri', keywords: ['nigiri'] },
    { label: 'Sashimi', keywords: ['sashimi'] },
    { label: 'Platters & Boats', keywords: ['platter', 'boat', 'box'] },
    { label: 'Hand Rolls', keywords: ['hand roll', 'temaki'] },
  ],
  'South Indian': [
    { label: 'Dosa', keywords: ['dosa'] },
    { label: 'Idli & Vada', keywords: ['idli', 'vada', 'chow'] },
    { label: 'Uttapam & Bath', keywords: ['uttapam', 'bath', 'pongal', 'rice', 'puliyogare'] },
    { label: 'Coastal & Meals', keywords: ['fish', 'chettinad', 'parotta', 'stew', 'meals'] },
  ],
  Healthy: [
    { label: 'Power Bowls', keywords: ['bowl', 'quinoa', 'buddha', 'keto'] },
    { label: 'Salads', keywords: ['salad'] },
    { label: 'Soups & Oats', keywords: ['soup', 'oats', 'parfait', 'fruit'] },
    { label: 'Wraps & Toast', keywords: ['wrap', 'toast'] },
  ],
  Mexican: [
    { label: 'Tacos', keywords: ['taco', 'taquito', 'elote'] },
    { label: 'Burritos', keywords: ['burrito', 'chimichanga'] },
    { label: 'Quesadilla & Enchilada', keywords: ['quesadilla', 'enchilada'] },
    { label: 'Nachos & Chips', keywords: ['nacho', 'chip', 'fries', 'guac'] },
  ],
  Chinese: [
    { label: 'Momos', keywords: ['momo'] },
    { label: 'Noodles', keywords: ['noodle'] },
    { label: 'Fried Rice', keywords: ['fried rice', 'combo rice'] },
    { label: 'Starters & Dry', keywords: ['dry', 'potato', 'spring roll', 'corn', 'salt'] },
    { label: 'Soups & Bowls', keywords: ['soup', 'kung pao', 'gravy', 'box', 'feast'] },
  ],
  'Street Food': [
    { label: 'Chaat', keywords: ['chaat', 'puri', 'kachori', 'bhel', 'ragda', 'samosa'] },
    { label: 'Pav & Vada', keywords: ['pav', 'dabeli', 'bhaji'] },
    { label: 'Rolls & Frankie', keywords: ['roll', 'frankie', 'sandwich', 'pakoda'] },
    { label: 'Maggi & Pulao', keywords: ['maggi', 'pulao'] },
    { label: 'Paratha & Bites', keywords: ['paratha', 'chole', 'bajji', 'punugulu', 'vada', 'maska'] },
  ],
  'Asian Bowls': [
    { label: 'Ramen & Pho', keywords: ['ramen', 'pho', 'soup', 'tom yum'] },
    { label: 'Thai Curry', keywords: ['curry'] },
    { label: 'Pad Thai & Noodles', keywords: ['pad', 'noodle'] },
    { label: 'Rice Bowls', keywords: ['bibimbap', 'nasi', 'rice'] },
  ],
  Desserts: [
    { label: 'Cakes & Pastry', keywords: ['cake', 'pastry', 'tiramisu', 'pie'] },
    { label: 'Donuts', keywords: ['donut'] },
    { label: 'Waffles & Croissant', keywords: ['waffle', 'croissant', 'chocolat', 'cinnamon', 'brioche'] },
    { label: 'Brownies & Cookies', keywords: ['brownie', 'cookie', 'macaron'] },
    { label: 'Indian Sweets', keywords: ['gulab', 'rasmalai', 'halwa', 'shahi'] },
    { label: 'Gelato & Ice Cream', keywords: ['gelato', 'ice cream'] },
  ],
  Beverages: [
    { label: 'Lassi & Traditional', keywords: ['lassi', 'falooda', 'shikanji', 'kokum', 'coconut', 'buttermilk'] },
    { label: 'Thick Shakes', keywords: ['shake'] },
    { label: 'Coffee & Matcha', keywords: ['coffee', 'latte', 'americano', 'chocolate', 'matcha'] },
    { label: 'Juices & Smoothies', keywords: ['juice', 'smoothie', 'cooler', 'zing', 'detox'] },
    { label: 'Mocktails & Iced Tea', keywords: ['mojito', 'fizz', 'iced tea'] },
  ],
};

function matchesStyle(food: FoodItem, style: StyleFilter): boolean {
  const haystack = `${food.name} ${food.description}`.toLowerCase();
  return style.keywords.some((kw) => haystack.includes(kw));
}

export function Home({ onNotify, onSearch }: HomeProps) {
  const { addItem, updateQuantity, getItemQuantity } = useCart();
  const [heroQuery, setHeroQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStyle, setSelectedStyle] = useState<string>('All Styles');
  const [dietaryFilter, setDietaryFilter] = useState<DietaryFilter>('all');
  const [bestsellerOnly, setBestsellerOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<DishSortOption>('popular');

  const resetCategorySubFilters = () => {
    setSelectedStyle('All Styles');
    setDietaryFilter('all');
    setBestsellerOnly(false);
    setSortBy('popular');
  };

  const handleCategorySelect = (category: FoodCategory) => {
    const isSame =
      selectedCategory.toLowerCase() === category.name.toLowerCase();
    setSelectedCategory(isSame ? 'all' : category.name);
    resetCategorySubFilters();
    if (!isSame) {
      window.setTimeout(() => {
        document
          .getElementById('dishes-section')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const handleAddToCart = (food: FoodItem) => {
    addItem(food);
    onNotify(`Added "${food.name}" to your cart.`);
  };

  const activeCategoryStyles = useMemo<readonly StyleFilter[]>(() => {
    if (selectedCategory === 'all') return [];
    return CATEGORY_STYLES[selectedCategory] ?? [];
  }, [selectedCategory]);

  const totalCategoryItems = useMemo<number>(() => {
    if (selectedCategory === 'all') return POPULAR_DISHES.length;
    return FOODS.filter(
      (dish) => dish.category.toLowerCase() === selectedCategory.toLowerCase()
    ).length;
  }, [selectedCategory]);

  const dishesToShow = useMemo<FoodItem[]>(() => {
    if (selectedCategory === 'all') {
      return POPULAR_DISHES;
    }

    const activeStyleObj = activeCategoryStyles.find(
      (style) => style.label === selectedStyle
    );

    const filtered = FOODS.filter((dish) => {
      if (dish.category.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }
      if (dietaryFilter !== 'all' && dish.dietary !== dietaryFilter) {
        return false;
      }
      if (bestsellerOnly && !dish.isBestseller) {
        return false;
      }
      if (activeStyleObj && !matchesStyle(dish, activeStyleObj)) {
        return false;
      }
      return true;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case 'priceLow':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'priceHigh':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'popular':
      default:
        sorted.sort(
          (a, b) =>
            Number(Boolean(b.isBestseller)) - Number(Boolean(a.isBestseller)) ||
            b.reviewCount - a.reviewCount
        );
        break;
    }
    return sorted;
  }, [
    selectedCategory,
    selectedStyle,
    dietaryFilter,
    bestsellerOnly,
    sortBy,
    activeCategoryStyles,
  ]);

  return (
    <main className="home" id="top">
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__content">
            <span className="hero__eyebrow">
              <Sparkles size={15} />
              Fast delivery across Bengaluru · Free on first 3 orders
            </span>

            <h1 className="hero__title">
              Crave it. Tap it.
              <br />
              <span>Fresh food</span> at your door.
            </h1>

            <p className="hero__subtitle">
              Discover handpicked local restaurants, sizzling street favorites, and
              healthy daily bowls — prepared fresh and delivered hot in minutes.
            </p>

            <SearchBar
              value={heroQuery}
              onChange={setHeroQuery}
              onSubmit={onSearch}
              placeholder="Search for biryani, pizza, burgers or restaurants..."
              ariaLabel="Search for food or restaurants"
              variant="hero"
              submitLabel="Find Food"
            />

            <div className="hero__stats">
              <div className="hero__stat">
                <strong>{FOODS.length}+</strong>
                <span>Curated Dishes</span>
              </div>
              <div className="hero__stat-divider" />
              <div className="hero__stat">
                <strong>25 min</strong>
                <span>Avg. Delivery</span>
              </div>
              <div className="hero__stat-divider" />
              <div className="hero__stat">
                <strong>4.8★</strong>
                <span>Customer Rating</span>
              </div>
            </div>
          </div>

          <HeroTrackingCard />
        </div>
      </section>

      {/* Popular Food Categories */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">What are you craving?</h2>
              <p className="section-subtitle">
                Explore {FOOD_CATEGORIES.length} categories with regional styles and{' '}
                {FOODS.length} freshly curated items.
              </p>
            </div>
            {selectedCategory !== 'all' && (
              <button
                type="button"
                className="section-link"
                onClick={() => {
                  setSelectedCategory('all');
                  resetCategorySubFilters();
                }}
              >
                Clear category
              </button>
            )}
          </div>

          <div className="category-grid">
            {FOOD_CATEGORIES.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                isActive={
                  selectedCategory.toLowerCase() === category.name.toLowerCase()
                }
                onSelect={handleCategorySelect}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Special Offers & Promotional Banners */}
      <section className="section section--compact">
        <div className="container">
          <div className="promo-grid">
            <article className="promo-card promo-card--orange">
              <div className="promo-card__content">
                <span className="promo-card__tag">
                  <Flame size={14} /> Limited Time Offer
                </span>
                <h3>Flat 50% OFF on your first feast</h3>
                <p>
                  Use code <strong>FOODIE50</strong> at checkout on orders above ₹249.
                </p>
                <Link to="/restaurants" className="btn btn-secondary promo-card__btn">
                  Order Now <ArrowRight size={16} />
                </Link>
              </div>
              <div className="promo-card__decor" aria-hidden="true">
                50%
              </div>
            </article>

            <article className="promo-card promo-card--dark">
              <div className="promo-card__content">
                <span className="promo-card__tag promo-card__tag--light">
                  <Tag size={14} /> Foodie Pass
                </span>
                <h3>Free delivery on every restaurant</h3>
                <p>
                  No minimum order fees plus priority dispatch during peak dinner hours.
                </p>
                <Link to="/register" className="btn btn-primary promo-card__btn">
                  Get Started <ArrowRight size={16} />
                </Link>
              </div>
              <div
                className="promo-card__decor promo-card__decor--subtle"
                aria-hidden="true"
              >
                ₹0
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Recommended Restaurants */}
      <section className="section section--alt">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Recommended restaurants</h2>
              <p className="section-subtitle">
                Top-rated kitchens near you delivering right now.
              </p>
            </div>
            <Link to="/restaurants" className="section-link">
              View all <ArrowRight size={16} />
            </Link>
          </div>

          <div className="restaurant-grid">
            {FEATURED_RESTAURANTS.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        </div>
      </section>

      {/* Popular Dishes / Selected Category Explorer */}
      <section className="section" id="dishes-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">
                {selectedCategory === 'all'
                  ? 'Popular dishes near you'
                  : `${selectedCategory} (${totalCategoryItems} items)`}
              </h2>
              <p className="section-subtitle">
                {selectedCategory === 'all'
                  ? `Most ordered dishes loved by Foodie customers today. Click any category above to browse all ${FOODS.length} items.`
                  : `Showing ${dishesToShow.length} of ${totalCategoryItems} ${selectedCategory} items${
                      selectedStyle !== 'All Styles' ? ` · Style: ${selectedStyle}` : ''
                    }.`}
              </p>
            </div>
            {selectedCategory !== 'all' ? (
              <button
                type="button"
                className="section-link"
                onClick={() => {
                  setSelectedCategory('all');
                  resetCategorySubFilters();
                }}
              >
                Show popular picks
              </button>
            ) : (
              <Link to="/restaurants" className="section-link">
                Explore menus <ArrowRight size={16} />
              </Link>
            )}
          </div>

          {/* Style, Dietary & Sort Controls (shown when exploring a category) */}
          {selectedCategory !== 'all' && (
            <div className="category-toolbar">
              {activeCategoryStyles.length > 0 && (
                <div
                  className="style-strip"
                  role="tablist"
                  aria-label={`${selectedCategory} styles`}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedStyle === 'All Styles'}
                    className={`style-chip ${
                      selectedStyle === 'All Styles' ? 'style-chip--active' : ''
                    }`}
                    onClick={() => setSelectedStyle('All Styles')}
                  >
                    All Styles
                  </button>
                  {activeCategoryStyles.map((style) => (
                    <button
                      key={style.label}
                      type="button"
                      role="tab"
                      aria-selected={selectedStyle === style.label}
                      className={`style-chip ${
                        selectedStyle === style.label ? 'style-chip--active' : ''
                      }`}
                      onClick={() =>
                        setSelectedStyle((prev) =>
                          prev === style.label ? 'All Styles' : style.label
                        )
                      }
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="category-subcontrols">
                <div className="diet-filters" role="group" aria-label="Dietary filter">
                  <button
                    type="button"
                    className={`sub-chip ${
                      dietaryFilter === 'all' ? 'sub-chip--active' : ''
                    }`}
                    onClick={() => setDietaryFilter('all')}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    className={`sub-chip ${
                      dietaryFilter === 'veg' ? 'sub-chip--veg' : ''
                    }`}
                    onClick={() =>
                      setDietaryFilter((prev) => (prev === 'veg' ? 'all' : 'veg'))
                    }
                  >
                    <span className="diet-dot" aria-hidden="true" />
                    Veg Only
                  </button>
                  <button
                    type="button"
                    className={`sub-chip ${
                      dietaryFilter === 'non-veg' ? 'sub-chip--nonveg' : ''
                    }`}
                    onClick={() =>
                      setDietaryFilter((prev) =>
                        prev === 'non-veg' ? 'all' : 'non-veg'
                      )
                    }
                  >
                    <span className="diet-dot diet-dot--non-veg" aria-hidden="true" />
                    Non-Veg
                  </button>
                  <button
                    type="button"
                    className={`sub-chip ${
                      bestsellerOnly ? 'sub-chip--active' : ''
                    }`}
                    onClick={() => setBestsellerOnly((prev) => !prev)}
                  >
                    <Flame size={14} aria-hidden="true" />
                    Bestsellers
                  </button>
                </div>

                <label className="dish-sort">
                  <ArrowUpDown size={14} aria-hidden="true" />
                  <select
                    value={sortBy}
                    onChange={(event) =>
                      setSortBy(event.target.value as DishSortOption)
                    }
                    aria-label="Sort dishes"
                  >
                    <option value="popular">Popular</option>
                    <option value="rating">Top Rated</option>
                    <option value="priceLow">Price: Low to High</option>
                    <option value="priceHigh">Price: High to Low</option>
                  </select>
                </label>
              </div>
            </div>
          )}

          {dishesToShow.length > 0 ? (
            <div className="dish-grid">
              {dishesToShow.map((food) => (
                <FoodCard
                  key={food.id}
                  food={food}
                  layout="grid"
                  quantity={getItemQuantity(food.id)}
                  onAdd={handleAddToCart}
                  onUpdateQuantity={updateQuantity}
                />
              ))}
            </div>
          ) : (
            <div className="dishes-empty">
              <h3>No dishes match this style combination</h3>
              <p>Try switching style chips or clearing the dietary filter.</p>
              <button
                type="button"
                className="btn btn-outline"
                onClick={resetCategorySubFilters}
              >
                <RotateCcw size={15} /> Reset style filters
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
