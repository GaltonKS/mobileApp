/**
 * Display formatting only. These turn server numbers into text; they never
 * calculate financial figures.
 */
import type { MetricChange, Range, Unit } from '@/types';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

function trim(n: number): string {
  return n.toFixed(1).replace(/\.0$/, '');
}

function compactUsd(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}$${trim(abs / 1_000_000)}M`;
  if (abs >= 10_000) return `${sign}$${Math.round(abs / 1_000)}K`;
  if (abs >= 1_000) return `${sign}$${trim(abs / 1_000)}K`;
  return usd.format(value);
}

export type FormatOptions = {
  /** Short form for tight spaces: $184K instead of $184,200. */
  compact?: boolean;
};

export function formatValue(value: number, unit: Unit, options: FormatOptions = {}): string {
  switch (unit) {
    case 'usd':
      return options.compact ? compactUsd(value) : usd.format(value);
    case 'percent':
      return `${trim(value)}%`;
    case 'days': {
      const days = Math.round(value);
      return `${days} ${Math.abs(days) === 1 ? 'day' : 'days'}`;
    }
    case 'count':
      return Math.round(value).toLocaleString('en-US');
  }
}

/** "$151K to $238K" */
export function formatRange(range: Range, options: FormatOptions = { compact: true }): string {
  return `${formatValue(range.p10, range.unit, options)} to ${formatValue(range.p90, range.unit, options)}`;
}

const ARROWS = { up: '↑', down: '↓', flat: '→' } as const;
const WORDS = { up: 'up', down: 'down', flat: 'no change' } as const;

/**
 * Text for a change, with an arrow and words so it never relies on color alone.
 * e.g. { arrow: "↑", text: "up 6.2% vs last month" }
 */
export function formatChange(change: MetricChange): {
  arrow: string;
  text: string;
  accessibilityLabel: string;
} {
  const amount = formatValue(Math.abs(change.value), change.unit, { compact: true });
  const text =
    change.direction === 'flat'
      ? `${WORDS.flat} ${change.period}`
      : `${WORDS[change.direction]} ${amount} ${change.period}`;
  return {
    arrow: ARROWS[change.direction],
    text,
    accessibilityLabel: `${text}, ${change.good ? 'good' : 'needs attention'}`,
  };
}

/** "Dec 4, 2026" */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** "just now", "5 minutes ago", "2 hours ago", "3 days ago", or a date. */
export function formatRelativeTime(iso: string, now: Date = new Date()): string {
  const seconds = Math.round((now.getTime() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  return formatDate(iso);
}
