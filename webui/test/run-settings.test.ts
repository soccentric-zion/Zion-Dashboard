import { describe, expect, it } from "vitest";
import { buildRunSettings, DEFAULT_RUN_SETTINGS as base } from "@/lib/run-settings";

describe("run settings", () => {
    it("sends interval and duration in milliseconds, and a blank duration as forever", () => {
        expect(buildRunSettings("long_run", { ...base, interval: "0.5", duration: "90" }, []).common)
            .toEqual({ interval_ms: 500, duration_ms: 90000, run_forever: false });
        expect(buildRunSettings("monitoring", { ...base, duration: " " }, []).common)
            .toEqual({ interval_ms: 1000, duration_ms: 0, run_forever: true });
        expect(buildRunSettings("single_shot", base, []).common).toEqual({});
    });

    it("refuses values that cannot be used", () => {
        expect(buildRunSettings("long_run", { ...base, interval: "0" }, []).error).toBeTruthy();
        expect(buildRunSettings("long_run", { ...base, duration: "-3" }, []).error).toBeTruthy();
        expect(buildRunSettings("event", { ...base, conditionKind: "expression", expression: "hot" }, []).error).toBeTruthy();
        expect(buildRunSettings("event", { ...base, conditionKind: "test" }, []).error).toBeTruthy();
    });

    it("sends the event condition", () => {
        expect(buildRunSettings("event", { ...base, conditionKind: "test", testName: "b", expectedPass: true }, ["a", "b"]).condition)
            .toEqual({ test_name: "b", expected_pass: true });
        expect(buildRunSettings("event", { ...base, conditionKind: "expression", expression: " temperature_c > 80 " }, []).condition)
            .toEqual({ expression: "temperature_c > 80" });
        expect(buildRunSettings("event", base, ["a"]).condition).toBeUndefined();
    });
});
