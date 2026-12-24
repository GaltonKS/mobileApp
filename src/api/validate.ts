/**
 * Check that a JSON body matches the app's types. A mismatch is an error the
 * UI can show, never a crash from reading a missing field.
 */
import type {
  Connection,
  ConnectionStatus,
  Forecast,
  ForecastHorizon,
  ForecastPoint,
  Metric,
  MetricChange,
  NextStep,
  NextStepAction,
  Overview,
  QueryJob,
  QueryJobStatus,
  QueryResult,
  Range,
  SavedIdea,
  Session,
  StatTile,
  TenantConfig,
  Unit,
  User,
} from '@/types';

import { ApiError } from './errors';

const UNITS: Unit[] = ['usd', 'percent', 'days', 'count'];
const HORIZONS: ForecastHorizon[] = ['3m', '6m', '12m'];
const JOB_STATUSES: QueryJobStatus[] = ['queued', 'running', 'done', 'failed'];
const CONNECTION_STATUSES: ConnectionStatus[] = ['connected', 'syncing', 'needs_attention', 'not_connected'];
const PANELS = ['cash', 'metrics', 'nextSteps'] as const;
const DIRECTIONS = ['up', 'down', 'flat'] as const;

export const SHAPE_ERROR = "The server sent data the app couldn't read. Try again.";

function fail(): never {
  throw new ApiError(SHAPE_ERROR);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function str(value: unknown): string {
  if (typeof value !== 'string') fail();
  return value;
}

function num(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) fail();
  return value;
}

function bool(value: unknown): boolean {
  if (typeof value !== 'boolean') fail();
  return value;
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[]): T {
  if (typeof value !== 'string' || !allowed.includes(value as T)) fail();
  return value as T;
}

function arr<T>(value: unknown, item: (v: unknown) => T): T[] {
  if (!Array.isArray(value)) fail();
  return value.map(item);
}

function strMap(value: unknown): Record<string, string> {
  if (!isRecord(value)) fail();
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(value)) out[k] = str(v);
  return out;
}

function boolMap(value: unknown): Record<string, boolean> {
  if (!isRecord(value)) fail();
  const out: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(value)) out[k] = bool(v);
  return out;
}

function range(value: unknown): Range {
  if (!isRecord(value)) fail();
  return { p10: num(value.p10), p50: num(value.p50), p90: num(value.p90), unit: oneOf(value.unit, UNITS) };
}

function user(value: unknown): User {
  if (!isRecord(value)) fail();
  return { id: str(value.id), firstName: str(value.firstName), email: str(value.email) };
}

export function parseSession(value: unknown): Session {
  if (!isRecord(value)) fail();
  return {
    token: str(value.token),
    user: user(value.user),
    tenantId: str(value.tenantId),
    expiresAt: str(value.expiresAt),
  };
}

export function parseTenantConfig(value: unknown): TenantConfig {
  if (!isRecord(value)) fail();
  if (value.accentColor !== null && typeof value.accentColor !== 'string') fail();
  return {
    id: str(value.id),
    name: str(value.name),
    accentColor: value.accentColor,
    vocabulary: strMap(value.vocabulary),
    headlineMetrics: arr(value.headlineMetrics, str),
    panels: arr(value.panels, (p) => oneOf(p, PANELS)),
    starterQuestions: arr(value.starterQuestions, str),
    features: boolMap(value.features),
  };
}

function metricChange(value: unknown): MetricChange {
  if (!isRecord(value)) fail();
  return {
    value: num(value.value),
    unit: oneOf(value.unit, UNITS),
    direction: oneOf(value.direction, DIRECTIONS),
    good: bool(value.good),
    period: str(value.period),
  };
}

function metric(value: unknown): Metric {
  if (!isRecord(value)) fail();
  const out: Metric = {
    id: str(value.id),
    label: str(value.label),
    value: num(value.value),
    unit: oneOf(value.unit, UNITS),
  };
  if (value.change !== undefined) out.change = metricChange(value.change);
  if (value.range !== undefined) out.range = range(value.range);
  return out;
}

