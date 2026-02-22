"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useCart } from "../providers";
import { readJson, writeJson } from "../../lib/clientStorage";
import type { Order } from "../../lib/types";

const ORDERS_KEY = "jpnva_local_orders";
const MAX_ORDERS = 50;
const FALLBACK_IMAGE = "/artworks/golden-hour-2.svg";

/** Use placeholder for base64 images to avoid localStorage quota. */
function sanitizeImage(src: string): string {
  if (!src || src.startsWith("data:")) return FALLBACK_IMAGE;
  return src;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clear } = useCart();
  const currency = items[0]?.currency ?? "USD";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [placing, setPlacing] = useState(false);

  const isValid = useMemo(() => {
    return items.length > 0 && name.trim() && email.trim() && address.trim();
  }, [address, email, items.length, name]);

  const placeOrder = async () => {
    if (!isValid) return;
    setPlacing(true);
    await new Promise((r) => setTimeout(r, 400));

    const now = new Date().toISOString();
    const orderId = `lo_${Date.now()}`;

    const order: Order = {
      id: orderId,
      userId: "local_user",
      status: "paid",
      total: subtotal,
      currency,
      items: items.map((i, idx) => ({
        id: `${orderId}_item_${idx}`,
        artworkId: i.artworkId,
        artworkTitle: i.title,
        artworkImage: sanitizeImage(i.image),
        price: i.price,
        quantity: i.quantity,
      })),
      createdAt: now,
      updatedAt: now,
    };

    const existing = readJson<Order[]>(ORDERS_KEY, [])
      .slice(0, MAX_ORDERS - 1)
      .map((o) => ({
        ...o,
        items: o.items.map((it) => ({ ...it, artworkImage: sanitizeImage(it.artworkImage) })),
      }));
    const toSave = [order, ...existing];

    try {
      writeJson(ORDERS_KEY, toSave);
    } catch (e) {
      if (e instanceof DOMException && e.name === "QuotaExceededError") {
        const trimmed = toSave.slice(0, 10).map((o) => ({
          ...o,
          items: o.items.map((it) => ({ ...it, artworkImage: sanitizeImage(it.artworkImage) })),
        }));
        try {
          writeJson(ORDERS_KEY, trimmed);
        } catch {
          setPlacing(false);
          alert("Storage limit reached. Please clear old orders in browser settings or use a different browser.");
          return;
        }
      } else {
        setPlacing(false);
        throw e;
      }
    }

    clear();
    router.push(`/orders/${orderId}`);
  };

  if (items.length === 0) {
    return (
      <div className="space-y-3">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Checkout
        </h1>
        <div className="rounded-3xl border border-dashed border-zinc-300 bg-zinc-50 p-10 text-center dark:border-zinc-700 dark:bg-zinc-950">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Your cart is empty. Add artworks before checking out.
          </p>
          <Link
            href="/browse"
            className="mt-4 inline-flex rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Browse artworks
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Checkout
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Secure checkout UI (payment integration comes next).
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr),minmax(0,0.8fr)]">
        <section className="space-y-4">
          <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-base font-semibold tracking-tight">
              Contact details
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
              />
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                type="email"
                className="rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
              />
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-base font-semibold tracking-tight">
              Shipping address
            </h2>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street, City, State, Country, ZIP"
              className="mt-4 min-h-[110px] w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none placeholder:text-zinc-400 focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500"
            />
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Delivery note (optional)"
              className="mt-3 min-h-[80px] w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none placeholder:text-zinc-400 focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500"
            />
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
              Optional delivery instructions for your order.
            </p>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-semibold tracking-tight">
                  Payment
                </h2>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  Scan the QR code below to pay your order total.
                </p>
                <div className="mt-4 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`upi://pay?pa=demo@jpnv&pn=JPND%20Visual%20Art&am=${subtotal}&cu=${currency}`)}`}
                    alt="Payment QR code"
                    width={200}
                    height={200}
                    className="rounded-xl border border-zinc-200 dark:border-zinc-700"
                  />
                  <div className="text-sm">
                    <p className="font-medium">
                      Total: ${subtotal.toLocaleString()} {currency}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      Use any UPI app to scan and complete payment.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <aside className="h-fit rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-base font-semibold tracking-tight">Summary</h2>
          <div className="mt-4 space-y-3">
            {items.map((i) => (
              <div key={i.artworkId} className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{i.title}</p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    Qty {i.quantity} · By {i.artistName}
                  </p>
                </div>
                <p className="text-sm font-semibold">
                  ${(i.price * i.quantity).toLocaleString()} {i.currency}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-4 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-600 dark:text-zinc-400">Total</span>
              <span className="text-base font-semibold">
                ${subtotal.toLocaleString()} {currency}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={!isValid || placing}
            onClick={placeOrder}
            className={`mt-5 inline-flex w-full items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium shadow-sm transition-colors ${
              !isValid || placing
                ? "cursor-not-allowed bg-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                : "bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            }`}
          >
            {placing ? "Placing order…" : "Place order"}
          </button>

          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
            By placing an order, you agree to our marketplace policies (to be
            added in legal pages later).
          </p>
        </aside>
      </div>
    </div>
  );
}

