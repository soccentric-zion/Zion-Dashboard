import { isTerminalRunStatus } from "./types";

/**
 * Ask for a run until it is over, then call `onOver` once. A run that is queued,
 * pending or paused is not over, and a failed request is simply tried again.
 * Returns a function that stops watching.
 */
export function watchRun(
    getStatus: () => Promise<string>,
    onOver: (status: string) => void,
    intervalMs = 2000,
): () => void {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const ask = async () => {
        let status = "";
        try {
            status = await getStatus();
        } catch (err) {
            // A deleted run never finishes.
            if (err instanceof Error && err.message.startsWith("API 404")) status = "deleted";
        }
        if (stopped) return;
        if (status === "deleted" || isTerminalRunStatus(status)) onOver(status);
        else timer = setTimeout(() => void ask(), intervalMs);
    };
    void ask();

    return () => {
        stopped = true;
        clearTimeout(timer);
    };
}
