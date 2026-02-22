"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { mockUsers, mockArtworks } from "../../lib/mockData";
import type { Artwork, User } from "../../lib/types";
import { readJson } from "../../lib/clientStorage";
import { useAuth } from "../providers";
import { ShieldCheck } from "lucide-react";
import { ARTISTS_KEY } from "../../lib/constants";

const ARTWORKS_KEY = "jpnva_admin_artworks";

function slugify(s: string) {
  return s
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "artist";
}

export default function ArtistsPage() {
  const { user } = useAuth();
  const [storedArtists, setStoredArtists] = useState<User[]>([]);
  const [storedArtworks, setStoredArtworks] = useState<Artwork[]>([]);

  useEffect(() => {
    const artists = readJson<User[] | null>(ARTISTS_KEY, null);
    setStoredArtists(artists && artists.length > 0 ? artists : mockUsers.filter((u) => u.role === "artist"));
    const artworks = readJson<Artwork[] | null>(ARTWORKS_KEY, null);
    setStoredArtworks(artworks && artworks.length > 0 ? artworks : mockArtworks);
  }, []);

  const artists = useMemo(() => {
    const byId = new Map<string, User>();
    const seed = mockUsers.filter((u) => u.role === "artist");
    const fromStorage = storedArtists.length > 0 ? storedArtists : seed;
    fromStorage.forEach((a) => byId.set(a.id, a));

    storedArtworks.forEach((aw) => {
      const existing = byId.has(aw.artistId);
      if (!existing) {
        const syntheticId = aw.artistId === "admin_manual" ? `aw_${slugify(aw.artistName)}` : aw.artistId;
        if (!byId.has(syntheticId)) {
          byId.set(syntheticId, {
            id: syntheticId,
            name: aw.artistName,
            email: "",
            role: "artist",
          });
        }
      }
    });

    return Array.from(byId.values());
  }, [storedArtists, storedArtworks]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Artists
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Discover and connect with artists selling on JPND Visual Art.
          </p>
        </div>

        {user?.role === "artist" && (
          <Link
            href="/dashboard/artist"
            className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            My Artist Dashboard
          </Link>
        )}
      </div>

      {artists.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 bg-zinc-50 p-10 text-center dark:border-zinc-700 dark:bg-zinc-950">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            No artists on the platform yet. Check back soon.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {artists.map((artist) => {
            const artworkCount = storedArtworks.filter(
              (a) => a.artistId === artist.id || a.artistName === artist.name
            ).length;
            return (
              <Link
                key={artist.id}
                href={`/artists/${artist.id}`}
                className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="flex items-center gap-4 p-5">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-900">
                    <Image
                      src={artist.avatarUrl ?? "/avatars/customer-1.svg"}
                      alt={artist.name}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{artist.name}</p>
                      {artist.verifiedArtist && (
                        <ShieldCheck
                          className="h-4 w-4 shrink-0 text-indigo-500"
                          aria-label="Verified artist"
                        />
                      )}
                    </div>
                    <p className="truncate text-xs text-zinc-600 dark:text-zinc-400">
                      {artist.email}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
                      {artworkCount} artwork{artworkCount === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
