import { describe, expect, it } from 'vitest';
import {
  computeExpectedOrderStatus,
  formatCountdownClock,
  getDueMilestones,
} from '../utils/orderLifecycle';

describe('30-Minute Delivery Milestone Schedule & Countdown', () => {
  const startMs = Date.parse('2026-12-30T10:00:00Z');
  const etaMinutes = 30;
  const expectedDeliveryAt = new Date(
    startMs + etaMinutes * 60000
  ).toISOString();

  it('triggers exact milestones at 5m, 12m, 15m, 25m, and 30m without duplicates', () => {
    expect(
      getDueMilestones(
        { status: 'confirmed', expectedDeliveryAt, etaMinutes },
        startMs + 2 * 60000
      )
    ).toEqual([]);

    expect(
      getDueMilestones(
        { status: 'confirmed', expectedDeliveryAt, etaMinutes },
        startMs + 5 * 60000
      ).map((m) => m.id)
    ).toEqual(['reached-restaurant']);

    expect(
      getDueMilestones(
        {
          status: 'preparing',
          expectedDeliveryAt,
          etaMinutes,
          notifiedMilestones: ['reached-restaurant'],
        },
        startMs + 12 * 60000
      ).map((m) => m.id)
    ).toEqual(['packed-fresh']);

    expect(
      getDueMilestones(
        {
          status: 'preparing',
          expectedDeliveryAt,
          etaMinutes,
          notifiedMilestones: ['reached-restaurant', 'packed-fresh'],
        },
        startMs + 15 * 60000
      ).map((m) => m.id)
    ).toEqual(['on-the-way']);

    expect(
      getDueMilestones(
        {
          status: 'out-for-delivery',
          expectedDeliveryAt,
          etaMinutes,
          notifiedMilestones: ['reached-restaurant', 'packed-fresh', 'on-the-way'],
        },
        startMs + 25 * 60000
      ).map((m) => m.id)
    ).toEqual(['arriving-soon']);

    expect(
      getDueMilestones(
        {
          status: 'out-for-delivery',
          expectedDeliveryAt,
          etaMinutes,
          notifiedMilestones: [
            'reached-restaurant',
            'packed-fresh',
            'on-the-way',
            'arriving-soon',
          ],
        },
        startMs + 30 * 60000
      ).map((m) => m.id)
    ).toEqual(['delivered']);
  });

  it('advances statuses monotonically and ignores terminal states', () => {
    expect(
      computeExpectedOrderStatus(
        { status: 'confirmed', expectedDeliveryAt, etaMinutes },
        startMs + 5 * 60000
      )
    ).toBe('preparing');

    expect(
      computeExpectedOrderStatus(
        { status: 'preparing', expectedDeliveryAt, etaMinutes },
        startMs + 15 * 60000
      )
    ).toBe('out-for-delivery');

    expect(
      computeExpectedOrderStatus(
        { status: 'out-for-delivery', expectedDeliveryAt, etaMinutes },
        startMs + 30 * 60000
      )
    ).toBe('delivered');

    expect(
      computeExpectedOrderStatus(
        { status: 'out-for-delivery', expectedDeliveryAt, etaMinutes },
        startMs + 1 * 60000
      )
    ).toBe('out-for-delivery');

    expect(
      computeExpectedOrderStatus(
        { status: 'cancelled', expectedDeliveryAt, etaMinutes },
        startMs + 40 * 60000
      )
    ).toBe('cancelled');
  });

  it('formats live countdown clock accurately', () => {
    expect(formatCountdownClock(0)).toBe('00:00');
    expect(formatCountdownClock(5 * 60000 + 9000)).toBe('05:09');
    expect(formatCountdownClock(29 * 60000 + 59000)).toBe('29:59');
  });
});
