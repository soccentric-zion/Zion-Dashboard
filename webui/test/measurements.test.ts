import { afterEach, describe, expect, it, vi } from "vitest";
import { getRunResults } from "@/lib/api";
import { chartRows, measurementNames } from "@/lib/measurements";

const sample = (second: number, temperature: number, fan: number) => ({
    id: String(second),
    timestamp: `2026-01-01T00:00:0${second}Z`,
    // The shape the server sends.
    metrics: { fan_rpm: { type: "int", value: fan }, sensor: { type: "string", value: "ams" } },
    monitoring: { temperature_c: { type: "double", value: temperature } },
    event: {},
    subtests: [],
});

afterEach(() => vi.unstubAllGlobals());

describe("charted measurements", () => {
    it("reads named values from the server's results", async () => {
        vi.stubGlobal("fetch", async () =>
            new Response(JSON.stringify({ results: [sample(2, 41.5, 900), sample(1, 40, 800)], total: 2 })));
        const { results } = await getRunResults("r1");

        expect(results[0].metrics).toEqual({ fan_rpm: 900, sensor: "ams" });
        expect(measurementNames(results)).toEqual(["fan_rpm", "temperature_c"]);
        expect(chartRows(results, "temperature_c").map((r) => r.value)).toEqual([40, 41.5]);
        expect(chartRows(results, "fan_rpm").map((r) => r.value)).toEqual([800, 900]);
    });
});
