"use client";

import * as React from "react";
import type { SafeHtmlNode } from "@/lib/academy/evaluators/html-evaluator";

/**
 * Renders parsed SafeHtmlNode[] directly as React elements.
 * Zero dangerouslySetInnerHTML, zero script execution, zero external requests.
 * Supports safe in-preview internal #anchor navigation and focus highlighting for WCAG testing.
 */
export function HtmlSafePreview({
  nodes,
  onAnchorActivated,
}: {
  nodes: SafeHtmlNode[];
  onAnchorActivated?: (targetId: string, found: boolean) => void;
}) {
  const [focusedId, setFocusedId] = React.useState<string | null>(null);
  const [statusMessage, setStatusMessage] = React.useState("");
  const elementRefs = React.useRef<Map<string, HTMLElement>>(new Map());

  const handleInternalLink = (event: React.MouseEvent, href: string) => {
    event.preventDefault();
    if (!href.startsWith("#") || href.length < 2) {
      setStatusMessage("Liên kết này chưa có địa chỉ đích nội bộ (#id).");
      onAnchorActivated?.("", false);
      return;
    }
    const targetId = href.slice(1);
    const targetEl = elementRefs.current.get(targetId);
    if (targetEl) {
      setFocusedId(targetId);
      targetEl.focus();
      targetEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      setStatusMessage(`Đã di chuyển focus bằng liên kết tới đích id="${targetId}".`);
      onAnchorActivated?.(targetId, true);
    } else {
      setFocusedId(null);
      setStatusMessage(`Không tìm thấy phần tử có id="${targetId}" trong bản xem trước.`);
      onAnchorActivated?.(targetId, false);
    }
  };

  const renderNode = (node: SafeHtmlNode, key: string): React.ReactNode => {
    if (node.kind === "text") return node.text ?? "";
    const tag = node.tag ?? "div";
    const attrs = node.attrs ?? {};
    const children = (node.children ?? []).map((child, idx) => renderNode(child, `${key}-${idx}`));

    if (tag === "br") return <br key={key} />;
    if (tag === "hr") return <hr key={key} className="my-3 border-slate-200" />;

    const idAttr = attrs.id;
    const isFocused = Boolean(idAttr && focusedId === idAttr);
    const commonProps: Record<string, unknown> = {
      key,
      "aria-label": attrs["aria-label"] || undefined,
      "data-preview-id": idAttr || undefined,
      "data-preview-focused": isFocused ? "true" : undefined,
      tabIndex: idAttr ? -1 : undefined,
      ref: idAttr
        ? (el: HTMLElement | null) => {
            if (el) elementRefs.current.set(idAttr, el);
            else elementRefs.current.delete(idAttr);
          }
        : undefined,
    };

    if (tag === "a") {
      const href = attrs.href ?? "";
      return (
        <a
          {...(commonProps as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
          href={href.startsWith("#") ? href : "#"}
          onClick={(e) => handleInternalLink(e, href)}
        >
          {children}
        </a>
      );
    }

    return React.createElement(tag, commonProps, ...children);
  };

  return (
    <div className="space-y-2">
      <div
        className="academy-safe-preview min-h-[220px] rounded-xl border p-5 shadow-inner"
        aria-label="Khung xem trước HTML an toàn"
      >
        {nodes.length === 0 ? (
          <p className="text-sm italic text-slate-500">Chưa có nội dung HTML để hiển thị.</p>
        ) : (
          nodes.map((n, idx) => renderNode(n, `root-${idx}`))
        )}
      </div>
      <p className="text-xs text-muted-foreground" role="status" aria-live="polite">
        {statusMessage ||
          "Mẹo kiểm tra bàn phím: Nhấn Tab vào liên kết “Xem lịch học” trong khung xem trước rồi bấm Enter để xem focus nhảy tới mục Lịch học."}
      </p>
    </div>
  );
}
