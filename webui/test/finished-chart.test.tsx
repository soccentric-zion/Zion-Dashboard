import { afterEach, describe, expect, it, vi } from "vitest";
import { ModuleWorkspace } from "@/components/module-page/module-workspace";
import type { ModuleInfo } from "@/lib/types/api";
import { renderPage } from "@/test/render";

vi.mock("next/navigation", () => ({}));
afterEach(() => vi.unstubAllGlobals());

const gpio = { id: "gpio", name: "GPIO", category: "io" } as ModuleInfo;
const testId = "testGpioout1";

describe("the chart of a finished run", () => {
    it("still shows samples older than a minute", () => {
        vi.stubGlobal("window", {
            localStorage: { getItem: (key: string) => (key === "zion.prefs.defaultMode" ? '"monitoring"' : null) },
        });
        const html = renderPage(<ModuleWorkspace module={gpio} openTestId={testId} />, [
            [["runs", "gpio"], { runs: [{ id: "r1", mode: "monitoring", status: "completed", selection: { modules: [{ module_id: "gpio" }] } }], total: 1 }],
            [["run-results", "r1", "gpio"], { results: [{
                id: "a", run_id: "r1", module_id: "gpio", test_id: testId, status: "PASS",
                timestamp: "2020-01-01T00:00:00Z", monitoring: { volts: 3.3 }, metrics: {}, event: {},
            }], total: 1 }],
        ]);
        expect(html).toContain("volts");
        expect(html).toContain("recharts-responsive-container");
        expect(html).not.toContain("No numeric samples");
    });
});
