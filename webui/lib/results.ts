export type Outcome = "pass" | "fail" | "skip" | "other";

/** What one result status means for the person reading it. */
export function outcomeOf(status: string | undefined): Outcome {
    const s = status?.toLowerCase() ?? "";
    if (s.includes("skip")) return "skip";
    if (s.includes("pass")) return "pass";
    if (s.includes("fail") || s.includes("error") || s.includes("timeout") || s.includes("abort")) return "fail";
    return "other";
}

export type Verdict = "passed" | "failed" | "skipped";

/** One answer for a set of results. Nothing counts as passed unless a test passed. */
export function verdictOf(statuses: string[]): Verdict {
    const outcomes = statuses.map(outcomeOf);
    if (outcomes.includes("fail")) return "failed";
    return outcomes.includes("pass") ? "passed" : "skipped";
}

/** A copy with the newest result first. */
export function newestFirst<T extends { timestamp: string }>(results: T[]): T[] {
    return [...results].sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
}
