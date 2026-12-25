import { fetchJson } from "@/lib/api/client";
import { setToken } from "@/lib/auth";
import { plainResult } from "@/lib/measurements";
import type {
  ConfigsResponse,
  ConfigInfo,
  ExecutionMode,
  HealthResponse,
  LogsResponse,
  ModuleInfo,
  RetentionSettings,
  Run,
  RunResultsResponse,
  RunsResponse,
  TargetInfo,
} from "@/lib/types/api";

export async function login(username: string, password: string): Promise<void> {
  const data = await fetchJson<{ token: string }>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
  setToken(data.token);
}

export async function logout(): Promise<void> {
  try {
    await fetchJson("/api/v1/auth/logout", { method: "POST" });
  } finally {
    setToken(""); // log out here even when the server cannot be told
  }
}

export async function getHealth(): Promise<HealthResponse> {
  return fetchJson<HealthResponse>("/api/v1/health");
}

export async function getTarget(): Promise<TargetInfo> {
  return fetchJson<TargetInfo>("/api/v1/target");
}

export async function getModules(): Promise<ModuleInfo[]> {
  const data = await fetchJson<{ modules: ModuleInfo[] }>("/api/v1/modules");
  return data.modules;
}

export async function getModule(moduleId: string): Promise<ModuleInfo> {
  return fetchJson<ModuleInfo>(`/api/v1/modules/${moduleId}`);
}

export async function getConfigs(): Promise<ConfigsResponse> {
  return fetchJson<ConfigsResponse>("/api/v1/configs");
}

export async function createConfig(payload: {
  name: string;
  description: string;
  mode: ExecutionMode;
  common_config: Record<string, unknown>;
  modules: Array<Record<string, unknown>>;
}): Promise<ConfigInfo> {
  return fetchJson<ConfigInfo>("/api/v1/configs", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getRuns(params?: {
  mode?: string;
  status?: string;
  limit?: number;
  offset?: number;
}): Promise<RunsResponse> {
  const q = new URLSearchParams();
  if (params?.mode) q.set("mode", params.mode);
  if (params?.status) q.set("status", params.status);
  if (typeof params?.limit === "number") q.set("limit", String(params.limit));
  if (typeof params?.offset === "number") q.set("offset", String(params.offset));
  const suffix = q.toString() ? `?${q.toString()}` : "";
  return fetchJson<RunsResponse>(`/api/v1/runs${suffix}`);
}

export async function createRun(mode: ExecutionMode, configId = ""): Promise<Run> {
  return fetchJson<Run>("/api/v1/runs", {
    method: "POST",
    body: JSON.stringify({ config_id: configId, mode }),
  });
}

export async function getRun(runId: string): Promise<Run> {
  return fetchJson<Run>(`/api/v1/runs/${runId}`);
}

export async function cancelRun(runId: string): Promise<{ ok: boolean }> {
  return fetchJson<{ ok: boolean }>(`/api/v1/runs/${runId}/cancel`, {
    method: "POST",
  });
}

export async function getRunResults(
  runId: string,
  params?: { moduleId?: string; limit?: number; offset?: number; order?: "desc" },
): Promise<RunResultsResponse> {
  const q = new URLSearchParams();
  if (params?.moduleId) q.set("module_id", params.moduleId);
  if (typeof params?.limit === "number") q.set("limit", String(params.limit));
  if (typeof params?.offset === "number") q.set("offset", String(params.offset));
  if (params?.order) q.set("order", params.order);
  const suffix = q.toString() ? `?${q.toString()}` : "";
  const data = await fetchJson<RunResultsResponse>(`/api/v1/runs/${runId}/results${suffix}`);
  return { ...data, results: data.results.map(plainResult) };
}

export async function getGlobalLogs(params?: {
  source?: string;
  level?: string;
  runId?: string;
  query?: string;
  limit?: number;
}): Promise<LogsResponse> {
  const q = new URLSearchParams();
  if (params?.source) q.set("source", params.source);
  if (params?.level) q.set("level", params.level);
  if (params?.runId) q.set("run_id", params.runId);
  if (params?.query) q.set("query", params.query);
  if (typeof params?.limit === "number") q.set("limit", String(params.limit));
  const suffix = q.toString() ? `?${q.toString()}` : "";
  return fetchJson<LogsResponse>(`/api/v1/logs${suffix}`);
}

export async function getRetentionSettings(): Promise<RetentionSettings> {
  return fetchJson<RetentionSettings>("/api/v1/settings/retention");
}

export async function updateRetentionSettings(
  payload: Partial<RetentionSettings>,
): Promise<RetentionSettings> {
  return fetchJson<RetentionSettings>("/api/v1/settings/retention", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}
