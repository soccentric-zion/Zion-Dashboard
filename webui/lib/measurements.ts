import type { TestResult, TypedValue } from "@/lib/types/api";

/** The server sends each value as `{type, value}`. */
export function plainValue(raw: unknown): TypedValue {
    if (raw && typeof raw === "object") return (raw as { value?: TypedValue }).value ?? "";
    return raw as TypedValue;
}

function plainMap(map: Record<string, unknown> | undefined): Record<string, TypedValue> {
    return Object.fromEntries(Object.entries(map ?? {}).map(([name, raw]) => [name, plainValue(raw)]));
}

export function plainResult(result: TestResult): TestResult {
    return {
        ...result,
        metrics: plainMap(result.metrics),
        monitoring: plainMap(result.monitoring),
        event: plainMap(result.event),
        subtests: (result.subtests ?? []).map(plainResult),
    };
}

/** The numbers in one result, by name. A live reading wins over a metric of the same name. */
export function measurementsOf(result: TestResult): Record<string, number> {
    const out: Record<string, number> = {};
    for (const map of [result.event, result.metrics, result.monitoring]) {
        for (const [name, value] of Object.entries(map ?? {})) {
            const number = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
            if (typeof number === "number" && Number.isFinite(number)) out[name] = number;
        }
    }
    return out;
}

export function measurementNames(results: TestResult[]): string[] {
    return [...new Set(results.flatMap((r) => Object.keys(measurementsOf(r))))].sort();
}

/** Time series of one measurement, oldest first. */
export function chartRows(results: TestResult[], name: string): Array<{ ts: number; value: number }> {
    return results
        .flatMap((result) => {
            const value = measurementsOf(result)[name];
            return value === undefined ? [] : [{ ts: new Date(result.timestamp).getTime(), value }];
        })
        .sort((a, b) => a.ts - b.ts);
}
