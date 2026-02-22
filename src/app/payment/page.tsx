"use client";

import Link from "next/link";
import { CreditCard } from "lucide-react";

const PAYMENT_QR_URL =
  "https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=" +
  encodeURIComponent("upi://pay?pa=demo@jpnv&pn=JPND%20Visual%20Art&am=1&cu=INR");

export default function PaymentPage() {
  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-500 to-teal-600 text-white shadow-sm">
          <CreditCard className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Demo Payment (₹1)
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Scan the QR code below to pay ₹1 for demo payment.
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <img
          src={PAYMENT_QR_URL}
          alt="Payment QR code for 1 rupee"
          width={280}
          height={280}
          className="mx-auto rounded-xl border border-zinc-200 dark:border-zinc-700"
        />
        <p className="mt-4 text-center text-xs text-zinc-500 dark:text-zinc-400">
          Use any UPI app to scan and pay ₹1
        </p>
      </div>

      <div className="text-center">
        <Link
          href="/"
          className="text-sm font-medium text-zinc-600 underline underline-offset-4 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          ← Back to home
        </Link>
      </div>
    </div>
  );
}
