import { describe, expect, it } from 'vitest';
import { computeElapsedSeconds } from './useAppStore';
import type { FocusSession } from '@/types/domain';

describe('computeElapsedSeconds', () => {
  it('returns 0 when session is null', () => {
    expect(computeElapsedSeconds(null)).toBe(0);
  });

  it('returns accumulated seconds when paused', () => {
    const session: FocusSession = {
      id: 's1',
      missionId: 'm1',
      plannedSeconds: 600,
      accumulatedSeconds: 120,
      startedAt: Date.now() - 50000,
      status: 'paused',
      outcome: null,
      endedAt: null,
    };
    expect(computeElapsedSeconds(session)).toBe(120);
  });

  it('adds elapsed delta when active', () => {
    const now = 1_000_000;
    const session: FocusSession = {
      id: 's1',
      missionId: 'm1',
      plannedSeconds: 600,
      accumulatedSeconds: 45,
      startedAt: now - 30_000,
      status: 'active',
      outcome: null,
      endedAt: null,
    };
    expect(computeElapsedSeconds(session, now)).toBe(75);
  });
});
