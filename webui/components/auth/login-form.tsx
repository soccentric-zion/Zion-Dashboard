"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { login } from "@/lib/api";

export function LoginForm({ onLoggedIn }: { onLoggedIn: () => void }) {
    const [username, setUsername] = useState("admin");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function submit(event: React.FormEvent) {
        event.preventDefault();
        setBusy(true);
        setError("");
        try {
            await login(username, password);
            onLoggedIn();
        } catch (err) {
            setError(loginError(err));
            setBusy(false);
        }
    }

    return (
        <Card className="w-full max-w-sm">
            <CardHeader>
                <CardTitle className="text-2xl">Log in</CardTitle>
                <CardDescription>Zion IV&amp;V console</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={(event) => void submit(event)} className="space-y-3">
                    <label className="block space-y-1 text-sm">
                        <span>User name</span>
                        <Input name="username" autoComplete="username" required value={username}
                            onChange={(e) => setUsername(e.target.value)} />
                    </label>
                    <label className="block space-y-1 text-sm">
                        <span>Password</span>
                        <Input name="password" type="password" autoComplete="current-password" required value={password}
                            onChange={(e) => setPassword(e.target.value)} />
                    </label>
                    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                    <Button type="submit" className="w-full" disabled={busy}>Log in</Button>
                </form>
            </CardContent>
        </Card>
    );
}

export function loginError(err: unknown): string {
    if (err instanceof Error && err.message.startsWith("API 401")) return "Wrong user name or password.";
    if (err instanceof Error && err.message.startsWith("API ")) return err.message;
    return "The server cannot be reached.";
}