function nextStepAction(value: unknown): NextStepAction {
  if (!isRecord(value)) fail();
  if (value.type === 'ask') return { type: 'ask', question: str(value.question) };
  if (value.type === 'saved') return { type: 'saved', savedIdeaId: str(value.savedIdeaId) };
  if (value.type === 'forecast') return { type: 'forecast' };
  fail();
}

function nextStep(value: unknown): NextStep {
  if (!isRecord(value)) fail();
  return { id: str(value.id), title: str(value.title), detail: str(value.detail), action: nextStepAction(value.action) };
}

export function parseOverview(value: unknown): Overview {
  if (!isRecord(value) || !isRecord(value.cash)) fail();
  return {
    asOf: str(value.asOf),
    cash: { today: num(value.cash.today), range: range(value.cash.range), horizonLabel: str(value.cash.horizonLabel) },
    metrics: arr(value.metrics, metric),
    nextSteps: arr(value.nextSteps, nextStep),
  };
}

function point(value: unknown): ForecastPoint {
  if (!isRecord(value)) fail();
  return { date: str(value.date), p10: num(value.p10), p50: num(value.p50), p90: num(value.p90) };
}

function stat(value: unknown): StatTile {
  if (!isRecord(value)) fail();
  const out: StatTile = { label: str(value.label), value: num(value.value), unit: oneOf(value.unit, UNITS) };
  if (value.detail !== undefined) out.detail = str(value.detail);
  return out;
}

export function parseForecast(value: unknown): Forecast {
  if (!isRecord(value)) fail();
  if (value.safetyLine !== null && typeof value.safetyLine !== 'number') fail();
  return {
    horizon: oneOf(value.horizon, HORIZONS),
    asOf: str(value.asOf),
    unit: oneOf(value.unit, UNITS),
    today: num(value.today),
    mostLikely: num(value.mostLikely),
    safetyLine: value.safetyLine,
    points: arr(value.points, point),
    stats: arr(value.stats, stat),
    method: arr(value.method, str),
  };
}

function queryResult(value: unknown): QueryResult {
  if (!isRecord(value)) fail();
  return {
    answer: str(value.answer),
    range: range(value.range),
    rangeLabel: str(value.rangeLabel),
    assumptions: arr(value.assumptions, str),
  };
}

export function parseQueryJob(value: unknown): QueryJob {
  if (!isRecord(value)) fail();
  const out: QueryJob = {
    id: str(value.id),
    status: oneOf(value.status, JOB_STATUSES),
    question: str(value.question),
    createdAt: str(value.createdAt),
  };
  if (value.result !== undefined) out.result = queryResult(value.result);
  if (value.error !== undefined) out.error = str(value.error);
  return out;
}

export function parseSavedIdea(value: unknown): SavedIdea {
  if (!isRecord(value)) fail();
  return {
    id: str(value.id),
    title: str(value.title),
    question: str(value.question),
    createdAt: str(value.createdAt),
    result: queryResult(value.result),
  };
}

export function parseSavedIdeas(value: unknown): SavedIdea[] {
  return arr(value, parseSavedIdea);
}

function connection(value: unknown): Connection {
  if (!isRecord(value)) fail();
  if (value.lastSync !== null && typeof value.lastSync !== 'string') fail();
  if (value.system !== 'quickbooks' && value.system !== 'csv') fail();
  const out: Connection = {
    id: str(value.id),
    system: value.system,
    name: str(value.name),
    status: oneOf(value.status, CONNECTION_STATUSES),
    lastSync: value.lastSync,
  };
  if (value.message !== undefined) out.message = str(value.message);
  return out;
}

export function parseConnections(value: unknown): Connection[] {
  return arr(value, connection);
}

/** FastAPI errors are `{ detail: string }` or a validation list. */
export function detailFromBody(value: unknown): string | null {
  if (!isRecord(value)) return null;
  if (typeof value.detail === 'string' && value.detail.trim()) return value.detail;
  return null;
}
