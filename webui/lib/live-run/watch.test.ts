import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { watchRun } from "./watch";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const answers = (...list: string[]) => {
    let i = 0;
    return vi.fn(async () => {
        const next = list[Math.min(i++, list.length - 1)];
        if (next.startsWith("API")) throw new Error(next);
        return next;
    });
};

describe("watching a run", () => {
    it("keeps going while the run is pending, queued, paused or unreachable", async () => {
        const onOver = vi.fn();
        const getStatus = answers("pending", "queued", "API 500: busy", "running", "paused", "completed");
        watchRun(getStatus, onOver, 10);
        await vi.advanceTimersByTimeAsync(45);
        expect(onOver).not.toHaveBeenCalled();
        await vi.advanceTimersByTimeAsync(100);
        expect(onOver).toHaveBeenCalledExactlyOnceWith("completed");
        expect(getStatus).toHaveBeenCalledTimes(6);
    });

    it("gives up on a deleted run, and stops when told", async () => {
        const onOver = vi.fn();
        watchRun(answers("API 404: run not found"), onOver, 10);
        await vi.advanceTimersByTimeAsync(0);
        expect(onOver).toHaveBeenCalledExactlyOnceWith("deleted");

        const getStatus = answers("running");
        watchRun(getStatus, onOver, 10)();
        await vi.advanceTimersByTimeAsync(100);
        expect(getStatus).toHaveBeenCalledTimes(1);
    });
});
