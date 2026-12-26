import { describe, expect, it } from 'vitest';
import { localAIService } from './aiAdapter';
import type { Mission } from '@/types/domain';

const sampleMission: Mission = {
  id: 'm-test',
  campId: 'c-1',
  parentMissionId: null,
  title: 'نوشتن گزارش پروژه',
  description: '',
  definitionOfDone: 'نوشتن خلاصه یک‌صفحه‌ای.',
  scheduledTime: '11:00',
  scheduledDate: '2026-12-26',
  deadlineType: 'soft',
  estimatedMinutes: 25,
  energyLevel: 'high',
  status: 'ready',
  partialNote: null,
  order: 1,
  updatedAt: new Date().toISOString(),
};

describe('localAIService.unblockMission', () => {
  it('returns a 2-minute micro-step for too_big friction', async () => {
    const res = await localAIService.unblockMission(sampleMission, 'too_big');
    expect(res.estimatedMinutes).toBe(2);
    expect(res.parentMissionId).toBe('m-test');
    expect(res.title).toContain('۲ دقیقه');
  });

  it('returns a physical first move for unclear friction', async () => {
    const res = await localAIService.unblockMission(sampleMission, 'unclear');
    expect(res.estimatedMinutes).toBe(3);
    expect(res.title).toContain('فیزیکی');
  });

  it('returns a recharge step for low_energy friction', async () => {
    const res = await localAIService.unblockMission(sampleMission, 'low_energy');
    expect(res.title).toContain('آب');
  });

  it('returns a thought-parking contract for distracted friction', async () => {
    const res = await localAIService.unblockMission(sampleMission, 'distracted');
    expect(res.estimatedMinutes).toBe(2);
    expect(res.definitionOfDone).toContain('پارک');
  });
});
