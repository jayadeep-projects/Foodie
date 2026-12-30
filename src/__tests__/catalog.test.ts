import { describe, expect, it } from 'vitest';
import { FOODS, FOOD_CATEGORIES, getFoodsByRestaurant } from '../data/foods';
import { ALL_CUISINES, RESTAURANTS } from '../data/restaurants';

describe('Foodie Catalog Data Integrity', () => {
  it('contains 18 restaurants, 12 categories, and 399 dishes', () => {
    expect(RESTAURANTS).toHaveLength(18);
    expect(FOOD_CATEGORIES).toHaveLength(12);
    expect(FOODS).toHaveLength(399);
  });

  it('has unique IDs for every restaurant and every food item', () => {
    const restaurantIds = new Set(RESTAURANTS.map((r) => r.id));
    const foodIds = new Set(FOODS.map((f) => f.id));
    expect(restaurantIds.size).toBe(RESTAURANTS.length);
    expect(foodIds.size).toBe(FOODS.length);
  });

  it('matches every displayed category itemCount exactly against FOODS', () => {
    for (const category of FOOD_CATEGORIES) {
      const actualCount = FOODS.filter(
        (food) => food.category.toLowerCase() === category.name.toLowerCase()
      ).length;
      expect(category.itemCount).toBe(actualCount);
    }
  });

  it('gives every restaurant at least 3 dishes and valid metadata', () => {
    for (const restaurant of RESTAURANTS) {
      const menu = getFoodsByRestaurant(restaurant.id);
      expect(menu.length).toBeGreaterThanOrEqual(3);
      expect(restaurant.rating).toBeGreaterThanOrEqual(1);
      expect(restaurant.rating).toBeLessThanOrEqual(5);
    }
    expect(ALL_CUISINES.length).toBeGreaterThan(10);
  });

  it('ensures every dish has a valid price, rating, and HTTPS image URL', () => {
    for (const food of FOODS) {
      expect(food.price).toBeGreaterThan(0);
      expect(food.rating).toBeGreaterThanOrEqual(1);
      expect(food.rating).toBeLessThanOrEqual(5);
      expect(food.image.startsWith('https://')).toBe(true);
    }
  });
});
