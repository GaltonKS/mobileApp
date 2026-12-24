/** Recorded forecast-engine mobile stub responses, camelCase as the API sends them. */

export const session = {
  token: 'fes_test_token',
  user: { id: 'user_dana', firstName: 'Dana', email: 'dana@harborpine.example' },
  tenantId: 'tenant_harbor',
  expiresAt: '2027-01-23T00:00:00Z',
};

export const config = {
  id: 'tenant_harbor',
  name: 'Harbor & Pine',
  accentColor: null,
  vocabulary: {},
  headlineMetrics: ['revenue', 'grossMargin', 'receivables', 'payables'],
  panels: ['cash', 'metrics', 'nextSteps'],
  starterQuestions: [
    'What happens to cash if sales drop 10%?',
    'Can we afford to hire someone next quarter?',
    'When could cash get tight?',
  ],
  features: {},
};

export const overview = {
  asOf: '2026-11-30T00:00:00Z',
  cash: {
    today: 182000,
    range: { p10: 140000, p50: 155000, p90: 170000, unit: 'usd' },
    horizonLabel: 'in 3 months',
  },
  metrics: [
    {
      id: 'revenue',
      label: 'Revenue',
      value: 96400,
      unit: 'usd',
      change: { value: 4.2, unit: 'percent', direction: 'up', good: true, period: 'vs last month' },
    },
  ],
  nextSteps: [
    {
      id: 'forecast',
      title: 'See your cash forecast',
      detail: 'The likely range for the next 3 months.',
      action: { type: 'forecast' },
    },
  ],
};

export const forecast = {
  horizon: '3m',
  asOf: '2026-11-30T00:00:00Z',
  unit: 'usd',
  today: 182000,
  mostLikely: 155000,
  safetyLine: 50000,
  points: [
    { date: '2026-12-31T00:00:00Z', p10: 160000, p50: 173000, p90: 186000 },
    { date: '2027-01-31T00:00:00Z', p10: 150000, p50: 164000, p90: 178000 },
    { date: '2027-02-28T00:00:00Z', p10: 140000, p50: 155000, p90: 170000 },
  ],
  stats: [
    { label: 'Lowest likely cash', value: 140000, unit: 'usd', detail: 'February 2027' },
    { label: 'Chance cash runs out', value: 2, unit: 'percent' },
  ],
  method: ['Revenue follows its recent trend and seasonal pattern.', 'Ran 2,000 simulations to get the likely range.'],
};

export const queryJobQueued = {
  id: 'job_1',
  status: 'queued',
  question: 'What if we hire two people in January?',
  createdAt: '2026-12-04T17:00:00Z',
};

export const queryJobDone = {
  ...queryJobQueued,
  status: 'done',
  result: {
    answer: 'Cash most likely ends February 2027 at $128K (likely range $96K to $161K).',
    range: { p10: 96000, p50: 128000, p90: 161000, unit: 'usd' },
    rangeLabel: 'Cash at the end of February 2027',
    assumptions: ['Two new hires start in January at $6,750 a month each.'],
  },
};

export const savedIdea = {
  id: 'idea_1',
  title: 'What if we hire two people in January?',
  question: 'What if we hire two people in January?',
  createdAt: '2026-11-30T00:00:00Z',
  result: queryJobDone.result,
};

export const connections = [
  { id: 'csv', system: 'csv', name: 'Uploaded files', status: 'connected', lastSync: '2026-11-30T00:00:00Z' },
];
