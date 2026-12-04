import { formatChange, formatRange, formatRelativeTime, formatValue } from '@/lib/format';

describe('formatValue', () => {
  test('dollars, full and compact', () => {
    expect(formatValue(184200, 'usd')).toBe('$184,200');
    expect(formatValue(184200, 'usd', { compact: true })).toBe('$184K');
    expect(formatValue(2500, 'usd', { compact: true })).toBe('$2.5K');
    expect(formatValue(1250000, 'usd', { compact: true })).toBe('$1.3M');
    expect(formatValue(-42000, 'usd', { compact: true })).toBe('-$42K');
  });

  test('percent, days and counts', () => {
    expect(formatValue(41.5, 'percent')).toBe('41.5%');
    expect(formatValue(40, 'percent')).toBe('40%');
    expect(formatValue(1, 'days')).toBe('1 day');
    expect(formatValue(96, 'days')).toBe('96 days');
    expect(formatValue(1200, 'count')).toBe('1,200');
  });
});

test('formatRange uses plain words', () => {
  expect(formatRange({ p10: 151000, p50: 199000, p90: 238000, unit: 'usd' })).toBe('$151K to $238K');
});

describe('formatChange', () => {
  test('always has an arrow and words, not just color', () => {
    const up = formatChange({ value: 6.2, unit: 'percent', direction: 'up', good: true, period: 'vs last month' });
    expect(up.arrow).toBe('↑');
    expect(up.text).toBe('up 6.2% vs last month');
    expect(up.accessibilityLabel).toContain('good');

    const flat = formatChange({ value: 0, unit: 'percent', direction: 'flat', good: true, period: 'vs last month' });
    expect(flat.text).toBe('no change vs last month');
  });
});

test('formatRelativeTime', () => {
  const now = new Date('2026-12-04T14:00:00Z');
  expect(formatRelativeTime('2026-12-04T13:59:30Z', now)).toBe('just now');
  expect(formatRelativeTime('2026-12-04T13:55:00Z', now)).toBe('5 minutes ago');
  expect(formatRelativeTime('2026-12-04T12:00:00Z', now)).toBe('2 hours ago');
  expect(formatRelativeTime('2026-12-01T14:00:00Z', now)).toBe('3 days ago');
  expect(formatRelativeTime('2026-11-01T14:00:00Z', now)).toBe('Nov 1, 2026');
});
