"use client";

import { useEffect, useMemo, useState } from "react";
import { Stars } from "../ui/Stars";
import type { Review } from "../../lib/types";
import { mockReviews } from "../../lib/mockData";
import { readJson, writeJson } from "../../lib/clientStorage";

const keyForArtwork = (artworkId: string) => `jpnva_reviews_${artworkId}`;

export function ReviewsSection({ artworkId }: { artworkId: string }) {
  const [localReviews, setLocalReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  useEffect(() => {
    setLocalReviews(readJson<Review[]>(keyForArtwork(artworkId), []));
  }, [artworkId]);

  const reviews = useMemo(() => {
    const seeded = mockReviews.filter((r) => r.artworkId === artworkId);
    return [...localReviews, ...seeded].sort((a, b) =>
      a.createdAt < b.createdAt ? 1 : -1
    );
  }, [artworkId, localReviews]);

  const average =
    reviews.length === 0
      ? 0
      : reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

  const submit = () => {
    if (!comment.trim()) return;
    const next: Review = {
      id: `lr_${Date.now()}`,
      artworkId,
      userId: "local_user",
      userName: "Guest Collector",
      rating,
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    };

    const updated = [next, ...localReviews];
    setLocalReviews(updated);
    writeJson(keyForArtwork(artworkId), updated);
    setComment("");
    setRating(5);
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold tracking-tight sm:text-lg">
          Reviews
        </h2>
        <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
          <Stars value={average} />
          <span>
            {average ? average.toFixed(1) : "—"} ({reviews.length})
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
            Your rating
          </label>
          <div className="flex items-center gap-2">
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="rounded-full border border-zinc-200 bg-white px-3 py-2 text-xs outline-none dark:border-zinc-700 dark:bg-zinc-950"
            >
              {[5, 4, 3, 2, 1].map((v) => (
                <option key={v} value={v}>
                  {v} star{v === 1 ? "" : "s"}
                </option>
              ))}
            </select>
            <Stars value={rating} />
          </div>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr,auto] sm:items-start">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share what you loved about this artwork…"
            className="min-h-[90px] w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none placeholder:text-zinc-400 focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500"
          />
          <button
            type="button"
            onClick={submit}
            className="h-10 rounded-full bg-zinc-900 px-5 text-sm font-medium text-zinc-50 shadow-sm transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Post review
          </button>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-8 text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400">
          No reviews yet. Be the first to leave one.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium">{r.userName}</p>
                <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <Stars value={r.rating} />
                  <span>{new Date(r.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">
                {r.comment}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

