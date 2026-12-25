import { describe, expect, it, vi } from "vitest";
import { ModuleWorkspace } from "@/components/module-page/module-workspace";
import type { ModuleInfo } from "@/lib/types/api";
import { renderPage } from "@/test/render";

vi.mock("next/navigation", () => ({}));

const gpio = { id: "gpio", name: "GPIO", category: "io" } as ModuleInfo;
const testId = "testGpioout1";
const result = (id: string, timestamp: string, error: string) => ({
    id, run_id: "r1", module_id: "gpio", test_id: testId, status: "FAIL", timestamp,
    error_message: error, sequence: 1, duration_ns: 1, metrics: {}, monitoring: {}, event: {},
});

describe("an expanded test row", () => {
    it("shows the newest sample, however the server orders them", () => {
        const html = renderPage(<ModuleWorkspace module={gpio} openTestId={testId} />, [
            [["runs", "gpio"], { runs: [{ id: "r1", mode: "single_shot", status: "failed", selection: { modules: [{ module_id: "gpio" }] } }], total: 1 }],
            // The server answers oldest first.
            [["run-results", "r1", "gpio"], { results: [
                result("a", "2026-01-01 10:00:00+00", "first sample"),
                result("b", "2026-01-01 10:00:09+00", "last sample"),
            ], total: 2 }],
        ]);
        expect(html).toContain("last sample");
        expect(html).not.toContain("first sample");
    });
});
