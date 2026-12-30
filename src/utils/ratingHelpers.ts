import type { Review } from '../types/admin.types';

export type PerformanceTone = 'keep' | 'watch' | 'remove' | 'new';

export interface PerformanceDecision {
  label: string;
  tone: PerformanceTone;
}

export function computeUpdatedAverageRating(
  currentRating: number,
  currentCount: number,
  newStars: number
): { rating: number; totalReviews: number } {
  const safeCount = Math.max(0, currentCount);
  const safeOld = safeCount > 0 ? currentRating : 0;
  const nextCount = safeCount + 1;
  const nextRating = Number(
    ((safeOld * safeCount + newStars) / nextCount).toFixed(1)
  );
  return { rating: nextRating, totalReviews: nextCount };
}

/**
 * Classifies a delivery partner or restaurant so admins can quickly decide
 * whether to keep, monitor, or remove them based on customer ratings.
 */
export function getPerformanceDecision(
  rating: number,
  reviewCount: number
): PerformanceDecision {
  if (reviewCount <= 0 || rating <= 0) {
    return { label: 'No ratings yet', tone: 'new' };
  }
  if (rating >= 4.5) {
    return { label: 'Top Rated · Keep', tone: 'keep' };
  }
  if (rating >= 3.5) {
    return { label: 'Good · Keep', tone: 'watch' };
  }
  return { label: 'Low Rating · Remove/Review', tone: 'remove' };
}

export function computeRestaurantRatingMap(
  reviews: Review[]
): Map<string, { avg: number; count: number }> {
  const buckets = new Map<string, { sum: number; count: number }>();

  for (const rev of reviews) {
    if (rev.targetType !== 'restaurant' || rev.status === 'hidden') continue;
    const key = rev.targetName.trim().toLowerCase();
    const existing = buckets.get(key) ?? { sum: 0, count: 0 };
    buckets.set(key, {
      sum: existing.sum + rev.rating,
      count: existing.count + 1,
    });
  }

  const result = new Map<string, { avg: number; count: number }>();
  for (const [key, data] of buckets.entries()) {
    result.set(key, {
      avg: Number((data.sum / data.count).toFixed(1)),
      count: data.count,
    });
  }
  return result;
}
