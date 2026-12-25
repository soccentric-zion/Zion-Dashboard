import { describe, expect, it, vi } from "vitest";
import { ModuleWorkspace } from "@/components/module-page/module-workspace";
import { runsForModule } from "@/lib/module-runs";
import type { ModuleInfo, Run } from "@/lib/types/api";
import { renderPage } from "@/test/render";

vi.mock("next/navigation", () => ({}));

const run = (id: string, moduleId: string, mode = "single_shot") =>
    ({ id, mode, status: "completed", created_at: "2026-01-01T10:00:00Z", selection: { modules: [{ module_id: moduleId }] } }) as Run;

const gpio = { id: "gpio", name: "GPIO", category: "io" } as ModuleInfo;
const page = (runs: Run[]) => renderPage(<ModuleWorkspace module={gpio} />, [[["runs", "gpio"], { runs, total: runs.length }]]);

describe("previous runs on a module page", () => {
    it("ignores runs of other modules", () => {
        expect(page([run("a", "cpu")])).toContain("Last run never");
        expect(page([run("b", "gpio")])).not.toContain("Last run never");
    });

    it("keeps this module's runs in the selected mode", () => {
        const runs = [run("a", "cpu"), run("b", "gpio"), run("c", "gpio", "event"), { id: "d" } as Run];
        expect(runsForModule(runs, "gpio", "single_shot").map((r) => r.id)).toEqual(["b"]);
    });
});
