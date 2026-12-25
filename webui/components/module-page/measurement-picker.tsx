/** Chooses which named measurement the chart and value column show. */
export function MeasurementPicker({
    names,
    value,
    onChange,
}: {
    names: string[];
    value: string;
    onChange: (name: string) => void;
}) {
    if (names.length === 0) return null;
    return (
        <label className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
            Measurement
            <select
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="h-7 rounded-md border border-input bg-background px-2 text-xs text-foreground"
            >
                {names.map((name) => (
                    <option key={name} value={name}>{name}</option>
                ))}
            </select>
        </label>
    );
}
