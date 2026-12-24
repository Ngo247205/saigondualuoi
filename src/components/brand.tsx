import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-cyan-400 text-lg font-black text-white shadow-md shadow-violet-500/20",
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
          <span className="brand-name bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500 bg-clip-text text-lg font-black tracking-tight text-transparent dark:from-violet-400 dark:via-fuchsia-400 dark:to-cyan-300">
            saigondualuoi
          </span>
          <span className="brand-tagline mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Giao lưu & giải trí
          </span>
        </span>
      ) : null}
    </span>
  );
}
