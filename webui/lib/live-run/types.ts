/**
 * The events of `GET /api/v1/runs/{run_id}/stream`, as described in
 * Zion-Server/docs:
 *   - `run.start`    : { run: Run, modules: string[] }, repeated when the status changes
 *   - `result`       : one result, with its fields at the top level
 *   - `run.complete` : { run: Run, total: number }
 *
 * On every connect the server replays run.start and the stored results, so the
 * reducer keeps one result per id.
 */

export type RunStatus =
  | "queued"
  | "running"
  | "paused"
  | "completed"
  | "failed"
  | "cancelled"
  | "rejected"
  | "unspecified"
  | string;

export interface LiveRun {
  id: string;
  name: string;
  mode: string;
  status: RunStatus;
  board_id: string | null;
  started_at: string | null;
  ended_at: string | null;
  created_at: string | null;
  error_message: string;
}

export interface LiveResult {
  id: string;
  run_id: string;
  module_id: string;
  module_version: string;
  test_id: string;
  name: string;
  sequence: number;
  timestamp: string | null;
  duration_ns: number;
  status: string; // uppercase: PASS | FAIL | ERROR | TIMEOUT | ABORTED | SKIPPED
  severity: string;
  mode: string;
  error_message: string;
  reason: Record<string, unknown>;
  metrics: Record<string, unknown>;
  monitoring: Record<string, unknown>;
  event: Record<string, unknown>;
  parent_id: string | null;
}

export interface RunStartEvent {
  type: "run.start";
  run: LiveRun;
  modules: string[];
}

export type ResultEvent = {
  type: "result";
  // All LiveResult fields are spread at the top level of the payload.
} & LiveResult;

export interface RunCompleteEvent {
  type: "run.complete";
  run: LiveRun;
  total: number;
}

export type LiveRunEvent =
  | RunStartEvent
  | ResultEvent
  | RunCompleteEvent;

export type ModuleState = "pending" | "running" | "done";

export interface LiveRunState {
  run: LiveRun | null;
  modules: Record<string, ModuleState>;
  moduleOrder: string[];
  results: LiveResult[];
  /** High-water mark of result ids — a reconnect replays already-seen rows,
   *  which the reducer drops to avoid duplication. */
  seenResultIds: Set<string>;
  terminal: boolean;
  terminalStatus: RunStatus | null;
  lastEventSeq: number;
}

export const TERMINAL_RUN_STATUSES: ReadonlySet<string> = new Set([
  "completed",
  "failed",
  "cancelled",
  "rejected",
]);

export function isTerminalRunStatus(status: string | null | undefined): boolean {
  if (!status) return false;
  return TERMINAL_RUN_STATUSES.has(status.toLowerCase());
}