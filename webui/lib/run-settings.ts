import type { ExecutionMode } from "@/lib/types/api";

export interface RunSettings {
    /** Seconds between two readings. */
    interval: string;
    /** Seconds the run lasts; blank runs until stopped. */
    duration: string;
    conditionKind: "any_failure" | "test" | "expression";
    testName: string;
    expectedPass: boolean;
    expression: string;
}

export const DEFAULT_RUN_SETTINGS: RunSettings = {
    interval: "1",
    duration: "60",
    conditionKind: "any_failure",
    testName: "",
    expectedPass: false,
    expression: "",
};

export interface EventCondition {
    test_name?: string;
    expected_pass?: boolean;
    expression?: string;
}

// The same form the client accepts.
const EXPRESSION = /^\s*[A-Za-z_][\w.]*\s*(>=|<=|==|!=|>|<)\s*[-+]?(\d+(\.\d*)?|\.\d+)([eE][-+]?\d+)?\s*$/;

const milliseconds = (seconds: string) => Math.round(Number(seconds) * 1000);

/**
 * The timing and event condition to send with a config. `testNames` are the
 * tests of the one module being run, or empty when several modules run.
 * Returns `error` when a field cannot be used.
 */
export function buildRunSettings(
    mode: ExecutionMode,
    settings: RunSettings,
    testNames: string[],
): { common: Record<string, number | boolean>; condition?: EventCondition; error?: string } {
    if (mode === "single_shot") return { common: {} };

    const interval = milliseconds(settings.interval);
    if (!(interval >= 1)) return { common: {}, error: "The interval must be a number of seconds above 0." };
    const blank = settings.duration.trim() === "";
    const duration = blank ? 0 : milliseconds(settings.duration);
    if (!blank && !(duration >= 1)) {
        return { common: {}, error: "The duration must be a number of seconds above 0, or blank." };
    }
    const common = { interval_ms: interval, duration_ms: duration, run_forever: blank };

    if (mode !== "event" || settings.conditionKind === "any_failure") return { common };
    if (settings.conditionKind === "test" && testNames.length > 0) {
        const name = testNames.includes(settings.testName) ? settings.testName : testNames[0];
        return { common, condition: { test_name: name, expected_pass: settings.expectedPass } };
    }
    if (settings.conditionKind === "expression" && EXPRESSION.test(settings.expression)) {
        return { common, condition: { expression: settings.expression.trim() } };
    }
    return {
        common,
        error: settings.conditionKind === "test"
            ? "A test condition needs a single module."
            : "Write the condition as name > number, for example temperature_c > 80.",
    };
}
