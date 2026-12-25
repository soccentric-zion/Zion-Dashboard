"use client";

import type { RunSettings } from "@/lib/run-settings";
import type { ExecutionMode } from "@/lib/types/api";

const field = "h-7 rounded-md border border-input bg-background px-2 text-xs text-foreground disabled:opacity-50";

/** How long a run lasts and, for event runs, what it reports. */
export function RunSettingsBar({
    mode,
    settings,
    testNames,
    disabled,
    error,
    onChange,
}: {
    mode: ExecutionMode;
    settings: RunSettings;
    testNames: string[];
    disabled: boolean;
    error?: string;
    onChange: (settings: RunSettings) => void;
}) {
    if (mode === "single_shot") return null;
    const set = (change: Partial<RunSettings>) => onChange({ ...settings, ...change });

    return (
        <div className="flex flex-wrap items-center gap-4 border-b border-border bg-muted/40 px-5 py-2 text-xs text-muted-foreground">
            <label className="flex items-center gap-2">
                Interval (s)
                <input type="number" min="0.001" step="any" value={settings.interval} disabled={disabled}
                    onChange={(e) => set({ interval: e.target.value })} className={`${field} w-20`} />
            </label>
            <label className="flex items-center gap-2">
                Duration (s)
                <input type="number" min="0.001" step="any" value={settings.duration} disabled={disabled}
                    placeholder="until stopped" onChange={(e) => set({ duration: e.target.value })} className={`${field} w-28`} />
            </label>
            {mode === "event" && (
                <>
                    <label className="flex items-center gap-2">
                        Report when
                        <select value={settings.conditionKind} disabled={disabled} className={field}
                            onChange={(e) => set({ conditionKind: e.target.value as RunSettings["conditionKind"] })}>
                            <option value="any_failure">any test fails</option>
                            {testNames.length > 0 && <option value="test">one test</option>}
                            <option value="expression">a value crosses a limit</option>
                        </select>
                    </label>
                    {settings.conditionKind === "test" && testNames.length > 0 && (
                        <>
                            <select aria-label="Test" disabled={disabled} className={field}
                                value={testNames.includes(settings.testName) ? settings.testName : testNames[0]}
                                onChange={(e) => set({ testName: e.target.value })}>
                                {testNames.map((name) => <option key={name} value={name}>{name}</option>)}
                            </select>
                            <select aria-label="Result" disabled={disabled} className={field}
                                value={settings.expectedPass ? "pass" : "fail"}
                                onChange={(e) => set({ expectedPass: e.target.value === "pass" })}>
                                <option value="fail">fails</option>
                                <option value="pass">passes</option>
                            </select>
                        </>
                    )}
                    {settings.conditionKind === "expression" && (
                        <input aria-label="Condition" value={settings.expression} disabled={disabled}
                            placeholder="temperature_c > 80" onChange={(e) => set({ expression: e.target.value })}
                            className={`${field} w-56`} />
                    )}
                </>
            )}
            {error && <span className="text-destructive">{error}</span>}
        </div>
    );
}
