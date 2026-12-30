import type { Review, ReviewTargetType } from '../../types/admin.types';

export interface ReviewMetrics {
  totalReviews: number;
  averageRating: number | null;
  fiveStarCount: number;
  negativeCount: number;
  complaintCount: number;
  flaggedCount: number;
  averageByType: Record<ReviewTargetType, number | null>;
}

function avgOrNull(items: Review[]): number | null {
  if (items.length === 0) return null;
  const sum = items.reduce((acc, r) => acc + r.rating, 0);
  return Number((sum / items.length).toFixed(1));
}

export function computeReviewMetrics(reviews: Review[]): ReviewMetrics {
  return {
    totalReviews: reviews.length,
    averageRating: avgOrNull(reviews),
    fiveStarCount: reviews.filter((r) => r.rating === 5).length,
    negativeCount: reviews.filter((r) => r.rating <= 2).length,
    complaintCount: reviews.filter(
      (r) => r.isComplaint && r.status !== 'resolved'
    ).length,
    flaggedCount: reviews.filter((r) => r.isFlagged).length,
    averageByType: {
      restaurant: avgOrNull(reviews.filter((r) => r.targetType === 'restaurant')),
      food: avgOrNull(reviews.filter((r) => r.targetType === 'food')),
      delivery: avgOrNull(reviews.filter((r) => r.targetType === 'delivery')),
      platform: avgOrNull(reviews.filter((r) => r.targetType === 'platform')),
    },
  };
}
