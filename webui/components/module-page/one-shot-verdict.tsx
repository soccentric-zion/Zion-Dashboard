import { outcomeOf } from "@/lib/results";
import type { TestResult } from "@/lib/types/api";
import { cn, formatClock, formatDuration, normalizeStatus } from "@/lib/utils";

/** The large pass/fail box for the latest one-shot result. */
export function OneShotVerdict({ result }: { result: TestResult }) {
    const outcome = outcomeOf(result.status);
    return (
        <div className={cn(
            "mb-4 rounded-lg border p-3 text-center",
            outcome === "pass"
                ? "border-success/50 bg-success/10"
                : outcome === "fail"
                    ? "border-destructive/50 bg-destructive/10"
                    : "border-border bg-muted/30",
        )}>
            <div className="text-xs text-muted-foreground">Most recent one-shot</div>
            <div className="mt-1 text-3xl font-bold">{normalizeStatus(result.status)}</div>
            <div className="mt-1 text-xs text-muted-foreground">
                {formatClock(result.timestamp)} · {formatDuration(result.duration_ns)}
            </div>
        </div>
    );
}
