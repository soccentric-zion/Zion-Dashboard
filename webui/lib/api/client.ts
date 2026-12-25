import { getToken, setToken } from "@/lib/auth";

/**
 * The address the browser reaches the Server at: ZION_SERVER_URL as set when the
 * dashboard was started (app/layout.tsx puts it on the page), else the host of
 * the page, port 8080.
 */
export function serverUrl(): string {
  const inBrowser = typeof document !== "undefined";
  const set = inBrowser ? document.documentElement.dataset.serverUrl : process.env.ZION_SERVER_URL;
  if (set) return set.replace(/\/$/, "");
  return inBrowser ? `${window.location.protocol}//${window.location.hostname}:8080` : "http://localhost:8080";
}

export function apiUrl(path: string): string {
  return `${serverUrl()}${path}`;
}

export async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const response = await fetch(apiUrl(path), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    // The login ran out: forget it, which brings up the login page.
    if (response.status === 401 && token && token === getToken()) setToken("");
    const body = await response.text();
    throw new Error(`API ${response.status}: ${body || response.statusText}`);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return (await response.json()) as T;
}
