"use client";
import { useRef, useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, LogOut, UserRound, X } from "lucide-react";
import { createAuthClient } from "@neondatabase/auth/next";
import { ActionSpinner, ActionMessage } from "./ActionFeedback";
import { Modal } from "./Modal";
const client = createAuthClient();
export function AccountMenu({ name, email }: { name: string; email: string }) {
  const [open, toggle] = useState(false);
  const [details, show] = useState(false);
  const [active, activate] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, notify] = useState("");
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) {
      if (!menu.current?.contains(e.target as Node)) toggle(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  async function run(
    action: "name" | "password" | "logout",
    form?: HTMLFormElement,
  ) {
    activate(action);
    setBusy(true);
    notify("");
    const data = new FormData(form);
    try {
      if (action === "logout") {
        const result = await client.signOut();
        if (result.error) throw Error();
        location.replace("/");
        return;
      }
      if (action === "name") {
        const result = await client.updateUser({
          name: String(data.get("name")).trim(),
        });
        if (result.error) {
          notify("Could not update your name. Please try again.");
          return;
        }
        location.reload();
        return;
      }
      const newPassword = String(data.get("password"));
      if (newPassword !== data.get("confirm")) {
        notify("The new passwords must match.");
        return;
      }
      const result = await client.changePassword({
        currentPassword: String(data.get("current")),
        newPassword,
        revokeOtherSessions: true,
      });
      if (result.error) {
        notify("Check your current password and try again.");
        return;
      }
      form?.reset();
      notify("Password changed.");
    } catch {
      notify("Unable to complete this request. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div
      className="relative"
      ref={menu}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          toggle(false);
          trigger.current?.focus();
        }
      }}
    >
      <button
        ref={trigger}
        aria-label="Account"
        aria-expanded={open}
        onClick={() => {
          notify("");
          toggle(!open);
        }}
        className="flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1 pr-2"
      >
        <span className="grid size-8 place-items-center rounded-full bg-[#113934] font-bold text-emerald-100">
          {name[0]?.toUpperCase()}
        </span>
        <ChevronDown size={16} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute -right-8 top-full z-50 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl sm:right-0 [&_button]:flex [&_button]:w-full [&_button]:items-center [&_button]:gap-3 [&_button]:rounded-xl [&_button]:p-3 [&_button:hover]:bg-slate-50"
          >
            <div className="border-b border-slate-100 p-3">
              <b className="block truncate">{name}</b>
              <p className="truncate text-sm text-slate-600">{email}</p>
            </div>
            <button
              onClick={() => {
                toggle(false);
                show(true);
                notify("");
              }}
            >
              <UserRound size={18} />
              Account details
            </button>
            <button
              disabled={busy}
              className="text-rose-700"
              onClick={() => void run("logout")}
            >
              <LogOut size={18} />
              Sign out
            </button>
            {message && <p role="alert">{message}</p>}
          </motion.div>
        )}
      </AnimatePresence>
      {details && (
        <Modal
          label="Account details"
          busy={busy}
          close={() => {
            if (!busy) show(false);
          }}
        >
          <div className="grid gap-5 p-6 [&_input]:mt-1 [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-slate-300 [&_input]:bg-white [&_input]:p-3 [&_form]:grid [&_form]:gap-3 [&_form_button]:rounded-xl [&_form_button]:bg-teal-900 [&_form_button]:p-3 [&_form_button]:font-semibold [&_form_button]:text-white">
            <div>
              <button
                type="button"
                aria-label="Close"
                className="float-right"
                onClick={() => show(false)}
              >
                <X />
              </button>
              <h2 className="text-2xl font-bold">Account details</h2>
              <p className="break-all text-slate-600">{email}</p>
              <Verification email={email} />
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void run("name", e.currentTarget);
              }}
            >
              <label>
                Display name
                <input
                  required
                  pattern=".*\S.*"
                  name="name"
                  maxLength={32}
                  defaultValue={name}
                />
              </label>
              {active === "name" && <ActionMessage message={message} />}
              <button>
                {busy && active === "name" && <ActionSpinner />} Update name
              </button>
            </form>
            <form
              className="border-t border-slate-200 pt-4"
              onSubmit={(e) => {
                e.preventDefault();
                void run("password", e.currentTarget);
              }}
            >
              {[
                ["current", "Current password"],
                ["password", "New password"],
                ["confirm", "Confirm new password"],
              ].map(([key, label]) => (
                <label key={key}>
                  {label}
                  <input
                    type="password"
                    name={key}
                    required
                    minLength={8}
                    autoComplete={
                      key === "current" ? "current-password" : "new-password"
                    }
                  />
                </label>
              ))}
              {active === "password" &&
                (message === "Password changed." ? (
                  <p role="status" className="text-sm text-teal-800">
                    {message}
                  </p>
                ) : (
                  <ActionMessage message={message} />
                ))}
              <button>
                {busy && active === "password" && <ActionSpinner />} Change
                password
              </button>
            </form>
          </div>
        </Modal>
      )}
    </div>
  );
}

export function LandingAccount() {
  const { data } = client.useSession();
  return data?.user ? (
    <AccountMenu name={data.user.name || "Account"} email={data.user.email} />
  ) : (
    <a className="text-sm font-semibold text-teal-900" href="/account">
      Sign in
    </a>
  );
}

function Verification({ email }: { email: string }) {
  const { data } = client.useSession();
  const [note, set] = useState("");
  if (!data?.user || data.user.emailVerified) return null;
  return (
    <button
      className="text-sm text-teal-800 underline"
      type="button"
      disabled={!!note}
      onClick={async () => {
        set("Requesting link...");
        try {
          const r = await client.sendVerificationEmail({
            email,
            callbackURL: location.origin + "/dashboard",
          });
          set(
            r.error
              ? "Could not send. Reopen details to retry."
              : "Check your inbox for a verification link.",
          );
        } catch {
          set("Could not send. Reopen details to retry.");
        }
      }}
    >
      {note || "Send verification link"}
    </button>
  );
}
