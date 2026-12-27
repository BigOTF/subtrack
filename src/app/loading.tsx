export default function Loading() {
  return (
    <div
      className="grid min-h-svh place-items-center bg-[#f2f7f6] text-teal-950"
      role="status"
    >
      <div className="flex items-center gap-3 font-semibold">
        <span className="size-6 rounded-full border-2 border-teal-900 border-r-transparent motion-safe:animate-spin" />
        Loading Subtrack&hellip;
      </div>
    </div>
  );
}
