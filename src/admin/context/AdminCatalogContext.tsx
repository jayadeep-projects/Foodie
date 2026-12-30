import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { FOOD_CATEGORIES, FOODS } from '../../data/foods';
import { RESTAURANTS } from '../../data/restaurants';
import type { FoodItem, Restaurant } from '../../types';
import type { RestaurantApprovalStatus } from '../../types/admin.types';

const CATALOG_OVERRIDES_KEY = 'foodie_admin_catalog_overrides';

export interface ManagedRestaurant extends Restaurant {
  approvalStatus: RestaurantApprovalStatus;
}

export interface ManagedFoodItem extends FoodItem {
  isAvailable: boolean;
}

export interface CatalogOverrides {
  addedRestaurants: Restaurant[];
  updatedRestaurants: Record<string, Restaurant>;
  deletedRestaurantIds: string[];
  approvalById: Record<string, RestaurantApprovalStatus>;
  addedFoods: FoodItem[];
  updatedFoods: Record<string, FoodItem>;
  deletedFoodIds: string[];
  unavailableFoodIds: string[];
  customCategories: string[];
}

const EMPTY_OVERRIDES: CatalogOverrides = {
  addedRestaurants: [],
  updatedRestaurants: {},
  deletedRestaurantIds: [],
  approvalById: {},
  addedFoods: [],
  updatedFoods: {},
  deletedFoodIds: [],
  unavailableFoodIds: [],
  customCategories: [],
};

export function mergeManagedRestaurants(
  baseRestaurants: Restaurant[],
  overrides: CatalogOverrides
): ManagedRestaurant[] {
  const deletedSet = new Set(overrides.deletedRestaurantIds);
  const combined = [...overrides.addedRestaurants, ...baseRestaurants];

  return combined
    .filter((rest) => !deletedSet.has(rest.id))
    .map((rest) => {
      const effective = overrides.updatedRestaurants[rest.id] ?? rest;
      const approvalStatus: RestaurantApprovalStatus =
        overrides.approvalById[rest.id] ??
        (effective.isOpen ? 'approved' : 'inactive');
      return {
        ...effective,
        approvalStatus,
      };
    });
}

export function mergeManagedFoods(
  baseFoods: FoodItem[],
  overrides: CatalogOverrides
): ManagedFoodItem[] {
  const deletedSet = new Set(overrides.deletedFoodIds);
  const unavailableSet = new Set(overrides.unavailableFoodIds);
  const combined = [...overrides.addedFoods, ...baseFoods];

  return combined
    .filter((food) => !deletedSet.has(food.id))
    .map((food) => {
      const effective = overrides.updatedFoods[food.id] ?? food;
      return {
        ...effective,
        isAvailable: !unavailableSet.has(food.id),
      };
    });
}

function loadOverrides(): CatalogOverrides {
  try {
    const raw = localStorage.getItem(CATALOG_OVERRIDES_KEY);
    if (!raw) return EMPTY_OVERRIDES;
    const parsed = JSON.parse(raw) as Partial<CatalogOverrides>;
    return {
      addedRestaurants: Array.isArray(parsed.addedRestaurants)
        ? parsed.addedRestaurants
        : [],
      updatedRestaurants:
        parsed.updatedRestaurants && typeof parsed.updatedRestaurants === 'object'
          ? parsed.updatedRestaurants
          : {},
      deletedRestaurantIds: Array.isArray(parsed.deletedRestaurantIds)
        ? parsed.deletedRestaurantIds
        : [],
      approvalById:
        parsed.approvalById && typeof parsed.approvalById === 'object'
          ? parsed.approvalById
          : {},
      addedFoods: Array.isArray(parsed.addedFoods) ? parsed.addedFoods : [],
      updatedFoods:
        parsed.updatedFoods && typeof parsed.updatedFoods === 'object'
          ? parsed.updatedFoods
          : {},
      deletedFoodIds: Array.isArray(parsed.deletedFoodIds)
        ? parsed.deletedFoodIds
        : [],
      unavailableFoodIds: Array.isArray(parsed.unavailableFoodIds)
        ? parsed.unavailableFoodIds
        : [],
      customCategories: Array.isArray(parsed.customCategories)
        ? parsed.customCategories
        : [],
    };
  } catch {
    return EMPTY_OVERRIDES;
  }
}

export interface AdminCatalogContextValue {
  restaurants: ManagedRestaurant[];
  foods: ManagedFoodItem[];
  categories: string[];
  addRestaurant: (
    restaurant: Restaurant,
    approvalStatus?: RestaurantApprovalStatus
  ) => void;
  updateRestaurant: (restaurant: Restaurant) => void;
  deleteRestaurant: (restaurantId: string) => void;
  setRestaurantApproval: (
    restaurantId: string,
    status: RestaurantApprovalStatus
  ) => void;
  addFood: (food: FoodItem) => void;
  updateFood: (food: FoodItem) => void;
  deleteFood: (foodId: string) => void;
  toggleFoodAvailability: (foodId: string) => void;
  addCategory: (name: string) => boolean;
}

const AdminCatalogContext = createContext<AdminCatalogContextValue | undefined>(
  undefined
);

interface AdminCatalogProviderProps {
  children: ReactNode;
}

/**
 * Compact delta-backed catalog management context for Admin Stage 6.
 * Keeps base storefront data intact while persisting admin CRUD edits,
 * approvals, availability flags, and custom categories in localStorage.
 */
