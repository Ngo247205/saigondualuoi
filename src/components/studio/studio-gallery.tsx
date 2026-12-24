"use client";

import * as React from "react";
import { ArrowRight, Bookmark, ChevronLeft, ChevronRight, Crown, Eye, Lock, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SlidePreview } from "@/components/studio/slide-preview";
import { createStudioProject, getStudioTheme, type StudioProject, type StudioTemplate } from "@/lib/studio-model";
import type { StudioCatalogDTO } from "@/lib/studio-pro.server";

const SAVED_KEY = "studio.savedTemplates.v1";
const normalize = (term: string) => term.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").trim();
type Choose = (template: StudioTemplate) => void;

export function StudioSpotlight({ templates, onPreview, onBrowse }: {
  templates: StudioTemplate[];
  onPreview: Choose;
  onBrowse: () => void;
}) {
  const [index, setIndex] = React.useState(0);
  const collection = templates.filter((item) => item.edition === "pro").slice(0, 5);
  const item = collection[index];
  if (!item) return null;
  return (
    <section className="studio-spotlight" aria-label="Tuyển chọn Slide Pro">
      <div className="spotlight-backdrop" key={item.id} style={{ backgroundImage: `url("${item.coverImage}")` }} />
      <div className="spotlight-copy">
        <span className="spotlight-label"><Crown size={17} aria-hidden /> Slide Pro <i /> Tuyển chọn</span>
        <div aria-live="polite" aria-atomic="true">
          <h2>{item.title}</h2>
          <p>{item.description}</p>
          <small>{item.styleTag} · {item.pageCount} slide · PowerPoint</small>
        </div>
        <div className="spotlight-buttons">
          <button type="button" onClick={() => onPreview(item)}><Eye size={16} aria-hidden />{item.coverOnly ? "Xem bìa" : "Xem mẫu"}</button>
          <button type="button" onClick={onBrowse}>Bộ sưu tập Pro <ArrowRight size={16} aria-hidden /></button>
        </div>
      </div>
      <div className="spotlight-picker">
        <button type="button" aria-label="Mẫu nổi bật trước" onClick={() => setIndex((index + collection.length - 1) % collection.length)}><ChevronLeft /></button>
        {collection.map((entry, i) => (
          <button type="button" key={entry.id} aria-label={entry.title} onClick={() => setIndex(i)}
            aria-pressed={i === index} style={{ backgroundImage: `url("${entry.coverImage}")` }} />
        ))}
        <button type="button" aria-label="Mẫu nổi bật tiếp theo" onClick={() => setIndex((index + 1) % collection.length)}><ChevronRight /></button>
      </div>
    </section>
  );
}

