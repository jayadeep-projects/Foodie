export type DietaryType = 'veg' | 'non-veg';

export interface FoodCategory {
  id: string;
  name: string;
  slug: string;
  image: string;
  itemCount: number;
}

export interface FoodItem {
  id: string;
  restaurantId: string;
  restaurantName: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  dietary: DietaryType;
  rating: number;
  reviewCount: number;
  isPopular?: boolean;
  isBestseller?: boolean;
  preparationTime: string;
}
