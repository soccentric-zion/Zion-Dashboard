import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LoginPage from "@/app/login/page";
import WorkspaceLayout from "@/app/(workspace)/layout";
import { getRuns, login, logout } from "@/lib/api";
import { getToken, setToken } from "@/lib/auth";
import { openSse } from "@/lib/sse";
import { renderPage } from "@/test/render";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: () => {} }), usePathname: () => "/dashboard" }));

const values = new Map<string, string>();
const requests: Array<{ url: string; auth?: string }> = [];
let answer: () => Response;

beforeEach(() => {
    values.clear();
    requests.length = 0;
    vi.stubGlobal("window", {
        localStorage: {
            getItem: (k: string) => values.get(k) ?? null,
            setItem: (k: string, v: string) => void values.set(k, v),
            removeItem: (k: string) => void values.delete(k),
        },
    });
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
        requests.push({ url, auth: (init?.headers as Record<string, string>)?.Authorization });
        return answer();
    });
});
afterEach(() => vi.unstubAllGlobals());

const json = (body: unknown, status = 200) => () => new Response(JSON.stringify(body), { status });

describe("login", () => {
    it("asks for a user name and password", () => {
        const html = renderPage(<LoginPage />);
        expect(html).toContain('type="password"');
        expect(html).toContain("Log in");
    });

    it("shows no workspace page before the token is known", () => {
        expect(renderToStaticMarkup(<WorkspaceLayout>secret</WorkspaceLayout>)).toBe("");
    });

    it("keeps the token and sends it with every call and stream", async () => {
        answer = json({ token: "t0ken", username: "admin" });
        await login("admin", "password-1");
        expect(requests[0].url).toContain("/api/v1/auth/login");

        answer = json({ runs: [], total: 0 });
        await getRuns();
        expect(requests[1].auth).toBe("Bearer t0ken");

        const opened: string[] = [];
        vi.stubGlobal("EventSource", class {
            constructor(url: string) { opened.push(url); }
            addEventListener() {}
        });
        openSse("/api/v1/runs/r1/stream");
        expect(opened[0]).toMatch(/\/stream\?access_token=t0ken$/);
    });

    it("forgets the token on 401 and on logout", async () => {
        setToken("old");
        answer = json({ error: "no" }, 401);
        await expect(getRuns()).rejects.toThrow("API 401");
        expect(getToken()).toBe("");

        setToken("new");
        answer = json({ ok: true });
        await logout();
        expect(requests.at(-1)).toMatchObject({ auth: "Bearer new" });
        expect(getToken()).toBe("");
    });
});
