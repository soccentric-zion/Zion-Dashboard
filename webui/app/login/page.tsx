"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
    const router = useRouter();
    const queryClient = useQueryClient();
    return (
        <main className="grid min-h-screen place-items-center p-5">
            <LoginForm
                onLoggedIn={() => {
                    queryClient.clear(); // nothing left over from another account
                    router.replace("/dashboard");
                }}
            />
        </main>
    );
}
