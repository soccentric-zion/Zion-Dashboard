import { existsSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import SettingsLayout from "@/app/(workspace)/settings/layout";
import SettingsPage from "@/app/(workspace)/settings/page";
import { renderPage } from "@/test/render";

vi.mock("next/navigation", () => ({ usePathname: () => "/settings" }));

describe("settings", () => {
    it("offers no firmware update", () => {
        const html = renderPage(<SettingsLayout><SettingsPage /></SettingsLayout>);
        expect(html).toContain("Settings");
        expect(html).not.toMatch(/OTA|firmware|type="file"/);
    });

    it("has no update pages", () => {
        for (const page of ["ota-host", "ota-device"]) {
            expect(existsSync(new URL(`../app/(workspace)/settings/${page}/page.tsx`, import.meta.url))).toBe(false);
        }
    });
});
