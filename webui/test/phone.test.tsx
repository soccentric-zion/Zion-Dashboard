import { describe, expect, it, vi } from "vitest";
import DashboardPage from "@/app/(workspace)/dashboard/page";
import { AppShell } from "@/components/chrome/app-shell";
import { renderPage } from "@/test/render";

vi.mock("next/navigation", () => ({
    usePathname: () => "/dashboard",
    useRouter: () => ({ replace: () => {}, push: () => {} }),
}));

// There is no layout engine here, so this pins the rules for narrow screens.
describe("on a phone", () => {
    const html = renderPage(<AppShell>page</AppShell>);

    it("gives the page the whole width instead of showing the sidebar", () => {
        expect(html).toMatch(/<aside class="[^"]*hidden [^"]*md:block/);
        expect(html).toMatch(/<main class="[^"]*min-w-0/);
    });

    it("does not let a wide table stretch the dashboard", () => {
        // A grid column without grid-cols-* grows to its widest content.
        expect(renderPage(<DashboardPage />)).toContain("grid grid-cols-1 gap-4 xl:grid-cols-[1.4fr_0.9fr]");
        expect(renderPage(<DashboardPage />)).toContain("flex flex-wrap gap-2");
    });

    it("lets the tall header scroll away", () => {
        expect(html).toMatch(/<header class="[^"]*md:sticky/);
        expect(html).not.toMatch(/<header class="sticky/);
    });
});
