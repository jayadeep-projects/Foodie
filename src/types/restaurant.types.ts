export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  image: string;
  cuisines: string[];
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  deliveryTimeMinutes: number;
  deliveryFee: number;
  priceForTwo: number;
  distanceKm: number;
  address: string;
  isOpen: boolean;
  isFeatured?: boolean;
  isPromoted?: boolean;
  offerText?: string;
}

export type RestaurantSortOption = 'recommended' | 'rating' | 'deliveryTime' | 'priceLow';

export interface RestaurantFilters {
  searchQuery: string;
  cuisine: string;
  minRating: number;
  sortBy: RestaurantSortOption;
}
