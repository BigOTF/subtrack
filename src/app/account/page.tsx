import { redirect } from "next/navigation";
import Link from "next/link";
import { getAuth } from "@/lib/auth";
import { AccountForm } from "@/components/AccountForm";
export const dynamic = "force-dynamic";
export const metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default async function Account({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { token, error } = await searchParams;
  const auth = getAuth();
  const session = auth ? (await auth.getSession()).data : null;
  if (session?.user && !token && !error) redirect("/dashboard");
  return (
    <main className="grid min-h-svh place-items-center bg-[#eef2f6] text-[#102238] p-4 font-['DM_Sans_Variable']">
      <section className="w-full max-w-md rounded-3xl border border-black/10 bg-white p-7 shadow-lg">
        <Link href="/" className="text-xl font-bold text-teal-900">
          Subtrack
        </Link>
        {auth ? (
          <AccountForm token={token} invalid={!!error} />
        ) : (
          <div className="my-6">
            <h1 className="mb-3 text-3xl font-semibold">Sign-in unavailable</h1>
            Account sign-in is unavailable until Neon Auth is configured.
          </div>
        )}
        <a className="mt-6 block text-sm underline" href="/#demo">
          Explore demo
        </a>
      </section>
    </main>
  );
}
