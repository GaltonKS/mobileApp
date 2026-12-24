/**
 * Shared types: the contract between the app and forecast-engine.
 *
 * Every number in these types is computed on the server. The app only formats
 * and displays them. Don't change these in a feature task; put needed changes
 * under "Notes for shared files" in the PR.
 */

/** ISO 8601 date-time string, e.g. "2026-12-04T17:00:00Z". */
export type IsoDateTime = string;

export type Unit = 'usd' | 'percent' | 'days' | 'count';

/** A likely range. p10 to p90 is the "likely range", p50 is "most likely". */
export type Range = {
  p10: number;
  p50: number;
  p90: number;
  unit: Unit;
};

// ---- Auth ---------------------------------------------------------------

export type User = {
  id: string;
  firstName: string;
  email: string;
};

export type Session = {
  token: string;
  user: User;
  tenantId: string;
  expiresAt: IsoDateTime;
};

// ---- Tenant (company) config -------------------------------------------

/** Words a company uses for things, e.g. { cash: "Cash in the bank" }. */
export type Vocabulary = Record<string, string>;

export type PanelId = 'cash' | 'metrics' | 'nextSteps';

export type TenantConfig = {
  id: string;
  name: string;
  /** Company brand color for small accents only. null = use gold. */
  accentColor: string | null;
  vocabulary: Vocabulary;
  /** Metric ids to show on Overview, in order. The app shows at most four. */
  headlineMetrics: string[];
  /** Overview panels to show, in order. */
  panels: PanelId[];
  /** Starter questions on the Ask screen. */
  starterQuestions: string[];
  /** Per-company feature flags. Missing = off. */
  features: Record<string, boolean>;
};

// ---- Overview and metrics ----------------------------------------------

export type ChangeDirection = 'up' | 'down' | 'flat';

export type MetricChange = {
  value: number;
  unit: Unit;
  direction: ChangeDirection;
  /** Whether this change is good for the business. Decided by the server. */
  good: boolean;
  /** Plain words for the comparison period, e.g. "vs last month". */
  period: string;
};

export type Metric = {
  id: string;
  /** Default label. Prefer the tenant's vocabulary[id] when present. */
  label: string;
  value: number;
  unit: Unit;
  change?: MetricChange;
  range?: Range;
};

export type NextStepAction =
  | { type: 'ask'; question: string }
  | { type: 'saved'; savedIdeaId: string }
  | { type: 'forecast' };

export type NextStep = {
  id: string;
  title: string;
  detail: string;
  action: NextStepAction;
};

export type CashSummary = {
  today: number;
  /** Likely cash at the end of the horizon. */
  range: Range;
  /** Plain words, e.g. "in 3 months". */
  horizonLabel: string;
};

export type Overview = {
  asOf: IsoDateTime;
  cash: CashSummary;
  metrics: Metric[];
  nextSteps: NextStep[];
};

// ---- Forecast detail ---------------------------------------------------

export type ForecastHorizon = '3m' | '6m' | '12m';

export type ForecastPoint = {
  date: IsoDateTime;
  p10: number;
  p50: number;
  p90: number;
};

export type StatTile = {
  label: string;
  value: number;
  unit: Unit;
  detail?: string;
};

export type Forecast = {
  horizon: ForecastHorizon;
  asOf: IsoDateTime;
  unit: Unit;
  today: number;
  mostLikely: number;
  /** Minimum cash the company wants to keep. null = not set. */
  safetyLine: number | null;
  points: ForecastPoint[];
  stats: StatTile[];
  /** Short plain-language lines for "How this is worked out". */
  method: string[];
};

// ---- Ask (Galton) ------------------------------------------------------

export type QueryResult = {
  /** Plain-language answer, shown first. */
  answer: string;
  range: Range;
  /** Plain words for what the range measures, e.g. "Cash at end of March". */
  rangeLabel: string;
  assumptions: string[];
};

export type QueryJobStatus = 'queued' | 'running' | 'done' | 'failed';

export type QueryJob = {
  id: string;
  status: QueryJobStatus;
  question: string;
  createdAt: IsoDateTime;
  /** Present when status is "done". */
  result?: QueryResult;
  /** Plain-language error, present when status is "failed". */
  error?: string;
};

// ---- Saved ideas -------------------------------------------------------

export type SavedIdea = {
  id: string;
  title: string;
  question: string;
  createdAt: IsoDateTime;
  result: QueryResult;
};

export type SaveIdeaInput = {
  /** Finished query job. The server copies the question and result from it. */
  jobId: string;
  /** Defaults to the question when omitted. */
  title?: string;
};

// ---- Systems (connections) ---------------------------------------------

export type ConnectionStatus = 'connected' | 'syncing' | 'needs_attention' | 'not_connected';

export type Connection = {
  id: string;
  system: 'quickbooks' | 'csv';
  /** Display name, e.g. "QuickBooks Online". */
  name: string;
  status: ConnectionStatus;
  lastSync: IsoDateTime | null;
  /** Plain-language note from the server, e.g. what needs attention. */
  message?: string;
};

// ---- Usage logging -----------------------------------------------------

export type UsageEventName =
  | 'app_opened'
  | 'signed_in'
  | 'signed_out'
  | 'screen_viewed'
  | 'question_asked'
  | 'answer_shown'
  | 'idea_saved'
  | 'saved_idea_opened'
  | 'forecast_viewed';

/** Never put financial figures, tokens or personal data in props. */
export type UsageEvent = {
  name: UsageEventName;
  at: IsoDateTime;
  props?: Record<string, string | number | boolean>;
};
