import { describe, expect, it } from 'vitest';
import type { Review } from '../types/admin.types';
import {
  computeRestaurantRatingMap,
  computeUpdatedAverageRating,
  getPerformanceDecision,
} from '../utils/ratingHelpers';

describe('Delivery Partner & Restaurant Rating Helpers', () => {
  it('computes updated weighted average ratings cleanly', () => {
    expect(computeUpdatedAverageRating(0, 0, 5)).toEqual({
      rating: 5,
      totalReviews: 1,
    });
    expect(computeUpdatedAverageRating(4.8, 10, 2)).toEqual({
      rating: 4.5,
      totalReviews: 11,
    });
  });

  it('classifies partner & restaurant keep/remove recommendations', () => {
    expect(getPerformanceDecision(0, 0).tone).toBe('new');
    expect(getPerformanceDecision(4.8, 12).tone).toBe('keep');
    expect(getPerformanceDecision(3.9, 5).tone).toBe('watch');
    expect(getPerformanceDecision(2.4, 3).tone).toBe('remove');
  });

  it('aggregates visible restaurant reviews case-insensitively', () => {
    const reviews: Review[] = [
      {
        id: '1',
        orderId: 'FD-1',
        customerName: 'A',
        targetType: 'restaurant',
        targetName: 'Spice Route Kitchen',
        rating: 5,
        comment: 'Great',
        isComplaint: false,
        isFlagged: false,
        status: 'published',
        createdAt: '2026-12-30',
      },
      {
        id: '2',
        orderId: 'FD-2',
        customerName: 'B',
        targetType: 'restaurant',
        targetName: 'spice route kitchen',
        rating: 3,
        comment: 'Okay',
        isComplaint: false,
        isFlagged: false,
        status: 'published',
        createdAt: '2026-12-30',
      },
      {
        id: '3',
        orderId: 'FD-3',
        customerName: 'C',
        targetType: 'restaurant',
        targetName: 'Spice Route Kitchen',
        rating: 1,
        comment: 'Hidden spam',
        isComplaint: false,
        isFlagged: false,
        status: 'hidden',
        createdAt: '2026-12-30',
      },
    ];

    const map = computeRestaurantRatingMap(reviews);
    expect(map.get('spice route kitchen')).toEqual({ avg: 4, count: 2 });
  });
});
