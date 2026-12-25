import { openSse, parseSsePayload } from "@/lib/sse";
import type { LiveRunEvent } from "./types";

export type LiveRunConnection = "connecting" | "open" | "closed";

/**
 * Follow `GET /api/v1/runs/{id}/stream`, the one stream for a run: `run.start`,
 * `result` and `run.complete`. The server holds it open, so it is closed here
 * once the run is over. Returns a function that stops following.
 */
export function subscribeRun(
    runId: string,
    onEvent: (event: LiveRunEvent) => void,
    onConnection: (connection: LiveRunConnection) => void = () => {},
): () => void {
    const source = openSse(`/api/v1/runs/${encodeURIComponent(runId)}/stream`);
    const close = () => source.close();

    source.onopen = () => onConnection("open");
    // EventSource reconnects by itself; the server then replays the run.
    source.onerror = () => onConnection("closed");
    source.onmessage = (message) => {
        const event = parseSsePayload<LiveRunEvent>(message.data);
        if (!event?.type) return;
        onEvent(event);
        if (event.type === "run.complete") {
            close();
            onConnection("closed");
        }
    };
    return close;
}
