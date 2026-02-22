"use client";

import Link from "next/link";
import Image from "next/image";
import { HeartOff } from "lucide-react";
import { useWishlist } from "../providers";
import { mockArtworks } from "../../lib/mockData";

export default function WishlistPage() {
  const { ids, toggle, clear } = useWishlist();
  const artworks = mockArtworks.filter((a) => ids.includes(a.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Wishlist
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Save artworks you love and revisit them anytime.
          </p>
        </div>

        {ids.length > 0 && (
          <button
            type="button"
            onClick={clear}
            className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 shadow-sm transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
          >
            Clear wishlist
          </button>
        )}
      </div>

      {artworks.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 bg-zinc-50 p-10 text-center dark:border-zinc-700 dark:bg-zinc-950">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-zinc-600 shadow-sm dark:bg-zinc-900 dark:text-zinc-300">
            <HeartOff className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-semibold">No saved artworks</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Explore the marketplace and add pieces to your wishlist.
          </p>
          <Link
            href="/browse"
            className="mt-5 inline-flex rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Browse artworks
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {artworks.map((a) => (
            <div
              key={a.id}
              className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
            >
              <Link href={`/artworks/${a.slug}`} className="block">
                <div className="relative h-52 bg-zinc-100 dark:bg-zinc-900">
                  <Image
                    src={a.images[0]}
                    alt={a.title}
                    fill
                    className="object-cover"
                    sizes="(min-width: 1024px) 320px, 50vw"
                  />
                </div>
                <div className="space-y-1 p-4">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
                    {a.category.replace(/_/g, " ")}
                  </p>
                  <p className="line-clamp-1 text-sm font-semibold">{a.title}</p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    By {a.artistName}
                  </p>
                  <p className="text-xs font-semibold">
                    ${a.price.toLocaleString()} {a.currency}
                  </p>
                </div>
              </Link>
              <div className="border-t border-zinc-200 p-3 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => toggle(a.id)}
                  className="w-full rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