export function StudioFilmstrip({ project, index, onSelect }: {
  project: StudioProject; index: number; onSelect: (i: number) => void;
}) {
  const current = project.slides[index];
  const strip = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const viewport = strip.current;
    if (viewport) {
      const active = viewport.children[index] as HTMLElement;
      viewport.scrollLeft = active.offsetLeft - (viewport.clientWidth - active.clientWidth) / 2;
    }
  }, [index]);
  return (
    <div className="studio-film">
      <div className="studio-film-main">
        <SlidePreview key={current.id} project={project} slide={current} index={index} label={current.title} />
      </div>
      {project.slides.length > 1 && (
        <>
          <div className="studio-film-nav">
            <button type="button" aria-label="Trang trước" disabled={!index} onClick={() => onSelect(index - 1)}><ChevronLeft /></button>
            <span aria-live="polite">{index + 1} / {project.slides.length} · {current.title}</span>
            <button type="button" aria-label="Trang tiếp theo" disabled={index + 1 === project.slides.length} onClick={() => onSelect(index + 1)}><ChevronRight /></button>
          </div>
          <div className="studio-film-strip" ref={strip}>
            {project.slides.map((slide, i) => (
              <button key={slide.id} type="button" aria-current={index === i} aria-label={`Trang ${i + 1} · ${slide.title}`} onClick={() => onSelect(i)}>
                <SlidePreview project={project} slide={slide} index={i} label={slide.title} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export type GalleryTier = "all" | "free" | "pro" | "new" | "saved";

export function StudioGallery({ catalog, onPreview, onUse, tier, setTier }: {
  catalog: StudioCatalogDTO; onPreview: Choose; onUse: Choose; tier: GalleryTier; setTier: (value: GalleryTier) => void;
}) {
  const [kind, setKind] = React.useState("");
  const [category, setCategory] = React.useState("");
  const [style, setStyle] = React.useState("");
  const [query, setQuery] = React.useState("");
  const [limit, setLimit] = React.useState(12);
  const [saved, setSaved] = React.useState<string[]>([]);
  const [storageError, setStorageError] = React.useState(false);
  const templates = catalog.templates;
  React.useEffect(() => {
    try {
      const data: unknown = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
      if (Array.isArray(data)) setSaved(templates.filter((t) => data.includes(t.id)).map((t) => t.id));
    } catch {
      setStorageError(true);
    }
  }, [templates]);
  const bookmark = (id: string) => {
    const next = saved.includes(id) ? saved.filter((key) => key !== id) : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    } catch {
      setStorageError(true);
    }
  };
  const reset = () => {
    setQuery("");
    setKind("");
    setStyle("");
    setCategory("");
    setTier("all");
  };
  React.useEffect(() => setLimit(12), [kind, category, style, query, tier]);
  const terms = normalize(query).split(/\s+/);
  const matched = templates.filter((t) => {
    if ((kind && kind !== t.kind) || (category && category !== t.category) || (style && style !== t.styleTag)) return false;
    const haystack = normalize([t.name, t.title, t.description, t.category, t.styleTag].join(" "));
    return terms.every((term) => haystack.includes(term));
  });
  const pro = new Set(catalog.proTemplateIds);
  const groups = {
    all: matched,
    new: matched.filter((t) => t.edition),
    free: matched.filter((t) => !pro.has(t.id)),
    pro: matched.filter((t) => pro.has(t.id)),
    saved: matched.filter((t) => saved.includes(t.id)),
  };
  const filtered = groups[tier];
  const labels = { all: "Tất cả", new: "Mới", free: "Miễn phí", pro: "Slide Pro", saved: "Đã lưu" };
  return (
    <section className="studio-library-section" id="studio-library" aria-label="Thư viện mẫu">
      <div className="studio-gallery-toolbar">
        <h2>Thư viện mẫu</h2>
        <div className="studio-gallery-tabs" role="group" aria-label="Bộ sưu tập">
          {(Object.keys(labels) as GalleryTier[]).map((value) => (
            <button type="button" key={value} aria-pressed={tier === value} onClick={() => setTier(value)}>
              {value === "pro" && <Crown size={14} aria-hidden />}
              {value === "saved" && <Bookmark size={14} aria-hidden />}
              {labels[value]} <span>{groups[value].length}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="studio-query">
        <label className="studio-search">
          <Search size={17} aria-hidden />
          <input type="search" aria-label="Tìm kiếm mẫu tài liệu" placeholder="Tìm tên mẫu, chủ đề…" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <select value={kind} onChange={(event) => setKind(event.target.value)} aria-label="Định dạng">
          <option value="">Mọi định dạng</option>
          <option value="slides">PowerPoint</option>
          <option value="document">Word</option>
        </select>
        <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Chủ đề">
          <option value="">Mọi chủ đề</option>
          {catalog.categories.map((tag) => <option key={tag}>{tag}</option>)}
        </select>
        <select value={style} onChange={(event) => setStyle(event.target.value)} aria-label="Phong cách">
          <option value="">Mọi phong cách</option>
          {catalog.styleTags.map((tag) => <option key={tag}>{tag}</option>)}
        </select>
        {(kind || query || category || style) && <button type="button" onClick={reset} aria-label="Xóa bộ lọc"><X size={17} /></button>}
      </div>
      {storageError && <p role="status">Trình duyệt chỉ giữ mẫu đánh dấu trong phiên này.</p>}
      <p className="sr-only" aria-live="polite">{filtered.length} mẫu phù hợp</p>
      <div className="studio-template-grid">
        {filtered.slice(0, limit).map((template) => {
          const preview = createStudioProject(template);
          const theme = getStudioTheme(template.themeId);
          const isPro = pro.has(template.id);
          const isSaved = saved.includes(template.id);
          const word = template.kind === "document";
          return (
            <article key={template.id} className={`studio-template-card${word ? " word-template" : ""}`}>
              <button type="button" className="studio-template-visual" onClick={() => onPreview(template)}
                aria-label={`Xem trước mẫu ${template.name}`}>
                {word ? (
                  <span className="studio-word-thumb" style={{ borderTopColor: "#" + theme.accent, background: "#" + theme.bg, fontFamily: template.font }}>
                    <span style={{ color: "#" + theme.accent }}>WORD · {template.styleTag.toUpperCase()}</span>
                    <strong style={{ color: "#" + theme.ink }}>{template.title}</strong>
                    {template.sections.slice(0, 3).map((section) => (
                      <span className="studio-word-row" key={section.title}><b style={{ color: "#" + theme.accent }}>{section.title}</b><i /><i /></span>
                    ))}
                  </span>
                ) : (
                  <SlidePreview project={preview} slide={preview.slides[0]} label={template.title} />
                )}
                <span className="studio-hover-preview"><Eye size={16} />{template.coverOnly ? "Xem bìa" : "Xem trước"}</span>
              </button>
              <div className="studio-template-meta">
                <div>
                  <h3>{template.name}</h3>
                  <span>{template.category} · {template.pageCount} {word ? "mục Word" : "slide"}</span>
                </div>
                <button type="button" aria-pressed={isSaved} aria-label={`Đánh dấu ${template.name}`} onClick={() => bookmark(template.id)}>
                  <Bookmark size={18} fill={isSaved ? "currentColor" : "none"} />
                </button>
              </div>
              <div className="studio-template-card-actions">
                {isPro ? <strong><Crown size={14} /> Slide Pro</strong> : <span>Miễn phí</span>}
                <Button variant="outline" size="sm" type="button" onClick={() => onUse(template)}
                  aria-label={`${template.coverOnly ? "Mở khóa" : "Dùng mẫu"} ${template.name}`}>
                  {template.coverOnly ? <><Lock size={14} aria-hidden /> Mở khóa</> : <>Dùng mẫu <ArrowRight size={14} aria-hidden /></>}
                </Button>
              </div>
            </article>
          );
        })}
      </div>
      {filtered.length > limit && (
        <div className="studio-load-more">
          <Button variant="outline" type="button" onClick={() => setLimit(limit + 12)}>Xem thêm {Math.min(12, filtered.length - limit)} mẫu</Button>
          <span>{limit} / {filtered.length} mẫu</span>
        </div>
      )}
      {!filtered.length && (
        <div className="studio-empty">
          <p>{tier === "saved" && !saved.length ? "Bấm biểu tượng đánh dấu trên mẫu yêu thích để lưu vào trình duyệt này." : "Không tìm thấy mẫu phù hợp."}</p>
          <Button type="button" variant="ghost" onClick={reset}>Xem toàn bộ {templates.length} mẫu</Button>
        </div>
      )}
      <p className="studio-local-note">Bản nháp tự lưu trên trình duyệt này. Bạn có thể tải tệp PowerPoint hoặc Word để chỉnh sửa tiếp.</p>
    </section>
  );
}
