"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo } from "react";
import { useParams } from "next/navigation";
import { mockArtworks, mockOrders } from "../../../lib/mockData";
import type { Artwork, Order } from "../../../lib/types";
import { readJson } from "../../../lib/clientStorage";

const ORDERS_KEY = "jpnva_local_orders";
const ARTWORKS_KEY = "jpnva_admin_artworks";
const FALLBACK_IMAGE = "/artworks/golden-hour-2.svg";

function statusBadge(status: Order["status"]) {
  const base =
    "inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium";
  switch (status) {
    case "delivered":
      return `${base} border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200`;
    case "paid":
      return `${base} border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/10 dark:text-indigo-200`;
    case "shipped":
      return `${base} border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200`;
    case "cancelled":
      return `${base} border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200`;
    default:
      return `${base} border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200`;
  }
}

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const order = useMemo(() => {
    const local = readJson<Order[]>(ORDERS_KEY, []);
    return (
      local.find((o) => o.id === id) ?? mockOrders.find((o) => o.id === id) ?? null
    );
  }, [id]);

  const artworkImageMap = useMemo(() => {
    const artworks = readJson<Artwork[] | null>(ARTWORKS_KEY, null) ?? mockArtworks;
    const map = new Map<string, string>();
    for (const a of artworks) {
      if (a.images?.[0]) map.set(a.id, a.images[0]);
    }
    return map;
  }, []);

  const getItemImage = (artworkId: string, fallback: string) =>
    artworkImageMap.get(artworkId) ?? fallback ?? FALLBACK_IMAGE;

  if (!order) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Order not found
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          We couldn’t find that order ID.
        </p>
        <Link
          href="/orders"
          className="inline-flex rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Back to orders
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950/40">
        <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
          Thanks for the order. Your order will be delivered within 7 working days.
        </p>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            <Link href="/orders" className="underline underline-offset-4">
              Orders
            </Link>{" "}
            › {order.id}
          </p>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Order {order.id}
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Placed {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <span className={statusBadge(order.status)}>{order.status}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr),minmax(0,0.7fr)]">
        <section className="space-y-4">
          <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-base font-semibold tracking-tight">Items</h2>
            <div className="mt-4 space-y-4">
              {order.items.map((i) => (
                <div
                  key={i.id}
                  className="grid gap-4 sm:grid-cols-[120px,1fr] sm:items-center"
                >
                  <div className="relative h-24 overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-900">
                    <Image
                      src={getItemImage(i.artworkId, i.artworkImage)}
                      alt={i.artworkTitle}
                      fill
                      className="object-cover"
                      sizes="120px"
                    />
                  </div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {i.artworkTitle}
                      </p>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400">
                        Qty {i.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-semibold">
                      ${(i.price * i.quantity).toLocaleString()} {order.currency}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <aside className="h-fit rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-base font-semibold tracking-tight">Totals</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-zinc-600 dark:text-zinc-400">Total</dt>
              <dd className="text-base font-semibold">
                ${order.total.toLocaleString()} {order.currency}
              </dd>
            </div>
          </dl>

          <div className="mt-5 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-300">
            Order tracking and shipping details will appear here.
          </div>
        </aside>
      </div>
    </div>
  );
}

