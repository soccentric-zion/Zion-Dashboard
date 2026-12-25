import { describe, expect, it, vi } from "vitest";
import GeneralSettingsPage from "@/app/(workspace)/settings/general/page";
import SettingsPage from "@/app/(workspace)/settings/page";
import { renderPage } from "@/test/render";

vi.mock("next/navigation", () => ({ useRouter: () => ({}), usePathname: () => "/settings" }));

// There is no layout engine here, so this pins the rules: the label keeps its
// width and the address wraps in what is left.
describe("a long server address", () => {
    it.each([
        ["Address", <SettingsPage key="s" />],
        ["Server address", <GeneralSettingsPage key="g" />],
    ])("wraps beside the %s label", (label, page) => {
        const row = renderPage(page).match(
            new RegExp(`<(?:div|span) class="((?:(?!items-center)[^"])*)">(?:<span class="[^"]*">)?${label}</span>(?:</div>)?<(?:div|span) class="([^"]*)">`),
        );
        expect(row?.[1].split(" ")).toContain("shrink-0");
        expect(row?.[2].split(" ")).toEqual(expect.arrayContaining(["min-w-0", "break-words"]));
    });
});
