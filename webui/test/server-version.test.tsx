import { describe, expect, it, vi } from "vitest";
import DashboardPage from "@/app/(workspace)/dashboard/page";
import { renderPage } from "@/test/render";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));

describe("server version card", () => {
    it("shows the version the server reports", () => {
        const html = renderPage(<DashboardPage />, [[["health"], { status: "ok", version: "7.8.9" }]]);
        expect(html).toMatch(/Server version<\/p>.*?<\/svg>7\.8\.9</);
    });
});
