import { cookies } from "next/headers";
export const metadata = {
  robots: { index: false, follow: false },
  title: "Workspace | Subtrack",
};
export const dynamic = "force-dynamic";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { loadWorkspace } from "@/lib/workspace";
import { DashboardShell } from "@/components/DashboardShell";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = getAuth();
  if (!auth || !(await auth.getSession()).data?.user) redirect("/account");
  const initial = await loadWorkspace().catch(() => null);
  if (!initial)
    return (
      <main className="mx-auto max-w-xl p-10">
        Unable to load subscriptions.{" "}
        <a href="/dashboard" className="underline">
          Retry
        </a>
      </main>
    );
  return (
    <DashboardShell
      initialLight={(await cookies()).get("subtrack-theme")?.value === "light"}
      key={initial.owner}
      initial={initial}
    >
      {children}
    </DashboardShell>
  );
}
