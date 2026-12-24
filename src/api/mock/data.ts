/**
 * Mock data for two made-up sample companies. Stands in for forecast-engine
 * until Task 3.1. The arithmetic here only fakes what the server would send;
 * the app itself never computes figures.
 */
import type {
  Connection,
  Forecast,
  ForecastHorizon,
  ForecastPoint,
  Overview,
  QueryResult,
  SavedIdea,
  TenantConfig,
  User,
} from '@/types';

export type MockCompany = {
  config: TenantConfig;
  user: User;
  overview: Overview;
  cashToday: number;
  monthlyDrift: number;
  safetyLine: number | null;
  connections: Connection[];
  savedIdeas: SavedIdea[];
  answers: QueryResult[];
};

const AS_OF = '2026-12-04T14:00:00Z';

export const harbor: MockCompany = {
  config: {
    id: 'tenant_harbor',
    name: 'Harbor & Pine',
    accentColor: '#2f6f8f',
    vocabulary: {
      cash: 'Cash in the bank',
      revenue: 'Sales this month',
      grossMargin: 'Gross margin',
      receivables: 'Owed to you',
      payables: 'You owe',
    },
    headlineMetrics: ['revenue', 'grossMargin', 'receivables', 'payables'],
    panels: ['cash', 'metrics', 'nextSteps'],
    starterQuestions: [
      'What if we hire one more person in February?',
      'Can we afford a $40K equipment purchase?',
      'What happens if sales drop 10%?',
      'When could cash get tight?',
    ],
    features: { inventoryPanel: false },
  },
  user: { id: 'user_dana', firstName: 'Dana', email: 'dana@harborpine.example' },
  cashToday: 184_200,
  monthlyDrift: 4_900,
  safetyLine: 60_000,
  overview: {
    asOf: AS_OF,
    cash: {
      today: 184_200,
      range: { p10: 151_000, p50: 199_000, p90: 238_000, unit: 'usd' },
      horizonLabel: 'in 3 months',
    },
    metrics: [
      {
        id: 'revenue',
        label: 'Revenue this month',
        value: 96_400,
        unit: 'usd',
        change: { value: 6.2, unit: 'percent', direction: 'up', good: true, period: 'vs last month' },
      },
      {
        id: 'grossMargin',
        label: 'Gross margin',
        value: 41.5,
        unit: 'percent',
        change: { value: 1.3, unit: 'percent', direction: 'down', good: false, period: 'vs last month' },
      },
      {
        id: 'receivables',
        label: 'Receivables',
        value: 52_300,
        unit: 'usd',
        change: { value: 4_100, unit: 'usd', direction: 'up', good: false, period: 'vs last month' },
      },
      { id: 'payables', label: 'Payables', value: 38_900, unit: 'usd' },
      { id: 'breakeven', label: 'Monthly breakeven sales', value: 71_000, unit: 'usd' },
    ],
    nextSteps: [
      {
        id: 'ns_hire',
        title: 'Check the February hire',
        detail: 'See how one more person changes cash through spring.',
        action: { type: 'ask', question: 'What if we hire one more person in February?' },
      },
      {
        id: 'ns_saved',
        title: 'Revisit the showroom idea',
        detail: 'You saved this two weeks ago.',
        action: { type: 'saved', savedIdeaId: 'idea_h1' },
      },
    ],
  },
  connections: [
    {
      id: 'conn_h_qb',
      system: 'quickbooks',
      name: 'QuickBooks Online',
      status: 'connected',
      lastSync: '2026-12-04T12:10:00Z',
    },
  ],
  savedIdeas: [
    {
      id: 'idea_h1',
      title: 'Open a second showroom in April',
      question: 'What if we open a second showroom in April?',
      createdAt: '2026-11-20T16:30:00Z',
      result: {
        answer:
          'You could likely afford it, but cash would dip close to your safety line in June before the new showroom pays off.',
        range: { p10: 58_000, p50: 92_000, p90: 131_000, unit: 'usd' },
        rangeLabel: 'Cash at the end of June',
        assumptions: [
          'Rent of $6,500 a month starting April',
          'Two new staff at current pay',
          'Sales at the new showroom ramp up over 4 months',
        ],
      },
    },
    {
      id: 'idea_h2',
      title: 'Raise prices 5% in January',
      question: 'What if we raise prices 5% in January?',
      createdAt: '2026-11-12T10:05:00Z',
      result: {
        answer: 'Most likely cash ends March about $21K higher, even if a few customers buy less.',
        range: { p10: 203_000, p50: 221_000, p90: 247_000, unit: 'usd' },
        rangeLabel: 'Cash at the end of March',
        assumptions: ['Sales volume drops 2%', 'Costs stay the same'],
      },
    },
  ],
  answers: [
    {
      answer:
        'Yes, most likely. Cash stays above your safety line, but the likely range gets close to it in late spring.',
      range: { p10: 71_000, p50: 128_000, p90: 176_000, unit: 'usd' },
      rangeLabel: 'Cash at the end of May',
      assumptions: [
        'Pay and taxes for one person: $5,800 a month',
        'Starts February 1',
        'Sales follow the last 12 months',
      ],
    },
  ],
};

