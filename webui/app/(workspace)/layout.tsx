import { RequireLogin } from "@/components/auth/require-login";
import { AppShell } from "@/components/chrome/app-shell";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireLogin>
      <AppShell>{children}</AppShell>
    </RequireLogin>
  );
}
