import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import RootLayout, { dynamic } from "@/app/layout";
import { apiUrl } from "@/lib/api/client";

vi.mock("next/font/google", () => ({ Geist: () => ({}), Geist_Mono: () => ({}) }));
vi.mock("@/app/providers", () => ({ Providers: () => null }));

/** Pretend to be a browser showing a page the server rendered. */
function browser(page: string, serverUrl?: string) {
    vi.stubGlobal("window", { location: new URL(page) });
    vi.stubGlobal("document", { documentElement: { dataset: { serverUrl } } });
}

afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
});

describe("the server address", () => {
    it("is by default the host of the page, port 8080", () => {
        browser("http://10.0.0.7:3010/settings");
        expect(apiUrl("/api/v1/runs")).toBe("http://10.0.0.7:8080/api/v1/runs");
    });

    it("is the one the dashboard was started with", () => {
        browser("http://10.0.0.7:3010/", "https://zion.example.test:9000/");
        expect(apiUrl("/health")).toBe("https://zion.example.test:9000/health");
    });

    it("is put into each page when it is served, not when it is built", () => {
        vi.stubEnv("ZION_SERVER_URL", "http://zion.example.test:8080");
        const html = renderToStaticMarkup(<RootLayout>{null}</RootLayout>);
        expect(html).toContain('data-server-url="http://zion.example.test:8080"');
        expect(dynamic).toBe("force-dynamic");
    });
});
