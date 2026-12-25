import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-300/35 bg-gradient-to-br from-cyan-400 via-blue-600 to-indigo-700 font-mono text-lg font-black text-white shadow-[0_0_20px_-4px_rgba(34,211,238,0.65)]",
        className,
      )}
    >
      S
    </span>
  );
}

export function Brand({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <BrandMark />
      {!compact ? (
        <span className="flex flex-col leading-none">
          <span className="brand-name bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 bg-clip-text text-lg font-black tracking-tight text-transparent dark:from-cyan-300 dark:via-sky-400 dark:to-indigo-400">
            saigondualuoi
          </span>
          <span className="brand-tagline mt-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            IT Academy · Tech Lab
          </span>
        </span>
      ) : null}
    </span>
  );
}
