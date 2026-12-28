"use client";
import { EmailVerification } from "./EmailVerification";
import { useState } from "react";
import { createAuthClient } from "@neondatabase/auth/next";
const client = createAuthClient();
export function AccountForm({
  token,
  invalid = false,
}: {
  token?: string;
  invalid?: boolean;
}) {
  const [stage, change] = useState<"login" | "forgot" | "reset" | "verify">(
    token ? "reset" : invalid ? "forgot" : "login",
  );
  const reset = stage === "reset";
  const login = stage === "login";
  const [signup, mode] = useState(false);
  const title = {
    login: signup ? "Create account" : "Sign in",
    forgot: "Send reset link",
    verify: "Resend verification email",
    reset: "Reset password",
  }[stage];
  function switchTo(next: typeof stage) {
    change(next);
    mode(false);
    show("");
  }

  const [busy, pending] = useState(false);
  const [message, show] = useState(
    invalid ? "This link has expired. Request a new one." : "",
  );
  async function submit(data: FormData) {
    pending(true);
    show("");
    try {
      const credentials = {
        email: String(data.get("email")).trim(),
        password: String(data.get("password")),
        callbackURL: location.origin + "/dashboard",
      };
      if (stage === "forgot") {
        const result = await client.requestPasswordReset({
          email: credentials.email,
          redirectTo: location.origin + "/account",
        });
        show(
          result.error?.status === 429
            ? "Please wait before trying again."
            : "If this address is eligible, check your email for the link.",
        );
        return;
      }
      if (reset && token) {
        if (credentials.password !== data.get("confirm")) {
          show("The passwords must match.");
          return;
        }
        const result = await client.resetPassword({
          token,
          newPassword: credentials.password,
        });
        if (result.error) {
          show("This reset link may have expired. Request a new one.");
          return;
        }
        history.replaceState(null, "", "/account");
        switchTo("login");
        show("Password updated. Sign in with your new password.");
        return;
      }
      const result = signup
        ? await client.signUp.email({
            ...credentials,
            name: String(data.get("name")).trim(),
          })
        : await client.signIn.email(credentials);
      if (result.error) {
        show(result.error.message || "Please check your details.");
        return;
      }
      if (signup && !result.data?.token) {
        show("Check your inbox to verify your email, then sign in.");
        mode(false);
        return;
      }
      location.replace("/dashboard");
    } catch {
      show("Unable to connect. Please try again.");
    } finally {
      pending(false);
    }
  }
  if (stage === "verify")
    return (
      <div className="mt-6 grid gap-4">
        <h1 className="text-3xl font-semibold">Verify email</h1>
        <EmailVerification />
        <button onClick={() => switchTo("login")}>Back to sign in</button>
      </div>
    );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void submit(new FormData(e.currentTarget));
      }}
      className="mt-6 grid gap-4 [&_input]:mt-1 [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-black/20 [&_input]:p-3 [&_button]:cursor-pointer"
    >
      <h1 className="text-3xl font-semibold">{title}</h1>
      <>
        {signup && (
          <label>
            Name
            <input name="name" autoComplete="name" required maxLength={32} />
          </label>
        )}
        {!reset && (
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
        )}
        {(login || reset) && (
          <label>
            {reset ? "New password" : "Password"}
            <input
              type="password"
              name="password"
              required
              minLength={8}
              autoComplete={
                signup || reset ? "new-password" : "current-password"
              }
            />
          </label>
        )}{" "}
        {reset && (
          <label>
            Confirm new password
            <input
              name="confirm"
              autoComplete="new-password"
              type="password"
              minLength={8}
              required
            />
          </label>
        )}
      </>
      {message && <p role="status">{message}</p>}
      <button
        disabled={busy}
        className="rounded-full bg-teal-900 p-3 font-bold text-white disabled:opacity-60"
      >
        {busy ? "Please wait" : title}
      </button>

      {login && !signup && (
        <div className="flex flex-wrap justify-between gap-3 text-sm font-semibold text-teal-900">
          <button
            disabled={busy}
            type="button"
            onClick={() => switchTo("forgot")}
          >
            Forgot password?
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => switchTo("verify")}
          >
            Verify email
          </button>
        </div>
      )}
      {reset && (
        <button type="button" onClick={() => switchTo("forgot")}>
          Request another link
        </button>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          if (!login) {
            history.replaceState(null, "", "/account");
            switchTo("login");
            return;
          }
          mode(!signup);
          show("");
        }}
      >
        {!login
          ? "Back to sign in"
          : signup
            ? "Already registered? Sign in"
            : "Create an account"}
      </button>
    </form>
  );
}
