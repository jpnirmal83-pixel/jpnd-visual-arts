import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";
import { HomeArtworkSections } from "../components/home/HomeArtworkSections";

export default function Home() {

  return (
    <div className="relative space-y-10">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[url('/artworks/golden-hour-2.svg')] bg-cover bg-center opacity-10 dark:opacity-0" />
      <section className="grid gap-8 md:grid-cols-[minmax(0,1.6fr),minmax(0,1fr)] md:items-center">
        <div className="space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-300/70 bg-amber-50/70 px-3 py-1 text-xs font-medium text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            Curated visual art marketplace
          </p>
          <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            Collect museum‑quality art directly from independent artists.
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
            Paintings, sculptures, drawings, limited edition prints and digital
            art — verified artists, secure checkout, and gallery‑grade
            presentation designed for serious collectors.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/browse"
              className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-50 shadow-sm transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Browse artworks
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/auth/sign-up?role=artist"
              className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 py-2 text-xs font-medium text-zinc-800 shadow-sm transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900 sm:text-sm"
            >
              Become an artist
            </Link>
          </div>
          <dl className="grid max-w-lg grid-cols-3 gap-4 text-xs text-zinc-600 dark:text-zinc-400 sm:text-sm">
            <div>
              <dt className="font-medium text-zinc-900 dark:text-zinc-100">
                5+ categories
              </dt>
              <dd>Paintings, sculptures, digital art & more.</dd>
            </div>
            <div>
              <dt className="font-medium text-zinc-900 dark:text-zinc-100">
                Curated artists
              </dt>
              <dd>Verification and portfolio review.</dd>
            </div>
            <div>
              <dt className="font-medium text-zinc-900 dark:text-zinc-100">
                Collector‑ready
              </dt>
              <dd>High‑res imagery & provenance.</dd>
            </div>
          </dl>
        </div>
        <div className="relative hidden h-[320px] overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-100 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 md:block">
          <Image
            src="/artworks/golden-hour-1.svg"
            alt="Featured artwork"
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 460px, 100vw"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 space-y-1 text-xs text-zinc-100">
            <p className="font-medium">Golden Hour Cityscape</p>
            <p className="text-zinc-200">Oil on Canvas · 36 × 24 in</p>
            <p className="text-zinc-300">By Aarav Mehta · $950</p>
          </div>
        </div>
      </section>

      <HomeArtworkSections />
    </div>
  );
}

