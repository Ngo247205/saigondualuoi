import { getCourseArtwork } from "@/lib/academy/artwork";

export function CourseCover({
  code,
  courseCode,
  size = "sm",
  lang = "vi",
  priority = false,
}: {
  code?: string;
  courseCode?: string;
  size?: "sm" | "lg";
  lang?: "vi" | "en";
  priority?: boolean;
}) {
  const resolved = courseCode ?? code ?? "";
  const art = getCourseArtwork(resolved);
  if (!art) {
    return (
      <div
        className="mb-3 flex aspect-video w-full items-center justify-center rounded-xl border bg-slate-950 font-mono text-xs font-bold text-cyan-300"
        aria-label={resolved}
      >
        {resolved}
      </div>
    );
  }

  const src = size === "lg" ? art.coverLg : art.coverSm;
  const width = size === "lg" ? art.width : art.smWidth;
  const height = size === "lg" ? art.height : art.smHeight;
  const altText = lang === "en" ? art.alt.en : art.alt.vi;

  return (
    <figure className="relative mb-3 aspect-video w-full overflow-hidden rounded-xl border border-border/70 bg-slate-950">
      <img
        src={src}
        srcSet={`${art.coverSm} ${art.smWidth}w, ${art.coverLg} ${art.width}w`}
        sizes={size === "lg" ? "(max-width: 768px) 100vw, 840px" : "(max-width: 640px) 100vw, 380px"}
        alt={altText}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className="h-full w-full object-cover"
      />
      <span className="pointer-events-none absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-slate-950/85 px-1.5 py-1 backdrop-blur-sm">
        <img
          src={art.icon}
          alt=""
          width={20}
          height={20}
          loading="lazy"
          decoding="async"
          className="h-5 w-5 rounded"
        />
        <span className="font-mono text-[10px] font-extrabold tracking-wider text-cyan-200">
          {art.courseCode}
        </span>
      </span>
    </figure>
  );
}
