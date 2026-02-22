import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { mockArtworks } from "../../../lib/mockData";
import { Stars } from "../../../components/ui/Stars";
import { ArtworkActions } from "../../../components/artworks/ArtworkActions";
import { ReviewsSection } from "../../../components/artworks/ReviewsSection";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artwork = mockArtworks.find((a) => a.slug === slug);
  if (!artwork) return {};

  return {
    title: `${artwork.title} – JPND Visual Art`,
    description: artwork.description,
  };
}

export default async function ArtworkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artwork = mockArtworks.find((a) => a.slug === slug);
  if (!artwork) notFound();

  const related = mockArtworks.filter(
    (a) => a.id !== artwork.id && a.category === artwork.category
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
        <div className="flex items-center gap-2">
          <Link href="/browse" className="underline underline-offset-4">
            Browse
          </Link>
          <span>›</span>
          <span className="capitalize">{artwork.category.replace(/_/g, " ")}</span>
        </div>
        <div className="flex items-center gap-2">
          <Stars value={artwork.averageRating} />
          <span>
            {artwork.averageRating.toFixed(1)} ({artwork.reviewCount})
          </span>
        </div>
      </div>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr),minmax(0,0.8fr)]">
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <div className="relative h-[320px] sm:h-[420px] lg:h-[520px]">
              <Image
                src={artwork.images[0]}
                alt={artwork.title}
                fill
                priority
                className="object-cover"
                sizes="(min-width: 1024px) 720px, 100vw"
              />
            </div>
          </div>
          {artwork.images.length > 1 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {artwork.images.slice(1).map((src) => (
                <div
                  key={src}
                  className="relative h-40 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <Image
                    src={src}
                    alt={`${artwork.title} additional view`}
                    fill
                    className="object-cover"
                    sizes="(min-width: 1024px) 360px, 50vw"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-xs uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
              {artwork.medium}
            </p>
            <h1 className="mt-2 text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
              {artwork.title}
            </h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              By{" "}
              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                {artwork.artistName}
              </span>
            </p>

            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-xl font-semibold tracking-tight">
                ${artwork.price.toLocaleString()}{" "}
                <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                  {artwork.currency}
                </span>
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {artwork.stock > 0 ? `${artwork.stock} in stock` : "Sold out"}
              </p>
            </div>

            <div className="mt-4">
              <ArtworkActions artwork={artwork} />
            </div>

            <dl className="mt-5 grid gap-3 text-sm">
              <div className="flex items-start justify-between gap-4">
                <dt className="text-zinc-500 dark:text-zinc-400">Category</dt>
                <dd className="font-medium capitalize">
                  {artwork.category.replace(/_/g, " ")}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-zinc-500 dark:text-zinc-400">Dimensions</dt>
                <dd className="font-medium">{artwork.dimensions}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-zinc-500 dark:text-zinc-400">Tags</dt>
                <dd className="flex flex-wrap justify-end gap-1.5">
                  {artwork.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                    >
                      {t}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-base font-semibold tracking-tight">
              About this artwork
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {artwork.description}
            </p>
          </div>
        </div>
      </section>

      <ReviewsSection artworkId={artwork.id} />

      {related.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold tracking-tight sm:text-lg">
              More in this category
            </h2>
            <Link
              href={`/browse?category=${artwork.category}`}
              className="text-xs font-medium text-zinc-600 underline underline-offset-4 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              View category
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((a) => (
              <Link
                key={a.id}
                href={`/artworks/${a.slug}`}
                className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="relative h-44 overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                  <Image
                    src={a.images[0]}
                    alt={a.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(min-width: 1024px) 320px, 50vw"
                  />
                </div>
                <div className="space-y-1.5 p-4">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
                    {a.category.replace(/_/g, " ")}
                  </p>
                  <p className="line-clamp-1 text-sm font-semibold">{a.title}</p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    ${a.price.toLocaleString()} {a.currency}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

