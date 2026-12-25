import type { ExecutionMode, Run } from "@/lib/types/api";

/** The runs that include this module, in the selected mode. */
export function runsForModule(runs: Run[], moduleId: string, mode: ExecutionMode): Run[] {
    return runs.filter(
        (run) =>
            // Older runs have no mode; keep them under every mode.
            (!run.mode || run.mode === mode) &&
            (run.selection?.modules.some((m) => m.module_id === moduleId) ?? false),
    );
}
