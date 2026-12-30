import { describe, expect, it } from 'vitest';
import {
  mergeManagedFoods,
  mergeManagedRestaurants,
} from '../admin/context/AdminCatalogContext';
import type { CatalogOverrides } from '../admin/context/AdminCatalogContext';
import type { FoodItem, Restaurant } from '../types';

const baseRestaurants: Restaurant[] = [
  {
    id: 'r-1',
    name: 'Spice House',
    slug: 'spice-house',
    image: 'https://example.com/r1.jpg',
    cuisines: ['Biryani'],
    rating: 4.5,
    reviewCount: 100,
    deliveryTime: '25 min',
    deliveryTimeMinutes: 25,
    deliveryFee: 20,
    priceForTwo: 500,
    distanceKm: 1.5,
    address: 'Indiranagar',
    isOpen: true,
  },
  {
    id: 'r-2',
    name: 'Pizza Hub',
    slug: 'pizza-hub',
    image: 'https://example.com/r2.jpg',
    cuisines: ['Pizza'],
    rating: 4.2,
    reviewCount: 80,
    deliveryTime: '30 min',
    deliveryTimeMinutes: 30,
    deliveryFee: 0,
    priceForTwo: 700,
    distanceKm: 2.1,
    address: 'Koramangala',
    isOpen: false,
  },
];

const baseFoods: FoodItem[] = [
  {
    id: 'f-1',
    restaurantId: 'r-1',
    restaurantName: 'Spice House',
    name: 'Dum Biryani',
    description: 'Fragrant rice',
    price: 299,
    image: 'https://example.com/f1.jpg',
    category: 'Biryani',
    dietary: 'non-veg',
    rating: 4.8,
    reviewCount: 40,
    preparationTime: '25 min',
  },
];

describe('Admin Catalog Delta Merge Logic', () => {
  it('merges added, updated, deleted, and approval overrides for restaurants', () => {
    const overrides: CatalogOverrides = {
      addedRestaurants: [
        {
          ...baseRestaurants[0],
          id: 'r-new',
          name: 'New Kitchen',
        },
      ],
      updatedRestaurants: {
        'r-1': { ...baseRestaurants[0], name: 'Spice House Royal' },
      },
      deletedRestaurantIds: ['r-2'],
      approvalById: { 'r-new': 'pending' },
      addedFoods: [],
      updatedFoods: {},
      deletedFoodIds: [],
      unavailableFoodIds: [],
      customCategories: [],
    };

    const result = mergeManagedRestaurants(baseRestaurants, overrides);
    expect(result.map((r) => r.id)).toEqual(['r-new', 'r-1']);
    expect(result[0].approvalStatus).toBe('pending');
    expect(result[1].name).toBe('Spice House Royal');
    expect(result[1].approvalStatus).toBe('approved');
  });

  it('merges added, updated, unavailable, and deleted food overrides', () => {
    const overrides: CatalogOverrides = {
      addedRestaurants: [],
      updatedRestaurants: {},
      deletedRestaurantIds: [],
      approvalById: {},
      addedFoods: [
        {
          ...baseFoods[0],
          id: 'f-new',
          name: 'Veg Pulao',
          dietary: 'veg',
        },
      ],
      updatedFoods: {
        'f-1': { ...baseFoods[0], price: 329 },
      },
      deletedFoodIds: [],
      unavailableFoodIds: ['f-1'],
      customCategories: ['Wraps'],
    };

    const result = mergeManagedFoods(baseFoods, overrides);
    expect(result).toHaveLength(2);
    expect(result[0].name).toBe('Veg Pulao');
    expect(result[0].isAvailable).toBe(true);
    expect(result[1].price).toBe(329);
    expect(result[1].isAvailable).toBe(false);
  });
});
