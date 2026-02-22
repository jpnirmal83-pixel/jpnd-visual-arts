"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useCart } from "../providers";

export default function CartPage() {
  const { items, removeItem, setQuantity, subtotal, clear } = useCart();
  const currency = items[0]?.currency ?? "USD";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Cart
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Review your selections and proceed to checkout.
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={clear}
            className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 shadow-sm transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
          >
            Clear cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 bg-zinc-50 p-10 text-center dark:border-zinc-700 dark:bg-zinc-950">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-zinc-600 shadow-sm dark:bg-zinc-900 dark:text-zinc-300">
            <ShoppingCart className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-semibold">Your cart is empty</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Browse artworks and add items to your cart.
          </p>
          <Link
            href="/browse"
            className="mt-5 inline-flex rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Browse artworks
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr),minmax(0,0.7fr)]">
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.artworkId}
                className="grid gap-4 rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:grid-cols-[160px,1fr]"
              >
                <div className="relative h-40 overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-900">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover"
                    sizes="160px"
                  />
                </div>
                <div className="flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      By {item.artistName}
                    </p>
                    <p className="text-xs font-semibold">
                      ${item.price.toLocaleString()} {item.currency}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-2 py-1 dark:border-zinc-700 dark:bg-zinc-950">
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity(item.artworkId, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="rounded-full p-1 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="min-w-6 text-center text-sm font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity(item.artworkId, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="rounded-full p-1 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.artworkId)}
                      className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="h-fit rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-base font-semibold tracking-tight">
              Order summary
            </h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-zinc-600 dark:text-zinc-400">Subtotal</dt>
                <dd className="font-medium">
                  ${subtotal.toLocaleString()} {currency}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-zinc-600 dark:text-zinc-400">
                  Shipping (est.)
                </dt>
                <dd className="font-medium">—</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-zinc-600 dark:text-zinc-400">
                  Taxes (est.)
                </dt>
                <dd className="font-medium">—</dd>
              </div>
              <div className="mt-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                <div className="flex items-center justify-between">
                  <dt className="text-zinc-900 dark:text-zinc-100">Total</dt>
                  <dd className="text-base font-semibold">
                    ${subtotal.toLocaleString()} {currency}
                  </dd>
                </div>
              </div>
            </dl>
            <Link
              href="/checkout"
              className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Checkout
            </Link>
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
              Proceed to checkout to complete your purchase.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}

