"use client";

import * as React from "react";
import Link from "next/link";
import {
  Music2,
  ExternalLink,
  Search,
  Link2,
  Play,
  Trash2,
  Sliders,
  Sparkles,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuroraVisualizer } from "@/components/producer/aurora-visualizer";
import { parseMusicLink, type MusicEmbed } from "@/lib/music-links";

const MUSIC_MOODS = [
  { id: "ocean", name: "Cực Quang Lam Ngọc", primary: "#2dd4bf", secondary: "#38bdf8", nebula: "#0ea5e9", bpm: 92 },
  { id: "sunset", name: "Hoàng Hôn San Hô", primary: "#fb7185", secondary: "#38bdf8", nebula: "#f472b6", bpm: 108 },
  { id: "emerald", name: "Rừng Sương Lục Bảo", primary: "#34d399", secondary: "#67e8f9", nebula: "#10b981", bpm: 84 },
  { id: "starlight", name: "Tinh Vân Ánh Trăng", primary: "#fde047", secondary: "#2dd4bf", nebula: "#38bdf8", bpm: 78 },
] as const;

export function MusicLibrary() {
  const [query, setQuery] = React.useState("");
  const [link, setLink] = React.useState("");
  const [current, setCurrent] = React.useState<MusicEmbed | null>(null);
  const [saved, setSaved] = React.useState<string[]>([]);
  const [error, setError] = React.useState("");
  const [moodIdx, setMoodIdx] = React.useState(0);

  const mood = MUSIC_MOODS[moodIdx];

  React.useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem("saigondualuoi-music-links") ?? "[]");
      if (Array.isArray(raw)) {
        setSaved(raw.filter((item): item is string => typeof item === "string" && Boolean(parseMusicLink(item))));
      }
    } catch {
      // ignore
    }
  }, []);

  const persist = (next: string[]) => {
    setSaved(next);
    try {
      localStorage.setItem("saigondualuoi-music-links", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const open = (value: string) => {
    const result = parseMusicLink(value);
    if (!result) {
      setError(
        "Dán liên kết HTTPS của bài hát, playlist Spotify, video YouTube hoặc bài/playlist SoundCloud. Liên kết rút gọn SoundCloud chưa được hỗ trợ.",
      );
      return;
    }
    setCurrent(result);
    setError("");
    if (!saved.includes(result.url)) persist([result.url, ...saved].slice(0, 30));
  };

  const search = query.trim() || "nhạc Việt";

  return (
    <section className="linked-music space-y-5">
      {/* Dreamy Celestial Aurora Floating Music Hero */}
      <AuroraVisualizer
        isPlaying={Boolean(current)}
        primaryColor={mood.primary}
        secondaryColor={mood.secondary}
        nebulaColor={mood.nebula}
        bpm={mood.bpm}
        height={260}
      >
        <span className="aurora-float-glyph g1" aria-hidden="true">♪</span>
        <span className="aurora-float-glyph g2" aria-hidden="true">♫</span>
        <span className="aurora-float-glyph g3" aria-hidden="true">✦</span>
        <div className="p-7 sm:p-9">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-xl space-y-3">
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur"
                style={{
                  borderColor: `${mood.primary}66`,
                  backgroundColor: `${mood.primary}22`,
                  color: mood.primary,
                }}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Không gian Âm nhạc Bay Bổng · {mood.name}
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Nhạc bạn thích.
                <br />
                Lơ lửng theo từng giai điệu.
              </h1>
              <p className="text-sm leading-relaxed text-sky-100/80">
                Nghe qua Spotify, SoundCloud, YouTube hoặc chuyển sang{" "}
                <strong>Phòng Producer FL Studio</strong> để dò hợp âm, xuất MIDI & tách Vocal ngay.
              </p>
            </div>

            <Link href="/music/voice" className="rounded-xl bg-cyan-200 px-4 py-3 text-sm font-bold text-slate-950">VoiceStudio →</Link>
            <Link
              href="/producer"
              className={buttonVariants({
                variant: "outline",
                className:
                  "border-teal-300/70 bg-gradient-to-r from-teal-400 to-sky-400 text-slate-950 shadow-lg shadow-teal-400/35 hover:brightness-105",
              })}
            >
              <Sliders className="h-4 w-4" aria-hidden="true" />
              Mở Phòng Producer FL Studio →
            </Link>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-200/70">
              Chọn sắc cực quang:
            </span>
            {MUSIC_MOODS.map((m, idx) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMoodIdx(idx)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur transition ${
                  idx === moodIdx
                    ? "scale-105 border-white/70 bg-white/20 text-white shadow"
                    : "border-white/15 bg-white/5 text-white/75 hover:bg-white/15"
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: m.primary, boxShadow: `0 0 8px ${m.primary}` }}
                />
                {m.name}
              </button>
            ))}
          </div>
        </div>
      </AuroraVisualizer>

      <div className="music-provider-search aurora-music-card">
        <label htmlFor="music-search" className="text-sm font-semibold">
          Hôm nay bạn muốn nghe gì?
        </label>
        <div className="mt-3 flex items-center gap-2 rounded-full border bg-background px-4">
          <Search className="h-5 w-5 text-muted-foreground" />
          <Input
            id="music-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tên bài hát, nghệ sĩ, playlist…"
            className="border-0 bg-transparent shadow-none focus-visible:ring-0"
          />
        </div>
        <div className="provider-grid">
          {[
            {
              name: "Spotify",
              color: "spotify",
              url: `https://open.spotify.com/search/${encodeURIComponent(search)}`,
              description: "Bài hát, album & playlist",
            },
            {
              name: "YouTube",
              color: "youtube",
              url: `https://www.youtube.com/results?search_query=${encodeURIComponent(search)}`,
              description: "MV, live & tuyển tập nhạc",
            },
            {
              name: "SoundCloud",
              color: "soundcloud",
              url: `https://soundcloud.com/search?q=${encodeURIComponent(search)}`,
              description: "Khám phá bản phối & nghệ sĩ",
            },
          ].map((provider) => (
            <a
              key={provider.name}
              href={provider.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`provider-card aurora-music-card ${provider.color}`}
            >
              <div className="flex items-center justify-between">
                <strong>{provider.name}</strong>
                <ExternalLink className="h-5 w-5" />
              </div>
              <span>{provider.description}</span>
              <small>Tìm trên {provider.name}</small>
            </a>
          ))}
        </div>
      </div>

      <div className="music-embed-box aurora-music-card">
        <h2 className="text-xl font-bold">Nghe ngay trong saigondualuoi</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Dán link bạn muốn nghe. Trình phát ngoài chỉ được tải khi bạn bấm mở; nội dung có thể yêu
          cầu tài khoản hoặc bị giới hạn bởi nhà cung cấp.
        </p>
        <form
          className="my-4 flex flex-wrap gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            open(link);
          }}
        >
          <Input
            aria-label="Liên kết nhạc"
            value={link}
            onChange={(event) => setLink(event.target.value)}
            placeholder="https://open.spotify.com/track/…"
            className="min-w-0 flex-1 basis-64"
          />
          <Button
            type="submit"
            className="bg-gradient-to-r from-teal-500 to-sky-500 text-white hover:brightness-105"
          >
            <Link2 className="h-4 w-4" />
            Mở trình phát
          </Button>
        </form>
        {error && (
          <p role="alert" className="mb-4 text-sm text-destructive">
            {error}
          </p>
        )}
        {current ? (
          <>
            <div className="mb-3 flex items-center justify-between">
              <strong>{current.provider}</strong>
              <a
                href={current.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-primary"
              >
                Mở trên {current.provider}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <iframe
              key={current.src}
              title={`Trình phát ${current.provider}`}
              src={current.src}
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              className={`w-full rounded-xl border-0 ${current.provider === "YouTube" ? "aspect-video" : "h-[352px]"}`}
            />
            <Button variant="ghost" className="mt-3" onClick={() => setCurrent(null)}>
              Đóng trình phát
            </Button>
          </>
        ) : (
          <div className="rounded-xl border border-dashed p-8 text-center">
            <Music2 className="mx-auto mb-3 h-8 w-8 text-teal-500" />
            <p className="text-sm text-muted-foreground">Chưa mở nội dung bên ngoài.</p>
            <button
              type="button"
              className="mt-3 text-sm font-medium text-teal-600 hover:underline dark:text-teal-300"
              onClick={() => {
                const sample = "https://open.spotify.com/track/0Lr4kGOYn9l83EjuK6cZFQ";
                setLink(sample);
                open(sample);
              }}
            >
              Thử trình phát Spotify mẫu
            </button>
          </div>
        )}
      </div>

      <div className="music-embed-box aurora-music-card">
        <h2 className="mb-4 text-xl font-bold">Liên kết đã lưu</h2>
        {saved.length ? (
          saved.map((value) => (
            <div key={value} className="flex items-center gap-3 border-t py-3">
              <Play className="h-4 w-4 shrink-0 text-teal-500" />
              <button
                type="button"
                className="min-w-0 flex-1 truncate text-left text-sm"
                onClick={() => open(value)}
              >
                {parseMusicLink(value)?.provider} · {value}
              </button>
              <Button
                size="iconSm"
                variant="ghost"
                aria-label={`Xóa ${value}`}
                onClick={() => persist(saved.filter((item) => item !== value))}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">
            Các liên kết bạn mở sẽ được lưu trên thiết bị này.
          </p>
        )}
      </div>
    </section>
  );
}
