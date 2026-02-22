"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingCart } from "lucide-react";
import type { Artwork } from "../../lib/types";
import { useCart } from "../../app/providers";

interface BrowseArtworkCardProps {
  artwork: Artwork;
}

export function BrowseArtworkCard({ artwork }: BrowseArtworkCardProps) {
  const { addItem } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (artwork.stock < 1) return;
    addItem({
      artworkId: artwork.id,
      title: artwork.title,
      image: artwork.images[0],
      price: artwork.price,
      currency: artwork.currency,
      artistName: artwork.artistName,
    });
  };

  return (
    <Link
      href={`/artworks/${artwork.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950"
    >
      <div className="relative h-64 overflow-hidden bg-zinc-100 dark:bg-zinc-900">
        <Image
          src={artwork.images[0]}
          alt={artwork.title}
          fill
          sizes="(min-width: 1024px) 320px, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-200 group-hover:bg-black/40 group-hover:opacity-100">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={artwork.stock < 1}
            className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-zinc-900 shadow-md transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ShoppingCart className="h-4 w-4" />
            Add to cart
          </button>
        </div>
      </div>
      <div className="flex flex-1 flex-col space-y-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
            {artwork.category.replace(/_/g, " ")}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {artwork.medium}
          </p>
        </div>
        <h3 className="line-clamp-1 text-sm font-semibold">{artwork.title}</h3>
        <p className="line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">
          {artwork.description}
        </p>
        <div className="mt-auto flex items-center justify-between pt-2 text-xs">
          <span className="font-semibold">
            ${artwork.price.toLocaleString()} {artwork.currency}
          </span>
          <span className="text-zinc-500 dark:text-zinc-400">
            {artwork.stock > 0 ? `${artwork.stock} in stock` : "Sold out"}
          </span>
        </div>
      </div>
    </Link>
  );
}
