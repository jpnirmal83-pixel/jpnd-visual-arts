"use client";

import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { mockUsers, mockArtworks } from "../../../lib/mockData";
import type { Artwork, User } from "../../../lib/types";
import { readJson } from "../../../lib/clientStorage";
import { ArtworkCard } from "../../../components/artworks/ArtworkCard";
import { ShieldCheck } from "lucide-react";
import { ARTISTS_KEY } from "../../../lib/constants";

const ARTWORKS_KEY = "jpnva_admin_artworks";

function slugify(s: string) {
  return s.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "artist";
}

export default function ArtistProfilePage() {
  const params = useParams<{ id: string }>();
  const [storedArtists, setStoredArtists] = useState<User[]>([]);
  const [storedArtworks, setStoredArtworks] = useState<Artwork[]>([]);

  useEffect(() => {
    const artists = readJson<User[] | null>(ARTISTS_KEY, null);
    setStoredArtists(artists && artists.length > 0 ? artists : mockUsers.filter((u) => u.role === "artist"));
    const artworks = readJson<Artwork[] | null>(ARTWORKS_KEY, null);
    setStoredArtworks(artworks && artworks.length > 0 ? artworks : mockArtworks);
  }, []);

  const { artist, artworks } = useMemo(() => {
    const byId = new Map<string, User>();
    const seed = mockUsers.filter((u) => u.role === "artist");
    const fromStorage = storedArtists.length > 0 ? storedArtists : seed;
    fromStorage.forEach((a) => byId.set(a.id, a));

    storedArtworks.forEach((aw) => {
      if (!byId.has(aw.artistId)) {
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

    const found = byId.get(params.id);
    const arts = storedArtworks.filter((a) => a.artistId === params.id || (a.artistId === "admin_manual" && params.id === `aw_${slugify(a.artistName)}`));
    return { artist: found ?? null, artworks: arts };
  }, [params.id, storedArtists, storedArtworks]);

  if (!artist) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Artist not found
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          This artist may no longer be on the platform.
        </p>
        <Link
          href="/artists"
          className="inline-flex rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Back to artists
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start gap-6">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-900">
          <Image
            src={artist.avatarUrl ?? "/avatars/customer-1.svg"}
            alt={artist.name}
            fill
            className="object-cover"
            sizes="96px"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
              {artist.name}
            </h1>
            {artist.verifiedArtist && (
              <ShieldCheck
                className="h-5 w-5 text-indigo-500"
                aria-label="Verified artist"
              />
            )}
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {artist.email}
          </p>
          <p className="text-sm text-zinc-500 dark:text-zinc-500">
            {artworks.length} artwork{artworks.length === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      <section>
        <h2 className="mb-4 text-base font-semibold tracking-tight">
          Artworks
        </h2>
        {artworks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400">
            No artworks yet.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {artworks.map((a) => (
              <ArtworkCard key={a.id} artwork={a} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
