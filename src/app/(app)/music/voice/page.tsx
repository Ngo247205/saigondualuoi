"use client";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { cleanSpeech } from "@/lib/voice-clean";
import { AudioLines, ArrowLeft } from "lucide-react";
const api = "http://127.0.0.1:3900/elevenlabs/v1";
const button =
  "rounded-xl bg-cyan-700 px-4 py-3 text-sm font-bold text-white hover:bg-cyan-800 disabled:opacity-50";
const input = "w-full rounded-xl border bg-background p-3 text-sm";
type Profile = { voice_id: string; name: string };
function useUrl(file: Blob | null) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const next = file ? URL.createObjectURL(file) : "";
    setUrl(next);
    return () => {
      if (next) URL.revokeObjectURL(next);
    };
  }, [file]);
  return url;
}
export default function Voice() {
  const [text, write] = useState(
    "Welcome to the Academy. Let's learn something new today.",
  );
  const [lang, pick] = useState("en"),
    [rate, speed] = useState(1);
  const [file, source] = useState<File | null>(null),
    [output, result] = useState<Blob | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]),
    [voice, select] = useState("default");
  const [message, note] = useState(""),
    [busy, wait] = useState(false),
    [consent, agree] = useState(false),
    [name, rename] = useState("");
  const [job, setJob] = useState("");
  const jobLanguage = useRef("en");
  const control = useRef<AbortController | null>(null);
  const original = useUrl(file),
    rendered = useUrl(output);
  useEffect(
    () => () => {
      control.current?.abort();
      window.speechSynthesis?.cancel();
    },
    [],
  );
  function listen() {
    if (!window.speechSynthesis)
      return note("Trình duyệt chưa hỗ trợ đọc văn bản.");
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === "en" ? "en-US" : "vi-VN";
    u.rate = rate;
    u.onerror = () =>
      note("Không đọc được. Kiểm tra giọng đã cài trên thiết bị.");
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
    note("");
  }
  async function run(
    mode:
      | "clean"
      | "voices"
      | "speak"
      | "transcript"
      | "clone"
      | "dub"
      | "status",
  ) {
    const controller = new AbortController();
    control.current = controller;
    wait(true);
    note("Đang xử lý…");
    const timer = setTimeout(() => controller.abort(), 180000);
    const request = async (path: string, body?: BodyInit) => {
      const res = await fetch(api + path, {
        method: body ? "POST" : "GET",
        body,
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
        referrerPolicy: "no-referrer",
        signal: controller.signal,
        headers:
          typeof body === "string"
            ? { "Content-Type": "application/json" }
            : {},
      });
      if (!res.ok)
        throw new Error(
          "VoiceStudio trả mã " +
            res.status +
            ". Kiểm tra mô hình, định dạng và cấu hình ứng dụng cục bộ.",
        );
      return res;
    };
    try {
      if (mode === "clean" && file) {
        result(await cleanSpeech(file));
        note("Đã lọc âm và cân mức. Tải tệp WAV bên dưới.");
        return;
      }
      if (mode === "voices") {
        const data = await (await request("/voices")).json();
        if (!Array.isArray(data.voices))
          throw new Error("Không nhận được danh sách giọng.");
        setProfiles(
          data.voices.filter(
            (p: Profile) =>
              typeof p.voice_id === "string" &&
              typeof p.name === "string" &&
              p.voice_id !== "default",
          ),
        );
        select("default");
        note("Đã kết nối VoiceStudio trên máy này.");
        return;
      }
      if (mode === "speak") {
        const r = await request(
          "/text-to-speech/" +
            encodeURIComponent(voice) +
            "?output_format=mp3_44100_128",
          JSON.stringify({ text, language_code: lang }),
        );
        result(await r.blob());
        note("Đã tạo giọng đọc từ VoiceStudio.");
        return;
      }
      if (mode === "status" && job) {
        const path = "/dubbing/" + encodeURIComponent(job);
        const info = await (await request(path)).json();
        if (info.status !== "dubbed") {
          note("Trạng thái lồng tiếng: " + String(info.status));
          return;
        }
        const audio = await request(
          path +
            "/audio/" +
            encodeURIComponent(
              info.target_languages?.[0] || jobLanguage.current,
            ),
        );
        result(await audio.blob());
        note("Đã nhận bản lồng tiếng.");
        return;
      }
      if (!file || !consent) return;
      const form = new FormData();
      if (mode === "clone") {
        form.append("files", file);
        form.append("name", name.trim());
        const data = await (await request("/voices/add", form)).json();
        if (!data.voice_id) throw new Error("Chưa nhận được mã giọng.");
        setProfiles((list) => [
          ...list,
          { voice_id: data.voice_id, name: name.trim() },
        ]);
        select(data.voice_id);
        note("Đã lưu hồ sơ trong ứng dụng trên máy.");
        return;
      }
      form.append("file", file);
      if (mode === "dub") {
        form.append("target_lang", lang);
        const data = await (await request("/dubbing", form)).json();
        if (!data.dubbing_id) throw new Error("Chưa nhận được mã tác vụ.");
        jobLanguage.current = lang;
        setJob(data.dubbing_id);
        note("Đã xếp hàng. Xem tiến độ trong ứng dụng hoặc kiểm tra bên dưới.");
        return;
      }
      const data = await (await request("/speech-to-text", form)).json();
      if (typeof data.text !== "string")
        throw new Error("Không nhận được bản chép lời.");
      write(data.text);
      note("Đã đưa bản chép lời vào ô văn bản.");
    } catch (e) {
      note(
        controller.signal.aborted
          ? "Đã dừng chờ. Tác vụ trong ứng dụng có thể vẫn chạy."
          : mode === "clean"
            ? "Chọn tệp âm thanh hợp lệ, tối đa 5 phút."
            : e instanceof TypeError
              ? "Không kết nối được. Mở VoiceStudio trên máy và kiểm tra quyền kết nối cục bộ."
              : e instanceof Error
                ? e.message
                : "Chưa xử lý được.",
      );
    } finally {
      clearTimeout(timer);
      wait(false);
      control.current = null;
    }
  }
  const audioOnly = !!file && !file.type.startsWith("video/");
  const ext = output?.type.includes("wav")
    ? "wav"
    : output?.type.includes("video")
      ? "mp4"
      : output?.type.includes("mpeg")
        ? "mp3"
        : "bin";

  return (
    <div className="mx-auto max-w-5xl space-y-4 pb-20">
      <Link href="/music" className="inline-flex items-center gap-2 font-bold">
        <ArrowLeft size={18} /> Nhạc
      </Link>
      <header className="academy-hero-tech flex items-center justify-between gap-3 rounded-3xl p-6 text-white">
        <div>
          <h1 className="text-3xl font-extrabold">VoiceStudio</h1>
          <p className="mt-2 text-sm">
            Nghe thử kịch bản, lọc giọng nói và lồng tiếng.
          </p>
        </div>
        <AudioLines size={60} className="text-cyan-300" />
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="space-y-4 rounded-2xl border bg-card p-5">
          <h2 className="font-bold">Kịch bản và bản chép lời</h2>
          <textarea
            aria-label="Kịch bản"
            className={input}
            rows={6}
            maxLength={5000}
            value={text}
            onChange={(e) => write(e.target.value)}
          />
          <select
            className={input}
            aria-label="Ngôn ngữ đích"
            value={lang}
            onChange={(e) => pick(e.target.value)}
          >
            <option value="vi">Tiếng Việt</option>
            <option value="en">English</option>
          </select>
          <label className="flex gap-4">
            Tốc độ {rate}×
            <input
              className="min-w-0 flex-1"
              type="range"
              min={0.5}
              max={2}
              step={0.1}
              value={rate}
              onChange={(e) => speed(+e.target.value)}
            />
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button className={button} disabled={!text.trim()} onClick={listen}>
              Nghe thử
            </button>
            <button onClick={() => window.speechSynthesis?.cancel()}>
              Dừng
            </button>
            <a
              className="underline"
              download="script.txt"
              href={"data:text/plain;charset=utf-8," + encodeURIComponent(text)}
            >
              Tải TXT
            </a>
          </div>
          <p className="text-xs text-muted-foreground">
            Dùng giọng có sẵn trong trình duyệt. Một số giọng cần dịch vụ trực
            tuyến của thiết bị.
          </p>
        </section>
        <section className="space-y-4 rounded-2xl border bg-card p-5">
          <h2 className="font-bold">Tệp giọng nói</h2>
          <input
            className={input}
            type="file"
            aria-label="Tệp giọng nói"
            disabled={busy}
            accept="audio/*,video/mp4,video/webm"
            onChange={(e) => {
              const f = e.target.files?.[0];
              source(null);
              result(null);
              setJob("");
              agree(false);
              note("");
              if (!f) return;
              if (f.size > 32 * 1024 * 1024) {
                note("Tối đa 32 MB.");
                e.target.value = "";
                return;
              }
              source(f);
            }}
          />
          {original &&
            (audioOnly ? (
              <audio controls src={original} className="w-full" />
            ) : (
              <video controls src={original} className="w-full" />
            ))}
          <button
            className={button}
            disabled={!audioOnly || busy}
            onClick={() => run("clean")}
          >
            Lọc âm và cân mức
          </button>
          <p className="text-sm text-muted-foreground">
            Xử lý tại trình duyệt · Tối đa 32 MB, 5 phút. Giảm âm trầm và tần số
            cao, nén dải động. Xuất WAV mono.
          </p>
        </section>
      </div>
      <section className="space-y-4 rounded-2xl border bg-card p-5">
        <h2 className="text-lg font-bold">Kết nối VoiceStudio trên máy</h2>
        <p className="text-sm">
          Cần{" "}
          <a
            className="underline"
            href="https://github.com/debpalash/VoiceStudio/releases/latest"
            target="_blank"
            rel="noreferrer"
          >
            ứng dụng VoiceStudio
          </a>{" "}
          và mô hình tương ứng. Chỉ kết nối khi bạn bấm nút. Tệp và văn bản cho
          các thao tác này đi tới 127.0.0.1:3900.
        </p>
        <details className="text-sm">
          <summary className="cursor-pointer font-bold">Cách kết nối</summary>
          <p className="my-2">
            Mở ứng dụng và bật API cục bộ. Chỉ cho phép đúng nguồn
            https://saigondualuoi.vercel.app nếu bạn tin cậy trang và muốn cho
            trang truy cập dịch vụ. Giữ nguyên các nguồn mặc định của ứng dụng.
            Cho phép truy cập mạng cục bộ khi trình duyệt hỏi. Không mở cổng ra
            Internet. Nếu trình duyệt chặn kết nối, dùng ứng dụng trực tiếp.
          </p>
          <a
            className="underline"
            href="https://github.com/debpalash/VoiceStudio/blob/main/docs/api-auth.md"
          >
            Cấu hình CORS
          </a>{" "}
          ·{" "}
          <a
            className="underline"
            href="https://github.com/debpalash/VoiceStudio/blob/main/docs/elevenlabs-api.md"
          >
            API VoiceStudio
          </a>
        </details>
        <div className="flex flex-wrap items-center gap-3">
          <button
            className={button}
            disabled={busy}
            onClick={() => run("voices")}
          >
            Kết nối và lấy giọng
          </button>
          <select
            aria-label="Hồ sơ giọng"
            className="max-w-full rounded-xl border bg-background p-3"
            value={voice}
            onChange={(e) => select(e.target.value)}
          >
            <option value="default">Mặc định</option>
            {profiles.map((p) => (
              <option key={p.voice_id} value={p.voice_id}>
                {p.name}
              </option>
            ))}
          </select>
          <button
            className={button}
            disabled={busy || !text.trim() || (voice !== "default" && !consent)}
            onClick={() => run("speak")}
          >
            Tạo tệp đọc
          </button>
        </div>
        <label className="block text-sm">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => agree(e.target.checked)}
          />{" "}
          Tôi sở hữu hoặc được phép dùng tệp và giọng này cho thao tác đã chọn.
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            className={button}
            disabled={busy || !audioOnly || !consent}
            onClick={() => run("transcript")}
          >
            Chép lời vào kịch bản
          </button>
          <button
            className={button}
            disabled={busy || !file || !consent}
            onClick={() => run("dub")}
          >
            Lồng tiếng ({lang})
          </button>
          {job && (
            <button
              className={button}
              disabled={busy}
              onClick={() => run("status")}
            >
              Kiểm tra lồng tiếng
            </button>
          )}
        </div>
        <details>
          <summary className="cursor-pointer font-semibold">
            Tạo hồ sơ giọng từ tệp mẫu
          </summary>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              className={input}
              aria-label="Tên hồ sơ"
              placeholder="Tên hồ sơ giọng"
              maxLength={60}
              value={name}
              onChange={(e) => rename(e.target.value)}
            />
            <button
              className={button}
              disabled={!name.trim() || !consent || !audioOnly || busy}
              onClick={() => run("clone")}
            >
              Nhân bản và lưu trên VoiceStudio
            </button>
          </div>
        </details>
      </section>
      <div role="status" className="rounded-xl border bg-card p-4 text-sm">
        {message || "Sẵn sàng"}{" "}
        {busy && (
          <button
            className="underline"
            onClick={() => control.current?.abort()}
          >
            Dừng chờ
          </button>
        )}
      </div>
      {rendered && (
        <div className="space-y-3 rounded-xl border bg-card p-5">
          <p>Kết quả gần nhất</p>
          {ext === "mp4" ? (
            <video controls src={rendered} className="w-full" />
          ) : (
            <audio controls src={rendered} className="w-full" />
          )}
          <a
            download={"voice." + ext}
            href={rendered}
            className="inline-block font-bold underline"
          >
            Tải tệp {ext.toUpperCase()}
          </a>
        </div>
      )}
    </div>
  );
}
