// The login token, kept in this browser.
"use client";

import { useSyncExternalStore } from "react";
import { PLATFORM_SLUG } from "@/lib/platform";

const TOKEN_KEY = `${PLATFORM_SLUG}.auth.token`;
const listeners = new Set<() => void>();

export function getToken(): string {
    return typeof window === "undefined" ? "" : (window.localStorage.getItem(TOKEN_KEY) ?? "");
}

export function setToken(token: string): void {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    window.addEventListener("storage", listener); // logged in or out in another tab
    return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", listener);
    };
}

/** The token, "" when logged out, or null before the browser has been asked. */
export function useToken(): string | null {
    return useSyncExternalStore(subscribe, getToken, () => null);
}
