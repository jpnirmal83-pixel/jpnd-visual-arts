"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { mockArtworks } from "../../lib/mockData";
import type { Artwork, ArtworkCategory } from "../../lib/types";
import { readJson } from "../../lib/clientStorage";
import { BrowseArtworkCard } from "../../components/artworks/BrowseArtworkCard";
import { useCart } from "../providers";

const ARTWORKS_KEY = "jpnva_admin_artworks";
const APPROVED_ARTWORKS_KEY = "jpnva_approved_artworks";

const categories: { value: ArtworkCategory | "all"; label: string }[] = [
  { value: "all", label: "All artworks" },
  { value: "painting", label: "Paintings" },
  { value: "sculpture", label: "Sculptures" },
  { value: "drawing", label: "Drawings" },
  { value: "limited_edition_print", label: "Limited edition prints" },
  { value: "digital_art", label: "Digital art" },
];

export default function BrowsePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ArtworkCategory | "all">("all");
  const [artworks, setArtworks] = useState<Artwork[]>(mockArtworks);
  const [approvedIds, setApprovedIds] = useState<string[] | null>(null);
  const { items, subtotal } = useCart();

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

  const filtered = useMemo(() => {
    return visibleArtworks.filter((art) => {
      if (category !== "all" && art.category !== category) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        art.title.toLowerCase().includes(q) ||
        art.artistName.toLowerCase().includes(q) ||
        art.medium.toLowerCase().includes(q) ||
        art.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [visibleArtworks, category, query]);

  return (
    <div className={`space-y-6 ${items.length > 0 ? "pb-24" : ""}`}>
      <div className="space-y-2">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Browse artworks
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Filter by category, medium or search across titles, tags and artists.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-3 text-sm shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <input
          type="search"
          placeholder="Search by artwork, artist, medium or tags…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="min-w-0 flex-1 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs outline-none ring-0 placeholder:text-zinc-400 focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 sm:text-sm"
        />
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setCategory(cat.value)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors sm:text-xs ${
                category === cat.value
                  ? "border-zinc-900 bg-zinc-900 text-zinc-50 dark:border-zinc-50 dark:bg-zinc-50 dark:text-zinc-900"
                  : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Showing {filtered.length} of {visibleArtworks.length} artworks
        </p>
        {filtered.length === 0 ? (
          <div className="flex items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-10 text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400">
            No artworks match your filters yet. Try a different category or
            keyword.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((art) => (
              <BrowseArtworkCard key={art.id} artwork={art} />
            ))}
          </div>
        )}
      </div>

      {items.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-zinc-200 bg-white/95 py-4 shadow-lg backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/95">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div>
              <p className="text-sm font-semibold">
                {items.length} item{items.length !== 1 ? "s" : ""} in cart
              </p>
              <p className="text-lg font-bold">
                Total: ${subtotal.toLocaleString()} {items[0]?.currency ?? "USD"}
              </p>
            </div>
            <Link
              href="/cart"
              className="inline-flex items-center justify-center rounded-full bg-zinc-900 px-6 py-2.5 text-sm font-medium text-zinc-50 shadow-sm transition hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              View cart & checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

