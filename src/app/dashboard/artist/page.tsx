"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "../../providers";
import { mockArtworks, mockOrders } from "../../../lib/mockData";
import type { ArtworkCategory, DashboardMetric } from "../../../lib/types";

const categories: { value: ArtworkCategory; label: string }[] = [
  { value: "painting", label: "Painting" },
  { value: "sculpture", label: "Sculpture" },
  { value: "drawing", label: "Drawing" },
  { value: "limited_edition_print", label: "Limited edition print" },
  { value: "digital_art", label: "Digital art" },
];

export default function ArtistDashboardPage() {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [medium, setMedium] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("1");
  const [category, setCategory] = useState<ArtworkCategory>("painting");
  const [tags, setTags] = useState("");

  const isArtist = user?.role === "artist";

  const myArtworks = useMemo(() => {
    if (!isArtist || !user) return [];
    return mockArtworks.filter((a) => a.artistId === user.id);
  }, [isArtist, user]);

  const myOrders = useMemo(() => {
    if (!isArtist) return [];
    return mockOrders.filter((o) =>
      o.items.some((i) => myArtworks.some((a) => a.id === i.artworkId))
    );
  }, [isArtist, myArtworks]);

  const metrics: DashboardMetric[] = useMemo(() => {
    if (!isArtist) return [];
    const totalSales = myOrders.reduce((sum, o) => sum + o.total, 0);
    const piecesSold = myOrders.reduce(
      (sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0),
      0
    );
    const views = myArtworks.reduce((sum, a) => sum + a.views, 0);

    return [
      {
        label: "Total sales",
        value: `$${totalSales.toLocaleString()} USD`,
        trend: "up",
        delta: "+18% vs. last month",
      },
      {
        label: "Pieces sold",
        value: piecesSold.toString(),
        trend: "up",
        delta: "+3 collectors",
      },
      {
        label: "Artwork views",
        value: views.toLocaleString(),
        trend: "neutral",
      },
    ];
  }, [isArtist, myArtworks, myOrders]);

  if (!isArtist) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Artist dashboard
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          You must be signed in as an artist to access this page.
        </p>
        <Link
          href="/auth/sign-in?as=artist"
          className="inline-flex rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Sign in as artist
        </Link>
      </div>
    );
  }

  const handleCreate = () => {
    setTitle("");
    setDescription("");
    setMedium("");
    setDimensions("");
    setPrice("");
    setStock("1");
    setTags("");
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Artist dashboard
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Manage your artworks and monitor performance.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
          >
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {m.label}
            </p>
            <p className="mt-2 text-lg font-semibold">{m.value}</p>
            {m.delta && (
              <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-300">
                {m.delta}
              </p>
            )}
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr),minmax(0,0.8fr)]">
        <div className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-base font-semibold tracking-tight">
            Upload new artwork
          </h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            Upload multiple images and describe the piece.
          </p>
          <div className="space-y-3 text-sm">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              className="min-h-[100px] w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 outline-none placeholder:text-zinc-400 focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={medium}
                onChange={(e) => setMedium(e.target.value)}
                placeholder="Medium (Oil, Acrylic, Marble, etc.)"
                className="rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
              />
              <input
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                placeholder="Dimensions (e.g. 36 x 24 in)"
                className="rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Price (USD)"
                type="number"
                className="rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
              />
              <input
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="Stock"
                type="number"
                className="rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ArtworkCategory)}
                className="rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              >
                {categories.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="file"
              multiple
              className="w-full rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-3 py-4 text-xs text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
            />
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Tags (comma separated)"
              className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
            />
          </div>
          <button
            type="button"
            onClick={handleCreate}
            className="mt-2 inline-flex rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Save as draft
          </button>
        </div>

        <div className="space-y-3 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-base font-semibold tracking-tight">
            Your artworks
          </h2>
          {myArtworks.length === 0 ? (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Your published artworks will appear here.
            </p>
          ) : (
            <div className="space-y-3 text-sm">
              {myArtworks.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
                >
                  <div>
                    <p className="text-sm font-medium">{a.title}</p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      {a.category} · {a.medium}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      Views: {a.views}
                    </p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      Sales: {a.totalSales}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

