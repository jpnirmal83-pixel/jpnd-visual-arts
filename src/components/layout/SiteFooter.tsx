export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-200 bg-white/80 py-6 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-black/80">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6 lg:px-8">
        <p className="text-center sm:text-left">
          © {new Date().getFullYear()} JPND Visual Art. All rights reserved.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span>High‑curation marketplace for paintings, sculptures & digital art.</span>
        </div>
      </div>
    </footer>
  );
}

