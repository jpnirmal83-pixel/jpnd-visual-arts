"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import type { Artwork } from "../../lib/types";
import { mockArtworks } from "../../lib/mockData";
import { readJson } from "../../lib/clientStorage";

const ARTWORKS_KEY = "jpnva_admin_artworks";
const APPROVED_ARTWORKS_KEY = "jpnva_approved_artworks";

export function HomeArtworkSections() {
  const [artworks, setArtworks] = useState<Artwork[]>(mockArtworks);
  const [approvedIds, setApprovedIds] = useState<string[] | null>(null);

  useEffect(() => {
    const stored = readJson<Artwork[]>(ARTWORKS_KEY, mockArtworks);
    setArtworks(stored.length > 0 ? stored : mockArtworks);
    const approved = readJson<string[]>(APPROVED_ARTWORKS_KEY, []);
    setApprovedIds(approved);
  }, []);

  const visibleArtworks = useMemo(() => {
    const ids = approvedIds ?? [];
    return artworks.filter((art) => {
      const isAdminArtwork = art.id.startsWith("admin_art_");
      if (!isAdminArtwork) return true;
      return ids.includes(art.id);
    });
  }, [artworks, approvedIds]);

  const trending = visibleArtworks.slice(0, 3);
  const gallery = visibleArtworks.slice(0, 8);

  return (
    <section className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
            Visual art highlights
          </h2>
          <span className="text-xs text-zinc-600 dark:text-zinc-400">
            Swipe sideways to explore
          </span>
        </div>
        <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-2">
          {gallery.map((art) => (
            <div
              key={art.id}
              className="relative h-52 w-40 shrink-0 overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:h-60 sm:w-48"
            >
              <Image
                src={art.images[0]}
                alt={art.title}
                fill
                className="object-cover transition-transform duration-500 hover:scale-105"
                sizes="200px"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent p-2">
                <p className="line-clamp-1 text-[11px] font-medium text-zinc-50">
                  {art.title}
                </p>
                <p className="line-clamp-1 text-[10px] text-zinc-200">
                  {art.artistName}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
          Trending this week
        </h2>
        <div className="flex items-center justify-between gap-2 text-xs text-zinc-600 dark:text-zinc-400">
          <p>Paintings, sculptures, drawings and digital pieces collectors love.</p>
          <Link
            href="/browse?sort=trending"
            className="whitespace-nowrap font-medium text-zinc-700 underline underline-offset-4 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
          >
            View all
          </Link>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {trending.map((art) => (
          <Link
            key={art.id}
            href={`/artworks/${art.slug}`}
            className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950"
          >
            <div className="relative h-52 overflow-hidden">
              <Image
                src={art.images[0]}
                alt={art.title}
                fill
                sizes="(min-width: 1024px) 320px, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="space-y-1.5 p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400">
                {art.category.replace(/_/g, " ")}
              </p>
              <h3 className="line-clamp-1 text-sm font-semibold">
                {art.title}
              </h3>
              <p className="line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">
                {art.description}
              </p>
              <div className="flex items-center justify-between pt-2 text-xs">
                <span className="font-semibold">
                  ${art.price.toLocaleString()}
                </span>
                <span className="text-zinc-500 dark:text-zinc-400">
                  {art.medium}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

