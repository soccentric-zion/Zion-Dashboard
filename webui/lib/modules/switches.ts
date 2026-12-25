// Which modules are switched off, and which tests, as kept in this browser.
"use client";

import { useCallback, useSyncExternalStore } from "react";
import { PLATFORM_SLUG } from "@/lib/platform";

const moduleKey = (moduleId: string) => `${PLATFORM_SLUG}.module-enabled.${moduleId}`;
export const testPlanKey = (moduleId: string) => `${PLATFORM_SLUG}.module-tests.${moduleId}`;

export type Stored = Pick<Storage, "getItem">;
export type TestPlan = Record<string, { enabled: boolean }>;

export function isModuleOn(moduleId: string, storage: Stored): boolean {
    return storage.getItem(moduleKey(moduleId)) !== "false";
}

export function readTestPlan(moduleId: string, storage: Stored): TestPlan {
    try {
        return (JSON.parse(storage.getItem(testPlanKey(moduleId)) ?? "{}") as TestPlan) ?? {};
    } catch {
        return {};
    }
}

let version = 0;
const listeners = new Set<() => void>();
const changed = () => {
    version += 1;
    listeners.forEach((listener) => listener());
};

export function setModuleOn(moduleId: string, on: boolean): void {
    window.localStorage.setItem(moduleKey(moduleId), String(on));
    changed();
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    window.addEventListener("storage", changed); // switched in another tab
    return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener("storage", changed);
    };
}

/** Returns `isOn(moduleId)`; every page using it updates when a switch changes. */
export function useModuleSwitches(): (moduleId: string) => boolean {
    const seen = useSyncExternalStore(subscribe, () => version, () => 0);
    return useCallback(
        // `seen` gives the function a new identity after each change.
        (moduleId: string) => seen < 0 || typeof window === "undefined" || isModuleOn(moduleId, window.localStorage),
        [seen],
    );
}
