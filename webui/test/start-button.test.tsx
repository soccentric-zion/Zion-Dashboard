import { describe, expect, it, vi } from "vitest";
import { AppShell } from "@/components/chrome/app-shell";
import { FALLBACK_MODULES } from "@/lib/modules/catalog";
import { planRun } from "@/lib/run-plan";
import { renderPage } from "@/test/render";

const route = { pathname: "/logs" };
vi.mock("next/navigation", () => ({
    usePathname: () => route.pathname,
    useRouter: () => ({ replace: () => {} }),
}));

const startButton = (pathname: string) => {
    route.pathname = pathname;
    const html = renderPage(<AppShell>page</AppShell>, [
        [["health"], { status: "ok" }],
        [["modules"], FALLBACK_MODULES],
    ]);
    return html.match(/<button[^>]*><span>Start<\/span>/)![0];
};

const storage = (values: Record<string, string>) => ({ getItem: (key: string) => values[key] ?? null });
const some = FALLBACK_MODULES.filter((m) => m.id === "gpio" || m.id === "cpu");
const plan = (values: Record<string, string>, pathname = "/dashboard") =>
    planRun({ pathname, mode: "single_shot", selection: null, modules: some, storage: storage(values) });

describe("start button", () => {
    it("is off where there is nothing to start", () => {
        vi.stubGlobal("window", undefined);
        expect(startButton("/logs")).toContain('disabled=""');
        expect(startButton("/modules/gpio")).toContain('disabled=""');
    });

    it("runs every switched-on module from the dashboard and the module list", () => {
        expect(plan({}).modules.map((m) => m.moduleId).sort()).toEqual(["cpu", "gpio"]);
        expect(plan({ "zion.module-enabled.cpu": "false" }, "/modules").modules.map((m) => m.moduleId)).toEqual(["gpio"]);
    });

    it("leaves out switched-off tests", () => {
        const [first, ...rest] = plan({}).modules.find((m) => m.moduleId === "gpio")!.enabledTestNames;
        const chosen = plan({ "zion.module-tests.gpio": JSON.stringify({ [first]: { enabled: false } }) });
        expect(chosen.modules.find((m) => m.moduleId === "gpio")!.enabledTestNames).toEqual(rest);
    });

    it("says why when every module is off", () => {
        expect(plan({ "zion.module-enabled.cpu": "false", "zion.module-enabled.gpio": "false" }).blocked).toBeTruthy();
    });
});
