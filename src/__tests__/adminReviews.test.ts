import { describe, expect, it } from 'vitest';
import { computeReviewMetrics } from '../admin/utils/reviewMetrics';
import type { Review } from '../types/admin.types';

describe('Admin Review Metrics', () => {
  it('returns empty/null averages when no reviews exist', () => {
    const metrics = computeReviewMetrics([]);
    expect(metrics.totalReviews).toBe(0);
    expect(metrics.averageRating).toBeNull();
    expect(metrics.fiveStarCount).toBe(0);
    expect(metrics.negativeCount).toBe(0);
    expect(metrics.complaintCount).toBe(0);
    expect(metrics.flaggedCount).toBe(0);
    expect(metrics.averageByType).toEqual({
      restaurant: null,
      food: null,
      delivery: null,
      platform: null,
    });
  });

  it('computes separate averages for restaurant, food, and delivery reviews', () => {
    const reviews: Review[] = [
      {
        id: 'r-1',
        orderId: 'o-1',
        customerName: 'A',
        targetType: 'restaurant',
        targetName: 'Spice',
        rating: 5,
        comment: 'Great',
        isComplaint: false,
        isFlagged: false,
        status: 'published',
        createdAt: '2026-12-30',
      },
      {
        id: 'r-2',
        orderId: 'o-2',
        customerName: 'B',
        targetType: 'restaurant',
        targetName: 'Pizza',
        rating: 2,
        comment: 'Late',
        isComplaint: true,
        isFlagged: true,
        status: 'published',
        createdAt: '2026-12-30',
      },
      {
        id: 'r-3',
        orderId: 'o-3',
        customerName: 'C',
        targetType: 'food',
        targetName: 'Biryani',
        rating: 4,
        comment: 'Tasty',
        isComplaint: false,
        isFlagged: false,
        status: 'published',
        createdAt: '2026-12-30',
      },
      {
        id: 'r-4',
        orderId: 'o-4',
        customerName: 'D',
        targetType: 'delivery',
        targetName: 'Rohan',
        rating: 5,
        comment: 'Fast',
        isComplaint: false,
        isFlagged: false,
        status: 'resolved',
        createdAt: '2026-12-30',
      },
    ];

    const metrics = computeReviewMetrics(reviews);
    expect(metrics.totalReviews).toBe(4);
    expect(metrics.averageRating).toBe(4);
    expect(metrics.fiveStarCount).toBe(2);
    expect(metrics.negativeCount).toBe(1);
    expect(metrics.complaintCount).toBe(1);
    expect(metrics.flaggedCount).toBe(1);
    expect(metrics.averageByType).toEqual({
      restaurant: 3.5,
      food: 4,
      delivery: 5,
      platform: null,
    });
  });
});
