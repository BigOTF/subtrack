"use client";
import { useState } from "react";
import { createAuthClient } from "@neondatabase/auth/next";
const client = createAuthClient();
export function AccountForm({ email }: { email?: string }) {
  const [signup, mode] = useState(false);
  const [busy, pending] = useState(false);
  const [message, show] = useState("");
  async function submit(data: FormData) {
    pending(true);
    show("");
    try {
      if (email) {
        const result = await client.signOut();
        if (result.error) throw Error();
        sessionStorage.removeItem("subtrack.mode");
        location.replace("/");
        return;
      }
      const credentials = {
        email: String(data.get("email")).trim(),
        password: String(data.get("password")),
        callbackURL: location.origin + "/dashboard",
      };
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
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void submit(new FormData(e.currentTarget));
      }}
      className="mt-6 grid gap-4 [&_input]:mt-1 [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-black/20 [&_input]:p-3 [&_button]:cursor-pointer"
    >
      <h1 className="text-3xl font-semibold">
        {email ? "My account" : signup ? "Create account" : "Sign in"}
      </h1>
      {email ? (
        <p className="break-all">{email}</p>
      ) : (
        <>
          {signup && (
            <label>
              Name
              <input name="name" autoComplete="name" required maxLength={32} />
            </label>
          )}
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              required
              minLength={8}
              autoComplete={signup ? "new-password" : "current-password"}
            />
          </label>
        </>
      )}
      {message && <p role="status">{message}</p>}
      <button
        disabled={busy}
        className="rounded-full bg-teal-900 p-3 font-bold text-white disabled:opacity-60"
      >
        {busy
          ? "Please wait"
          : email
            ? "Sign out"
            : signup
              ? "Create account"
              : "Sign in"}
      </button>
      {!email && (
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            mode(!signup);
            show("");
          }}
        >
          {signup ? "Already registered? Sign in" : "Create an account"}
        </button>
      )}
    </form>
  );
}
