import { Star } from "lucide-react";
import { clsx } from "clsx";

export function Stars({
  value,
  outOf = 5,
  size = "sm",
}: {
  value: number;
  outOf?: number;
  size?: "sm" | "md";
}) {
  const iconClass = size === "md" ? "h-5 w-5" : "h-4 w-4";

  return (
    <div className="inline-flex items-center gap-0.5">
      {Array.from({ length: outOf }).map((_, idx) => {
        const filled = idx + 1 <= Math.round(value);
        return (
          <Star
            key={idx}
            className={clsx(
              iconClass,
              filled ? "fill-amber-400 text-amber-400" : "text-zinc-300 dark:text-zinc-700"
            )}
          />
        );
      })}
    </div>
  );
}

