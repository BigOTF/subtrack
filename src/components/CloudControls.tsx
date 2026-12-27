import { useState } from "react";
import { CloudUpload } from "lucide-react";
import type { Profile } from "./Settings";
import type { Plan } from "@/types/subscription";
import { storeWorkspace } from "@/lib/workspace";
export function CloudControls({
  owner,
  version,
  plans,
  profile,
  importData,
}: {
  owner: string;
  version: number;
  plans: Plan[];
  profile: Profile;
  importData: () => void;
}) {
  const [revision, setRevision] = useState(version);
  const [message, show] = useState("");
  const [busy, set] = useState(false);
  const [saved, remember] = useState({ plans, profile });
  const dirty = plans !== saved.plans || profile !== saved.profile;
  async function submit() {
    set(true);
    try {
      const next = await storeWorkspace(owner, revision, { plans, profile });
      if (next === null) {
        show("Another tab saved changes. Reload before editing again.");
        return;
      }
      setRevision(next);
      remember({ plans, profile });
      show("Saved to your account.");
    } catch {
      show("Save failed. Check your session and try again.");
    } finally {
      set(false);
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-teal-900/10 bg-teal-50 p-4">
      <span className="mr-auto" role="status">
        {message && message !== "Saved to your account."
          ? message
          : dirty
            ? "Unsaved changes. Save before leaving."
            : message || "Account workspace"}
      </span>
      {!revision && !plans.length && (
        <button className="underline" onClick={importData}>
          Import local plans
        </button>
      )}
      <button
        disabled={busy}
        onClick={submit}
        className="flex items-center gap-2 rounded-xl bg-teal-900 px-4 py-2 font-bold text-white"
      >
        <CloudUpload size={18} />
        {busy ? "Saving..." : "Save to account"}
      </button>
    </div>
  );
}
