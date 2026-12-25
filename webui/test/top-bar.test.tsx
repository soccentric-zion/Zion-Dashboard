import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { TopBar } from "@/components/chrome/top-bar";
import { renderPage } from "@/test/render";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard" }));

// There is no layout engine here, so this pins the rules that keep the button on screen.
describe("top bar", () => {
    const html = renderPage(<TopBar mode="single_shot" setMode={() => {}} isRunning={false} runningSince={null} onStartStop={() => {}} />);

    it("gives the links their own row until the window is wide enough for one", () => {
        expect(html).toMatch(/<nav class="hidden [^"]*2xl:flex" aria-label="Primary navigation"/);
        expect(html).toMatch(/<nav class="[^"]*2xl:hidden" aria-label="Mobile navigation"/);
        // The sidebar sits below the header, so its height changes at the same width.
        const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
        expect(css).toContain("@media (min-width: 96rem)");
    });

    it("lets the controls wrap instead of running off a narrow screen", () => {
        expect(html).toContain("ml-auto flex flex-wrap items-center justify-end");
    });
});
