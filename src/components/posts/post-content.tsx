"use client";

import * as React from "react";

const TOKEN_RE = /(https:\/\/[^\s<>"']+|#[0-9A-Za-zÀ-ỹ_]{2,40})/g;

function trimTrailingPunctuation(raw: string): { core: string; trailing: string } {
  let core = raw;
  let trailing = "";
  while (core.length > 0 && /[.,!?;:)\]]$/.test(core)) {
    trailing = core.slice(-1) + trailing;
    core = core.slice(0, -1);
  }
  return { core, trailing };
}

export function extractHashtags(text: string): string[] {
  const tags = new Set<string>();
  for (const match of text.matchAll(/(^|\s)(#[0-9A-Za-zÀ-ỹ_]{2,40})/g)) {
    if (match[2]) tags.add(match[2].toLocaleLowerCase("vi"));
  }
  return [...tags];
}

export function PostContent({
  text,
  onHashtagClick,
  className = "whitespace-pre-wrap break-words text-[15px] leading-relaxed",
}: {
  text: string;
  onHashtagClick?: (tag: string) => void;
  className?: string;
}) {
  if (!text) return null;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(TOKEN_RE)) {
    const start = match.index ?? 0;
    const raw = match[0];

    if (start > lastIndex) {
      nodes.push(text.slice(lastIndex, start));
    }

    if (raw.startsWith("https://")) {
      const { core, trailing } = trimTrailingPunctuation(raw);
      let validUrl: string | null = null;
      try {
        const parsed = new URL(core);
        if (parsed.protocol === "https:") validUrl = parsed.toString();
      } catch {
        validUrl = null;
      }

      if (validUrl) {
        nodes.push(
          <a
            key={`${start}-url`}
            href={validUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="font-medium text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary"
          >
            {core}
          </a>,
        );
        if (trailing) nodes.push(trailing);
      } else {
        nodes.push(raw);
      }
    } else if (raw.startsWith("#")) {
      const normalized = raw.toLocaleLowerCase("vi");
      if (onHashtagClick) {
        nodes.push(
          <button
            key={`${start}-tag`}
            type="button"
            onClick={() => onHashtagClick(normalized)}
            className="font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
          >
            {raw}
          </button>,
        );
      } else {
        nodes.push(
          <span key={`${start}-tag`} className="font-semibold text-primary">
            {raw}
          </span>,
        );
      }
    } else {
      nodes.push(raw);
    }

    lastIndex = start + raw.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return <p className={className}>{nodes}</p>;
}
