import { afterEach, describe, expect, it, vi } from "vitest";
import { initialLiveRunState, liveRunReducer } from "./reducer";
import { subscribeRun } from "./subscribe";

class FakeEventSource {
    static last: FakeEventSource;
    onopen: (() => void) | null = null;
    onerror: (() => void) | null = null;
    onmessage: ((message: { data: string }) => void) | null = null;
    closed = false;
    readyState = 1;
    constructor(public url: string) {
        FakeEventSource.last = this;
    }
    addEventListener() {}
    close() {
        this.closed = true;
    }
    send(event: object) {
        this.onmessage!({ data: JSON.stringify(event) });
    }
}

afterEach(() => vi.unstubAllGlobals());

describe("a run's stream", () => {
    it("follows /stream to run.complete, then closes it", () => {
        vi.stubGlobal("EventSource", FakeEventSource);
        let state = initialLiveRunState();
        subscribeRun("r1", (event) => {
            state = liveRunReducer(state, event);
        });
        const source = FakeEventSource.last;
        expect(source.url).toContain("/api/v1/runs/r1/stream");

        // The three messages the server sends, in its shapes.
        source.send({ type: "run.start", run: { id: "r1", status: "running" }, modules: ["cpu", "gpio"] });
        expect(state.modules).toEqual({ cpu: "pending", gpio: "pending" });
        source.send({ type: "result", id: "a", module_id: "gpio", status: "PASS" });
        expect(state.modules.gpio).toBe("running");
        expect(source.closed).toBe(false);
        source.send({ type: "run.complete", run: { id: "r1", status: "completed" }, total: 1 });
        expect(state.terminalStatus).toBe("completed");
        expect(state.modules).toEqual({ cpu: "done", gpio: "done" });
        expect(source.closed).toBe(true);
    });
});
