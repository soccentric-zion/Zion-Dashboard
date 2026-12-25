"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useToken } from "@/lib/auth";

/** Shows its children to a logged-in user and sends anyone else to /login. */
export function RequireLogin({ children }: { children: React.ReactNode }) {
    const token = useToken();
    const router = useRouter();
    useEffect(() => {
        if (token === "") router.replace("/login");
    }, [router, token]);
    return token ? children : null;
}
