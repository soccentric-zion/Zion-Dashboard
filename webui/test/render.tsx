// Render a page to HTML with server data already in the query cache.
import { QueryClient, QueryClientProvider, type QueryKey } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AppShellProvider } from "@/state/app-shell-context";

export function renderPage(page: ReactNode, data: Array<[QueryKey, unknown]> = []): string {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
    for (const [key, value] of data) client.setQueryData(key, value);
    return renderToStaticMarkup(
        <QueryClientProvider client={client}>
            <AppShellProvider>{page}</AppShellProvider>
        </QueryClientProvider>,
    );
}
