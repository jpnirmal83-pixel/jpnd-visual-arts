"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, Suspense } from "react";
import { Mail, Palette } from "lucide-react";
import { useAuth } from "../../providers";
import { mockUsers } from "../../../lib/mockData";

function SignInInner() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
  const { signInAsCustomer, signInAsArtist } = useAuth();

  const submit = () => {
    if (!canSubmit) return;

    const trimmedEmail = email.trim().toLowerCase();
    const artistEmails = mockUsers
      .filter((u) => u.role === "artist")
      .map((u) => u.email.toLowerCase());
    const isArtist = artistEmails.includes(trimmedEmail);

    if (isArtist) {
      signInAsArtist();
      router.push("/dashboard/artist");
    } else {
      signInAsCustomer();
      router.push("/");
    }
  };

  const handleReset = () => {
    setEmail("");
    setPassword("");
  };

  const canSubmit = email.trim() && password.length >= 6;

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500 via-pink-500 to-amber-400 text-white shadow-sm">
          <Palette className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Sign in to JPND Visual Art
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Enter your email and password to sign in.
        </p>
      </div>

      <div className="space-y-3 text-sm">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (min 6 chars)"
          className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          disabled={!canSubmit}
          onClick={submit}
          className={`flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium shadow-sm ${
            canSubmit
              ? "bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
              : "cursor-not-allowed bg-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
          }`}
        >
          <Mail className="h-4 w-4" />
          Sign in
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="w-full rounded-full border border-zinc-200 bg-white px-5 py-2.5 text-sm font-medium text-zinc-700 shadow-sm hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          Reset
        </button>
      </div>

      <Link
        href="/auth/admin-login"
        className="block text-center text-xs font-medium text-zinc-700 underline underline-offset-4 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
      >
        Admin login
      </Link>

      <p className="text-center text-xs text-zinc-600 dark:text-zinc-400">
        New here?{" "}
        <Link
          href="/auth/sign-up"
          className="font-medium text-zinc-900 underline underline-offset-4 dark:text-zinc-100"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="text-sm text-zinc-500">Loading…</div>}>
      <SignInInner />
    </Suspense>
  );
}
