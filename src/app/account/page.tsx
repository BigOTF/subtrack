import Link from "next/link";
import { getAuth } from "@/lib/auth";
import { AccountForm } from "@/components/AccountForm";
export const dynamic = "force-dynamic";
export default async function Account() {
  const auth = getAuth();
  const session = auth ? (await auth.getSession()).data : null;
  return (
    <main className="grid min-h-svh place-items-center bg-[url(./grain.svg)] bg-[#eaf6f3] p-4 font-['DM_Sans_Variable']">
      <section className="w-full max-w-md rounded-3xl border border-black/10 bg-white bg-[url(./grain.svg)] p-7 shadow-lg">
        <Link href="/" className="text-xl font-bold text-teal-900">
          Subtrack
        </Link>
        {auth ? (
          <>
            {session && process.env.DATABASE_URL && (
              <a
                className="mt-6 block rounded-xl bg-teal-900 p-3 text-center font-bold text-white"
                href="/dashboard?workspace=cloud"
              >
                Open account workspace
              </a>
            )}
            <AccountForm email={session?.user.email} />
          </>
        ) : (
          <div className="my-6">
            <h1 className="mb-3 text-3xl font-semibold">Local mode</h1>Account
            sign-in is unavailable until Neon Auth is configured.
          </div>
        )}
        <a
          className="mt-6 block text-sm underline"
          href="/dashboard?workspace=demo"
        >
          Explore demo
        </a>
      </section>
    </main>
  );
}
