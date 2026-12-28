import { logos, serviceIndex } from "@/constants/services";
export function Brand({ name, custom }: { name: string; custom?: string }) {
  if (custom)
    return (
      <span
        aria-hidden="true"
        className="size-10 shrink-0 rounded-xl bg-center bg-contain bg-no-repeat"
        style={{ backgroundImage: "url(" + custom + ")" }}
      />
    );
  const i = serviceIndex(name);
  const logo = logos[i];
  return (
    <span
      aria-hidden="true"
      className={
        "grid saturate-[.74] size-10 shrink-0 place-items-center rounded-xl font-bold " +
        ([
          "bg-neutral-950 text-green-400",
          "bg-neutral-950 text-red-600",
          "bg-neutral-950",
          "bg-white bg-[url(./grain.svg)] ring-1 ring-neutral-200",
          "bg-white bg-[url(./grain.svg)] text-red-600 ring-1 ring-neutral-200",
          "bg-blue-600 text-white",
          "bg-neutral-950 text-white",
        ][i] ||
          (logo ? "bg-slate-950 text-white" : "bg-orange-100 text-orange-800"))
      }
    >
      {i === 2 ? (
        <svg width="17" height="26" viewBox="0 0 20 30">
          <path fill="#f24e1e" d="M10 0H5a5 5 0 000 10h5Z" />
          <path fill="#ff7262" d="M10 0h5a5 5 0 010 10h-5Z" />
          <path fill="#a259ff" d="M10 10H5a5 5 0 000 10h5Z" />
          <circle fill="#1abcfe" cx="15" cy="15" r="5" />
          <path fill="#0acf83" d="M10 20H5a5 5 0 105 5Z" />
        </svg>
      ) : logo ? (
        <svg width="25" viewBox="0 0 24 24" fill="currentColor">
          <path d={logo.path} />
        </svg>
      ) : (
        name.trim()[0]?.toUpperCase() || "?"
      )}
    </span>
  );
}