export function AdminCatalogProvider({ children }: AdminCatalogProviderProps) {
  const [overrides, setOverrides] = useState<CatalogOverrides>(loadOverrides);

  useEffect(() => {
    try {
      localStorage.setItem(CATALOG_OVERRIDES_KEY, JSON.stringify(overrides));
    } catch {
      // Ignore storage quota errors (e.g., very large uploaded images)
    }
  }, [overrides]);

  const restaurants = useMemo(
    () => mergeManagedRestaurants(RESTAURANTS, overrides),
    [overrides]
  );

  const foods = useMemo(() => mergeManagedFoods(FOODS, overrides), [overrides]);

  const categories = useMemo(() => {
    const names = new Set<string>(FOOD_CATEGORIES.map((c) => c.name));
    overrides.customCategories.forEach((cat) => names.add(cat));
    foods.forEach((item) => names.add(item.category));
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [foods, overrides.customCategories]);

  const addRestaurant = useCallback(
    (
      restaurant: Restaurant,
      approvalStatus: RestaurantApprovalStatus = 'approved'
    ) => {
      setOverrides((prev) => ({
        ...prev,
        addedRestaurants: [restaurant, ...prev.addedRestaurants],
        approvalById: { ...prev.approvalById, [restaurant.id]: approvalStatus },
      }));
    },
    []
  );

  const updateRestaurant = useCallback((restaurant: Restaurant) => {
    setOverrides((prev) => {
      const isAdded = prev.addedRestaurants.some((r) => r.id === restaurant.id);
      if (isAdded) {
        return {
          ...prev,
          addedRestaurants: prev.addedRestaurants.map((r) =>
            r.id === restaurant.id ? restaurant : r
          ),
        };
      }
      return {
        ...prev,
        updatedRestaurants: {
          ...prev.updatedRestaurants,
          [restaurant.id]: restaurant,
        },
      };
    });
  }, []);

  const deleteRestaurant = useCallback((restaurantId: string) => {
    setOverrides((prev) => ({
      ...prev,
      addedRestaurants: prev.addedRestaurants.filter(
        (r) => r.id !== restaurantId
      ),
      deletedRestaurantIds: prev.deletedRestaurantIds.includes(restaurantId)
        ? prev.deletedRestaurantIds
        : [...prev.deletedRestaurantIds, restaurantId],
    }));
  }, []);

  const setRestaurantApproval = useCallback(
    (restaurantId: string, status: RestaurantApprovalStatus) => {
      setOverrides((prev) => ({
        ...prev,
        approvalById: { ...prev.approvalById, [restaurantId]: status },
      }));
    },
    []
  );

  const addFood = useCallback((food: FoodItem) => {
    setOverrides((prev) => ({
      ...prev,
      addedFoods: [food, ...prev.addedFoods],
    }));
  }, []);

  const updateFood = useCallback((food: FoodItem) => {
    setOverrides((prev) => {
      const isAdded = prev.addedFoods.some((f) => f.id === food.id);
      if (isAdded) {
        return {
          ...prev,
          addedFoods: prev.addedFoods.map((f) => (f.id === food.id ? food : f)),
        };
      }
      return {
        ...prev,
        updatedFoods: { ...prev.updatedFoods, [food.id]: food },
      };
    });
  }, []);

  const deleteFood = useCallback((foodId: string) => {
    setOverrides((prev) => ({
      ...prev,
      addedFoods: prev.addedFoods.filter((f) => f.id !== foodId),
      deletedFoodIds: prev.deletedFoodIds.includes(foodId)
        ? prev.deletedFoodIds
        : [...prev.deletedFoodIds, foodId],
    }));
  }, []);

  const toggleFoodAvailability = useCallback((foodId: string) => {
    setOverrides((prev) => {
      const isUnavailable = prev.unavailableFoodIds.includes(foodId);
      return {
        ...prev,
        unavailableFoodIds: isUnavailable
          ? prev.unavailableFoodIds.filter((id) => id !== foodId)
          : [...prev.unavailableFoodIds, foodId],
      };
    });
  }, []);

  const addCategory = useCallback(
    (name: string): boolean => {
      const trimmed = name.trim();
      if (!trimmed) return false;
      const exists = categories.some(
        (cat) => cat.toLowerCase() === trimmed.toLowerCase()
      );
      if (exists) return false;
      setOverrides((prev) => ({
        ...prev,
        customCategories: [...prev.customCategories, trimmed],
      }));
      return true;
    },
    [categories]
  );

  const value = useMemo<AdminCatalogContextValue>(
    () => ({
      restaurants,
      foods,
      categories,
      addRestaurant,
      updateRestaurant,
      deleteRestaurant,
      setRestaurantApproval,
      addFood,
      updateFood,
      deleteFood,
      toggleFoodAvailability,
      addCategory,
    }),
    [
      restaurants,
      foods,
      categories,
      addRestaurant,
      updateRestaurant,
      deleteRestaurant,
      setRestaurantApproval,
      addFood,
      updateFood,
      deleteFood,
      toggleFoodAvailability,
      addCategory,
    ]
  );

  return (
    <AdminCatalogContext.Provider value={value}>
      {children}
    </AdminCatalogContext.Provider>
  );
}

export function useAdminCatalog(): AdminCatalogContextValue {
  const context = useContext(AdminCatalogContext);
  if (!context) {
    throw new Error('useAdminCatalog must be used within an AdminCatalogProvider');
  }
  return context;
}
