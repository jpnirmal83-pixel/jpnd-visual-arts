"use client";

import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { mockOrders } from "../../lib/mockData";
import type { Order } from "../../lib/types";
import { readJson } from "../../lib/clientStorage";

const ORDERS_KEY = "jpnva_local_orders";

export default function OrdersPage() {
  const localOrders = readJson<Order[]>(ORDERS_KEY, []);
  const orders = [...localOrders, ...mockOrders];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Orders
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Track your orders and view details.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 bg-zinc-50 p-10 text-center dark:border-zinc-700 dark:bg-zinc-950">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-zinc-600 shadow-sm dark:bg-zinc-900 dark:text-zinc-300">
            <PackageSearch className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-semibold">No orders yet</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            When you checkout, your orders will appear here.
          </p>
          <Link
            href="/browse"
            className="mt-5 inline-flex rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Browse artworks
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Link
              key={o.id}
              href={`/orders/${o.id}`}
              className="block rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-1">
                  <p className="text-sm font-semibold">Order {o.id}</p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    {new Date(o.createdAt).toLocaleString()} · {o.items.length} item
                    {o.items.length === 1 ? "" : "s"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">
                    ${o.total.toLocaleString()} {o.currency}
                  </p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    Status: {o.status}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

