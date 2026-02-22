"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Shield, Mail } from "lucide-react";
import { useAuth } from "../../providers";

const PERMANENT_ADMIN_EMAIL = "jpnirmal8304@gmail.com";
const PERMANENT_ADMIN_PASSWORD = "Jpnirmal1109!&8304";

export default function AdminLoginPage() {
  const { signInAsAdmin } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState(PERMANENT_ADMIN_EMAIL);
  const [password, setPassword] = useState(PERMANENT_ADMIN_PASSWORD);

  const handleSubmit = () => {
    // Simple front-end check for the permanent admin credentials.
    if (email === PERMANENT_ADMIN_EMAIL && password === PERMANENT_ADMIN_PASSWORD) {
      signInAsAdmin();
      router.push("/dashboard/admin");
    } else {
      alert("Invalid admin credentials.");
    }
  };

  const handleReset = () => {
    setEmail("");
    setPassword("");
  };

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900 text-zinc-50 shadow-sm dark:bg-zinc-50 dark:text-zinc-900">
          <Shield className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Admin login
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Enter your admin credentials to access the dashboard.
        </p>
      </div>

      <div className="space-y-3 text-sm">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Admin email"
          className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handleSubmit}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          <Mail className="h-4 w-4" />
          Log in as admin
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="w-full rounded-full border border-zinc-200 bg-white px-5 py-2.5 text-sm font-medium text-zinc-700 shadow-sm hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          Reset
        </button>
      </div>

      <p className="text-center text-xs text-zinc-600 dark:text-zinc-400">
        Need a regular user account?{" "}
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

