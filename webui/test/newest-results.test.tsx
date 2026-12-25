import { describe, expect, it, vi } from "vitest";
import { ModuleWorkspace } from "@/components/module-page/module-workspace";
import type { ModuleInfo } from "@/lib/types/api";
import { renderPage } from "@/test/render";

const queries = vi.hoisted(() => [] as Array<{ queryKey: unknown[]; queryFn: () => Promise<unknown> }>);

vi.mock("next/navigation", () => ({}));
// Keep what the page asks for, so the test can send the request itself.
vi.mock("@tanstack/react-query", async (original) => {
    const real = await original<typeof import("@tanstack/react-query")>();
    return { ...real, useQuery: (options: never) => (queries.push(options), real.useQuery(options)) };
});

const gpio = { id: "gpio", name: "GPIO", category: "io" } as ModuleInfo;

describe("a module page", () => {
    it("asks for the newest results first, so a long run keeps its latest ones", async () => {
        const fetch = vi.fn(async (url: string) => new Response(JSON.stringify({ results: [], total: 0, url })));
        vi.stubGlobal("fetch", fetch);
        renderPage(<ModuleWorkspace module={gpio} />, [
            [["runs", "gpio"], { runs: [{ id: "r1", mode: "single_shot", status: "passed", selection: { modules: [{ module_id: "gpio" }] } }], total: 1 }],
        ]);

        await queries.find((q) => q.queryKey[0] === "run-results")!.queryFn();

        const asked = new URL(fetch.mock.calls[0][0]);
        expect(asked.pathname).toBe("/api/v1/runs/r1/results");
        expect(asked.searchParams.get("order")).toBe("desc");
        vi.unstubAllGlobals();
    });
});
