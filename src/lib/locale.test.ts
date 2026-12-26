import { describe, expect, it } from 'vitest';
import {
  formatMinutes,
  formatTimer,
  normalizeDigits,
  normalizeIranPhone,
  toPersianDigits,
} from './locale';

describe('locale utilities', () => {
  it('converts digits to Persian', () => {
    expect(toPersianDigits('14:30')).toBe('۱۴:۳۰');
    expect(toPersianDigits(75)).toBe('۷۵');
  });

  it('normalizes Persian and Arabic digits to Latin', () => {
    expect(normalizeDigits('۰۹۱۲۳۴۵۶۷۸۹')).toBe('09123456789');
    expect(normalizeDigits('٠١٢٣')).toBe('0123');
  });

  it('formats timer seconds accurately', () => {
    expect(formatTimer(0)).toBe('۰۰:۰۰');
    expect(formatTimer(125)).toBe('۰۲:۰۵');
    expect(formatTimer(-5)).toBe('۰۰:۰۰');
  });

  it('formats minutes in Persian', () => {
    expect(formatMinutes(15)).toBe('۱۵ دقیقه');
  });

  it('normalizes Iranian phone numbers with Persian or Latin digits', () => {
    expect(normalizeIranPhone('۰۹۱۲۳۴۵۶۷۸۹')).toBe('+989123456789');
    expect(normalizeIranPhone('+98 912 345 6789')).toBe('+989123456789');
    expect(normalizeIranPhone('9123456789')).toBe('+989123456789');
    expect(normalizeIranPhone('12345')).toBeNull();
  });
});
