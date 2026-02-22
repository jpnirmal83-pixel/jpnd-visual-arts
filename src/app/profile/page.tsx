"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, ShieldQuestion } from "lucide-react";
import { useAuth } from "../providers";
import { readJson, writeJson } from "../../lib/clientStorage";

const ARTIST_VERIFICATION_KEY = "jpnva_artist_verification";

type VerificationState = "unverified" | "pending" | "verified";

export default function ProfilePage() {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [verification, setVerification] = useState<VerificationState>("unverified");

  useEffect(() => {
    if (user) {
      setName(user.name);
      if (user.role === "artist") {
        const stored = readJson<Record<string, VerificationState>>(
          ARTIST_VERIFICATION_KEY,
          {}
        );
        const fromStore = stored[user.id];
        if (fromStore) {
          setVerification(fromStore);
        } else if (user.verifiedArtist) {
          setVerification("verified");
        } else {
          setVerification("unverified");
        }
      }
    }
  }, [user]);

  if (!user) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Profile
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          You need to sign in to view your profile.
        </p>
        <Link
          href="/auth/sign-in"
          className="inline-flex rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Go to sign in
        </Link>
      </div>
    );
  }

  const avatarFallback = "/avatars/customer-1.svg";
  const avatar = user.avatarUrl ?? avatarFallback;

  const saveVerification = (state: VerificationState) => {
    if (user.role !== "artist") return;
    const map = readJson<Record<string, VerificationState>>(
      ARTIST_VERIFICATION_KEY,
      {}
    );
    const updated = { ...map, [user.id]: state };
    writeJson(ARTIST_VERIFICATION_KEY, updated);
    setVerification(state);
  };

  const requestVerification = () => saveVerification("pending");

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Profile
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Manage your account details and, if you’re an artist, your verification
          status.
        </p>
      </div>

      <div className="flex items-center gap-4 rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="relative h-14 w-14 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-900">
          <Image src={avatar} alt={user.name} fill className="object-cover" />
        </div>
        <div className="space-y-0.5">
          <p className="text-sm font-semibold">{user.name}</p>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            {user.email}
          </p>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            Role: {user.role}
          </p>
        </div>
      </div>

      <div className="space-y-3 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="text-base font-semibold tracking-tight">
          Basic information
        </h2>
        <div className="space-y-3 text-sm">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
          />
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Update your profile details here.
          </p>
        </div>
      </div>

      {user.role === "artist" && (
        <div className="space-y-3 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-200">
              {verification === "verified" ? (
                <ShieldCheck className="h-5 w-5" />
              ) : (
                <ShieldQuestion className="h-5 w-5" />
              )}
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-semibold tracking-tight">
                Artist verification
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Verified artists get higher visibility and access to premium
                features. Approval is handled by the admin panel.
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Status:{" "}
                <span className="font-medium">
                  {verification === "verified"
                    ? "Verified"
                    : verification === "pending"
                    ? "Pending review"
                    : "Not verified"}
                </span>
              </p>
            </div>
          </div>

          {verification === "unverified" && (
            <button
              type="button"
              onClick={requestVerification}
              className="mt-2 inline-flex items-center justify-center rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Request verification
            </button>
          )}

          {verification === "pending" && (
            <p className="mt-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
              Your verification request is pending. In the admin dashboard, this
              artist will appear in the “Approve artists” queue.
            </p>
          )}

          {verification === "verified" && (
            <p className="mt-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200">
              You are a verified artist on the platform.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

