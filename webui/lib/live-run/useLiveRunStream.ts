/**
 * The live state of one run: its stream folded through `liveRunReducer`.
 * Both the live run page and the module pages use this.
 */
"use client";

import { useEffect, useReducer, useState } from "react";
import { initialLiveRunState, liveRunReducer } from "./reducer";
import { subscribeRun, type LiveRunConnection } from "./subscribe";
import type { LiveRunState } from "./types";

export interface UseLiveRunStreamResult {
    state: LiveRunState;
    connection: LiveRunConnection;
}

export function useLiveRunStream(runId: string): UseLiveRunStreamResult {
    const [state, dispatch] = useReducer(liveRunReducer, undefined, initialLiveRunState);
    const [connection, setConnection] = useState<LiveRunConnection>("connecting");

    useEffect(() => {
        if (!runId) return;
        dispatch({ type: "reset" });
        const stop = subscribeRun(runId, dispatch, setConnection);
        return () => {
            stop();
            // The next run starts out connecting.
            setConnection("connecting");
        };
    }, [runId]);

    // Without a run there is no stream to wait for.
    return { state, connection: runId ? connection : "closed" };
}
