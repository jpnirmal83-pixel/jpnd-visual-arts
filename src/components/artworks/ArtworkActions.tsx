"use client";

import { Heart, ShoppingCart } from "lucide-react";
import { clsx } from "clsx";
import type { Artwork } from "../../lib/types";
import { useCart, useWishlist } from "../../app/providers";

export function ArtworkActions({ artwork }: { artwork: Artwork }) {
  const { addItem } = useCart();
  const { toggle, has } = useWishlist();
  const wished = has(artwork.id);

  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={() =>
          addItem({
            artworkId: artwork.id,
            title: artwork.title,
            image: artwork.images[0],
            price: artwork.price,
            currency: artwork.currency,
            artistName: artwork.artistName,
          })
        }
        disabled={artwork.stock <= 0}
        className={clsx(
          "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium shadow-sm transition-colors",
          artwork.stock <= 0
            ? "cursor-not-allowed bg-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
            : "bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        )}
      >
        <ShoppingCart className="h-4 w-4" />
        {artwork.stock <= 0 ? "Sold out" : "Add to cart"}
      </button>

      <button
        type="button"
        onClick={() => toggle(artwork.id)}
        className={clsx(
          "inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-medium shadow-sm transition-colors",
          wished
            ? "border-pink-300 bg-pink-50 text-pink-700 hover:bg-pink-100 dark:border-pink-500/40 dark:bg-pink-500/10 dark:text-pink-200 dark:hover:bg-pink-500/15"
            : "border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
        )}
      >
        <Heart className={clsx("h-4 w-4", wished && "fill-current")} />
        {wished ? "Wishlisted" : "Wishlist"}
      </button>
    </div>
  );
}

