"use client";
import { useState, useEffect } from "react";

export function EmailVerification({ email: fixed }: { email?: string }) {
  const [address, edit] = useState(fixed ?? "");
  const email = address.trim();
  const [sent, mark] = useState(false);
  const [otp, code] = useState("");
  const [message, note] = useState("");
  const [busy, pending] = useState(false);
  const [seconds, tick] = useState(0);
  useEffect(() => {
    if (seconds) {
      const timer = setTimeout(() => tick(seconds - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [seconds]);
  async function submit(check: boolean) {
    if (busy) return;
    pending(true);
    note("");
    try {
      const response = await fetch(
        "/api/auth/email-otp/" +
          (check ? "verify-email" : "send-verification-otp"),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            check ? { email, otp } : { email, type: "email-verification" },
          ),
        },
      );
      if (!response.ok) {
        if (response.status === 429) {
          tick(60);
          note("Too many attempts. Wait a minute before retrying.");
        } else
          note(
            check
              ? "That code is invalid or expired. Try the latest code."
              : "Could not send a code. Check the address and try again.",
          );
        return;
      }
      if (check) {
        location.replace(fixed ? location.pathname : "/account");
        return;
      }
      code("");
      mark(true);
      tick(60);
      note(
        "Check your inbox and spam folder for a code sent to " + email + ".",
      );
    } catch {
      note("Unable to connect. Try again.");
    } finally {
      pending(false);
    }
  }
  return (
    <div
      className="grid min-w-0 gap-3 rounded-2xl bg-teal-50 p-4 text-sm text-teal-950"
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
          e.preventDefault();
          if (sent && otp) void submit(true);
          else if (!sent && email) void submit(false);
        }
      }}
    >
      {!fixed && (
        <label>
          Email
          <input
            type="email"
            autoComplete="email"
            className="mt-1 w-full rounded-xl border border-teal-900/20 bg-white p-3"
            value={address}
            disabled={busy}
            onChange={(e) => {
              edit(e.target.value);
              mark(false);
              note("");
              code("");
            }}
          />
        </label>
      )}
      {fixed && !sent && <span className="break-all">{email}</span>}
      {message && (
        <p role="status" className="break-words">
          {message}
        </p>
      )}
      {sent && (
        <>
          <label>
            Verification code
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              className="mt-1 w-full rounded-xl border border-teal-900/20 bg-white p-3 text-lg tracking-widest"
              value={otp}
              onChange={(e) =>
                code(e.target.value.replace(/\D/g, "").slice(0, 10))
              }
            />
          </label>
          <button
            type="button"
            disabled={busy || !otp}
            onClick={() => void submit(true)}
            className="rounded-xl bg-teal-900 p-3 font-semibold text-white disabled:opacity-60"
          >
            Verify email
          </button>
        </>
      )}
      <button
        type="button"
        disabled={busy || !!seconds || !email}
        className="justify-self-start font-semibold underline underline-offset-4 disabled:opacity-60"
        onClick={() => void submit(false)}
      >
        {seconds
          ? "Resend in " + seconds + "s"
          : sent
            ? "Resend code"
            : "Send verification code"}
      </button>
    </div>
  );
}
