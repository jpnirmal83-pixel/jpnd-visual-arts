import Link from "next/link";
import Image from "next/image";
import type { Artwork } from "../../lib/types";

interface ArtworkCardProps {
  artwork: Artwork;
}

export function ArtworkCard({ artwork }: ArtworkCardProps) {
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

