import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { Modal } from "./Modal";
import { tabs } from "@/constants/navigation";
import { useDashboard } from "@/hooks/useDashboard";
export function Commands({ paths }: { paths: string[] }) {
  const { plans, open, settings } = useDashboard();
  const [shown, show] = useState(false),
    [query, set] = useState("");
  const router = useRouter();
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "k" &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        show(true);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  function close() {
    show(false);
    set("");
  }
  const actions = [
    ...tabs.map((name, i) => ({ name, run: () => router.push(paths[i]) })),
    { name: "Personal settings", run: () => settings?.() },
    { name: "New subscription", run: () => open(null) },
    ...plans.map((p) => ({
      name: p.name + " / " + p.category,
      run: () => open(p),
    })),
  ].filter((a) => a.name.toLowerCase().includes(query.toLowerCase()));
  function choose(i: number) {
    if (actions[i]) {
      close();
      actions[i].run();
    }
  }
  return (
    <>
      <button
        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/20 group-data-[light=true]/shell:border-slate-300 px-2.5 sm:px-3 text-sm font-medium"

        aria-keyshortcuts="Control+k Meta+k"
        onClick={() => show(true)}
      >
        <Search size={16} />
        <span className="sr-only lg:not-sr-only">Quick actions</span>{" "}
        <kbd className="hidden xl:inline opacity-70 text-xs">Ctrl K</kbd>
      </button>
      {shown && (
        <Modal label="Quick actions" close={close}>
          <div
            className="p-5"
            onKeyDown={(e) => {
              if (["ArrowDown", "ArrowUp"].includes(e.key)) {
                e.preventDefault();
                const items = Array.from(
                  e.currentTarget.querySelectorAll<HTMLElement>(
                    "input,button[data-action]",
                  ),
                );
                const index = items.indexOf(e.target as HTMLElement);
                items[
                  (index + (e.key === "ArrowDown" ? 1 : -1) + items.length) %
                    items.length
                ].focus();
              }
            }}
          >
            <div className="flex gap-3 mb-4">
              <input
                autoFocus
                className="w-full rounded-xl p-3 border border-neutral-300"
                aria-label="Find plan or page"
                placeholder="Find a plan or page"
                value={query}
                onChange={(e) => set(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    choose(0);
                  }
                }}
              />
              <button aria-label="Close" onClick={close}>
                <X />
              </button>
            </div>
            {!actions.length && "No matches"}
            {actions.map(({ name }, i) => (
              <button
                data-action
                key={i}
                className="block w-full text-left p-3 hover:bg-teal-50 rounded-xl"
                onClick={() => choose(i)}
              >
                {name}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </>
  );
}
