"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const submit = () => {
    if (!email.trim()) return;
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900 text-zinc-50 shadow-sm dark:bg-zinc-50 dark:text-zinc-900">
          <Mail className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Reset your password
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Enter your email and we’ll send a reset link.
        </p>
      </div>

      <div className="space-y-3 text-sm">
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          type="email"
          className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
        />
      </div>

      <button
        type="button"
        disabled={!email.trim()}
        onClick={submit}
        className={`w-full rounded-full px-5 py-2.5 text-sm font-medium shadow-sm ${
          email.trim()
            ? "bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            : "cursor-not-allowed bg-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
        }`}
      >
        Send reset link
      </button>

      {sent && (
        <p className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200">
          Check your email for a password reset link.
        </p>
      )}

      <p className="text-center text-xs text-zinc-600 dark:text-zinc-400">
        Remember your password?{" "}
        <Link
          href="/auth/sign-in"
          className="font-medium text-zinc-900 underline underline-offset-4 dark:text-zinc-100"
        >
          Back to sign in
        </Link>
      </p>
    </div>
  );
}

