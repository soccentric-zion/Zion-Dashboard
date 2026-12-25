import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import ModulesPage from "@/app/(workspace)/modules/page";
import { OneShotVerdict } from "@/components/module-page/one-shot-verdict";
import { verdictOf } from "@/lib/results";
import type { TestResult } from "@/lib/types/api";
import { renderPage } from "@/test/render";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams() }));

const result = (status: string) =>
    ({ id: status, module_id: "gpio", status, timestamp: "2026-01-01T00:00:00Z", duration_ns: 1 }) as TestResult;

const modulesPage = (...statuses: string[]) =>
    renderPage(<ModulesPage />, [
        [["modules"], [{ id: "gpio", name: "GPIO", category: "io" }]],
        [["runs", "modules-index"], { runs: [{ id: "r1", status: "completed" }], total: 1 }],
        [["run-results-all", "r1"], { results: statuses.map(result), total: statuses.length }],
    ]);

describe("skipped tests", () => {
    it("does not call an all-skipped module passed", () => {
        const html = modulesPage("SKIPPED", "SKIPPED");
        expect(html).toContain("Tests skipped");
        expect(html).not.toContain("Test passed");
    });

    it("still reports passed and failed modules", () => {
        expect(modulesPage("PASS", "SKIPPED")).toContain("Test passed");
        expect(modulesPage("PASS", "TIMEOUT")).toContain("Test failed");
    });

    it("does not show a skipped one-shot in red", () => {
        const html = renderToStaticMarkup(<OneShotVerdict result={result("SKIPPED")} />);
        expect(html).toContain("Skipped");
        expect(html).not.toContain("destructive");
    });

    it("needs one pass for a pass", () => {
        expect(verdictOf(["SKIPPED"])).toBe("skipped");
        expect(verdictOf(["SKIPPED", "PASS"])).toBe("passed");
        expect(verdictOf(["PASS", "ERROR"])).toBe("failed");
    });
});