export const mesa: MockCompany = {
  config: {
    id: 'tenant_mesa',
    name: 'Mesa Coffee Roasters',
    accentColor: '#b5542c',
    vocabulary: {
      cash: 'Cash on hand',
      revenue: 'Monthly sales',
      runwayDays: 'Days of cash',
      grossMargin: 'Margin per bag',
    },
    headlineMetrics: ['revenue', 'grossMargin', 'runwayDays'],
    panels: ['cash', 'metrics', 'nextSteps'],
    starterQuestions: [
      'What if green coffee prices rise 15%?',
      'Can we add a wholesale account next month?',
      'When could cash get tight?',
    ],
    features: { inventoryPanel: true },
  },
  user: { id: 'user_sam', firstName: 'Sam', email: 'sam@mesacoffee.example' },
  cashToday: 63_800,
  monthlyDrift: -1_800,
  safetyLine: 25_000,
  overview: {
    asOf: AS_OF,
    cash: {
      today: 63_800,
      range: { p10: 39_000, p50: 58_500, p90: 77_000, unit: 'usd' },
      horizonLabel: 'in 3 months',
    },
    metrics: [
      {
        id: 'revenue',
        label: 'Revenue this month',
        value: 41_700,
        unit: 'usd',
        change: { value: 3.1, unit: 'percent', direction: 'down', good: false, period: 'vs last month' },
      },
      {
        id: 'grossMargin',
        label: 'Gross margin',
        value: 38.2,
        unit: 'percent',
        change: { value: 0, unit: 'percent', direction: 'flat', good: true, period: 'vs last month' },
      },
      {
        id: 'runwayDays',
        label: 'Runway',
        value: 96,
        unit: 'days',
        change: { value: 8, unit: 'days', direction: 'down', good: false, period: 'vs last month' },
      },
    ],
    nextSteps: [
      {
        id: 'ns_prices',
        title: 'Plan for coffee prices',
        detail: 'Green coffee costs have been rising.',
        action: { type: 'ask', question: 'What if green coffee prices rise 15%?' },
      },
      {
        id: 'ns_forecast',
        title: 'Look at the next 3 months',
        detail: 'See when cash is lowest.',
        action: { type: 'forecast' },
      },
    ],
  },
  connections: [
    {
      id: 'conn_m_qb',
      system: 'quickbooks',
      name: 'QuickBooks Online',
      status: 'needs_attention',
      lastSync: '2026-11-29T08:00:00Z',
      message: 'QuickBooks asked us to sign in again. Your numbers are from November 29.',
    },
  ],
  savedIdeas: [],
  answers: [
    {
      answer:
        'Cash most likely stays above $25K, but in a bad month it could dip below it around March.',
      range: { p10: 21_000, p50: 44_000, p90: 63_000, unit: 'usd' },
      rangeLabel: 'Cash at the end of March',
      assumptions: ['Green coffee is 55% of cost of goods', 'Prices to customers stay the same'],
    },
  ],
};

export const companies = [harbor, mesa];

const HORIZON_MONTHS: Record<ForecastHorizon, number> = { '3m': 3, '6m': 6, '12m': 12 };

function monthEnd(from: Date, monthsAhead: number): Date {
  return new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + monthsAhead + 1, 0));
}

export function mockForecast(company: MockCompany, horizon: ForecastHorizon): Forecast {
  const months = HORIZON_MONTHS[horizon];
  const start = new Date(AS_OF);
  const points: ForecastPoint[] = [];
  for (let m = 1; m <= months; m++) {
    const p50 = company.cashToday + company.monthlyDrift * m;
    const spread = company.cashToday * 0.04 * Math.sqrt(m);
    points.push({
      date: monthEnd(start, m).toISOString(),
      p10: Math.round(p50 - spread * 1.3),
      p50: Math.round(p50),
      p90: Math.round(p50 + spread),
    });
  }
  const last = points[points.length - 1];
  const lowest = points.reduce((min, p) => (p.p10 < min.p10 ? p : min), points[0]);
  const cashOut = company.monthlyDrift < 0 ? 18 : 2;
  return {
    horizon,
    asOf: AS_OF,
    unit: 'usd',
    today: company.cashToday,
    mostLikely: last.p50,
    safetyLine: company.safetyLine,
    points,
    stats: [
      { label: 'Lowest likely cash', value: lowest.p10, unit: 'usd', detail: 'in a bad stretch' },
      { label: 'Chance cash runs out', value: cashOut, unit: 'percent' },
    ],
    method: [
      'Starts from your QuickBooks balances as of today.',
      'Projects sales and costs from the last 24 months, including seasonal patterns.',
      'Runs 5,000 simulations. P50 is the middle result; P10 to P90 covers 8 in 10 outcomes.',
    ],
  };
}
