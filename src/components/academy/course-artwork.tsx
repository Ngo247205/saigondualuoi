import * as React from "react";
import { getCourseArtwork } from "@/lib/academy/artwork";

export function CourseIcon({
  courseCode,
  lang = "vi",
  size = 44,
  className = "",
}: {
  courseCode: string;
  lang?: "vi" | "en";
  size?: number;
  className?: string;
}) {
  const art = getCourseArtwork(courseCode);
  if (!art) return null;
  return (
    <img
      src={art.icon}
      alt={lang === "en" ? art.alt.en : art.alt.vi}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      className={`shrink-0 rounded-xl ${className}`}
    />
  );
}

export function CourseCover({
  courseCode,
  lang = "vi",
  priority = false,
  size = "sm",
  className = "",
}: {
  courseCode: string;
  lang?: "vi" | "en";
  priority?: boolean;
  size?: "sm" | "lg";
  className?: string;
}) {
  const art = getCourseArtwork(courseCode);
  if (!art) return null;
  const src = size === "lg" ? art.coverLg : art.coverSm;
  const w = size === "lg" ? art.width : art.smWidth;
  const h = size === "lg" ? art.height : art.smHeight;

  return (
    <img
      src={src}
      srcSet={`${art.coverSm} ${art.smWidth}w, ${art.coverLg} ${art.width}w`}
      sizes={size === "lg" ? "(max-width: 768px) 100vw, 840px" : "(max-width: 640px) 100vw, 380px"}
      alt={lang === "en" ? art.alt.en : art.alt.vi}
      width={w}
      height={h}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={`aspect-video w-full rounded-xl object-cover ${className}`}
    />
  );
}
