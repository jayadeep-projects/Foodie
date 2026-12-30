import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { SEED_REVIEWS } from '../admin/data/adminMockData';
import type { Review } from '../types/admin.types';

export const REVIEWS_STORAGE_KEY = 'foodie_admin_reviews';

export interface ReviewsContextValue {
  reviews: Review[];
  addReview: (review: Review) => void;
  addReviews: (items: Review[]) => void;
  updateReview: (reviewId: string, patch: Partial<Review>) => void;
  deleteReview: (reviewId: string) => void;
}

const ReviewsContext = createContext<ReviewsContextValue | undefined>(
  undefined
);

interface ReviewsProviderProps {
  children: ReactNode;
}

function loadReviews(): Review[] {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return SEED_REVIEWS;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Review[]) : SEED_REVIEWS;
  } catch {
    return SEED_REVIEWS;
  }
}

/**
 * Shared customer & admin review store persisted in localStorage.
 * Customer post-delivery ratings submitted on `/orders` immediately appear in
 * Admin Ratings & Reviews, Restaurant Management, and Delivery Management.
 */
export function ReviewsProvider({ children }: ReviewsProviderProps) {
  const [reviews, setReviews] = useState<Review[]>(loadReviews);

  useEffect(() => {
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // Ignore storage quota errors
    }
  }, [reviews]);

  const addReview = useCallback((review: Review) => {
    setReviews((prev) => [review, ...prev]);
  }, []);

  const addReviews = useCallback((items: Review[]) => {
    setReviews((prev) => [...items, ...prev]);
  }, []);

  const updateReview = useCallback(
    (reviewId: string, patch: Partial<Review>) => {
      setReviews((prev) =>
        prev.map((item) =>
          item.id === reviewId ? { ...item, ...patch } : item
        )
      );
    },
    []
  );

  const deleteReview = useCallback((reviewId: string) => {
    setReviews((prev) => prev.filter((item) => item.id !== reviewId));
  }, []);

  const value = useMemo<ReviewsContextValue>(
    () => ({
      reviews,
      addReview,
      addReviews,
      updateReview,
      deleteReview,
    }),
    [reviews, addReview, addReviews, updateReview, deleteReview]
  );

  return (
    <ReviewsContext.Provider value={value}>{children}</ReviewsContext.Provider>
  );
}

export function useReviews(): ReviewsContextValue {
  const context = useContext(ReviewsContext);
  if (!context) {
    throw new Error('useReviews must be used within a ReviewsProvider');
  }
  return context;
}
