export default function Loading() {
  return (
    <div role="status" className="grid gap-5 sm:grid-cols-2">
      <span className="sr-only">Loading subscriptions</span>
      {[1, 2].map((i) => (
        <div
          key={i}
          className="rounded-3xl border border-black/10 bg-white p-7 motion-safe:animate-pulse"
        >
          <div className="h-4 w-1/3 rounded-full bg-slate-200" />
          <div className="my-8 h-10 w-2/3 rounded-lg bg-teal-100" />
          <div className="h-3 rounded-full bg-slate-100" />
        </div>
      ))}
      <div
        aria-hidden
        className="sm:col-span-2 rounded-3xl bg-white p-6 motion-safe:animate-pulse"
      >
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3 py-3">
            <div className="rounded-xl size-10 bg-teal-100" />
            <div className="w-1/3 h-3 bg-slate-200 rounded-full" />
            <div className="ml-auto w-16 h-3 rounded-full bg-slate-200" />
          </div>
        ))}
      </div>
    </div>
  );
}
