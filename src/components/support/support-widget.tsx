"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CheckCircle2,
  Crown,
  Headphones,
  HelpCircle,
  Mail,
  MessageSquareHeart,
  Send,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  getMySupportTicketsAction,
  submitSupportTicketAction,
  type SupportTicketItem,
} from "@/app/actions/support";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatDateTime } from "@/lib/format";
import { Captcha } from "@/components/auth/captcha";
import type { Profile } from "@/lib/types";

const PUBLIC_SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || "";

const QUICK_FAQS = [
  {
    q: "Tôi có cần đăng nhập trước để tạo Slide & Word không?",
    a: "Không cần! Bạn có thể vào thẳng mục Tạo slide & Word, chọn 40 mẫu miễn phí hoặc dán nội dung sẵn có để tạo và tải .pptx/.docx ngay. Khi cần lưu lên đám mây hoặc mở khóa 24 mẫu Slide Pro, hãy đăng nhập sau.",
  },
  {
    q: "Làm sao để nâng hạng gói Slide Pro?",
    a: "Vào trang Gói Slide Pro (/pricing), chọn chu kỳ tháng hoặc năm rồi bấm Đăng ký nâng hạng. Quản trị viên sẽ kiểm tra và kích hoạt ngay trên hệ thống cho tài khoản của bạn.",
  },
  {
    q: "Tôi không nhận được email xác nhận đăng ký?",
    a: "Kiểm tra mục Thư rác (Spam) hoặc đợi đủ 60 giây rồi yêu cầu gửi lại tại trang /confirm-email. Bạn cũng có thể đăng nhập nhanh bằng nút Tiếp tục với GitHub.",
  },
];

const CATEGORY_LABELS: Record<string, string> = {
  account: "Tài khoản & Đăng nhập",
  studio: "Tạo Slide & Word",
  slide_pro: "Gói Slide Pro / Premium",
  bug: "Báo lỗi kỹ thuật",
  general: "Hỗ trợ chung / Góp ý",
};

const STATUS_LABELS: Record<string, string> = {
  open: "Đã tiếp nhận",
  in_progress: "Đang xử lý",
  resolved: "Đã phản hồi",
  closed: "Hoàn tất",
};

export function SupportWidget({ profile }: { profile: Profile | null }) {
  const pathname = usePathname();
  const [expanded, setExpanded] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [tab, setTab] = React.useState<"send" | "faq" | "history">("send");
  const [senderName, setSenderName] = React.useState(profile?.display_name ?? "");
  const [contact, setContact] = React.useState(profile ? `@${profile.username}` : "");
  const [category, setCategory] = React.useState("general");
  const [subject, setSubject] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [tickets, setTickets] = React.useState<SupportTicketItem[]>([]);
  const [loadedTickets, setLoadedTickets] = React.useState(false);
  const [captchaToken, setCaptchaToken] = React.useState("");
  const [captchaReset, setCaptchaReset] = React.useState(0);
  const [pending, startTransition] = React.useTransition();

  React.useEffect(() => {
    if (profile && !senderName) setSenderName(profile.display_name);
    if (profile && !contact) setContact(`@${profile.username}`);
  }, [profile, senderName, contact]);

  const loadHistory = React.useCallback(async () => {
    if (!profile) return;
    const res = await getMySupportTicketsAction();
    if (res.ok && res.data) {
      setTickets(res.data);
      setLoadedTickets(true);
    }
  }, [profile]);

  React.useEffect(() => {
    if (dialogOpen && tab === "history" && profile && !loadedTickets) {
      void loadHistory();
    }
  }, [dialogOpen, tab, profile, loadedTickets, loadHistory]);

  const openModal = (initialTab: "send" | "faq" | "history" = "send") => {
    setExpanded(false);
    setTab(initialTab);
    setDialogOpen(true);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    startTransition(async () => {
      const fd = new FormData();
      fd.set("senderName", senderName);
      fd.set("contact", contact);
      fd.set("category", category);
      fd.set("subject", subject);
      fd.set("message", message);
      fd.set("pageUrl", pathname || "/");
      fd.set("captchaToken", captchaToken);
      const res = await submitSupportTicketAction(fd);
      setCaptchaReset((v) => v + 1);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? "Đã gửi yêu cầu hỗ trợ!");
      setSubject("");
      setMessage("");
      if (profile) {
        setLoadedTickets(false);
        setTab("history");
        void loadHistory();
      } else {
        setDialogOpen(false);
      }
    });
  };

  return (
    <>
      <div className="support-dock" aria-label="Hỗ trợ nhanh saigondualuoi">
        {expanded ? (
          <div className="flex flex-col items-end gap-2">
            <button
              type="button"
              className="support-mini-pill"
              onClick={() => openModal("send")}
            >
              <MessageSquareHeart className="h-4 w-4 text-violet-500" aria-hidden="true" />
              Gửi yêu cầu hỗ trợ ngay
            </button>
            <button
              type="button"
              className="support-mini-pill"
              onClick={() => openModal("faq")}
            >
              <HelpCircle className="h-4 w-4 text-cyan-500" aria-hidden="true" />
              Câu hỏi thường gặp
            </button>
            {PUBLIC_SUPPORT_EMAIL ? (
              <a
                href={`mailto:${PUBLIC_SUPPORT_EMAIL}?subject=Ho%20tro%20saigondualuoi`}
                className="support-mini-pill"
              >
                <Mail className="h-4 w-4 text-rose-500" aria-hidden="true" />
                Email hỗ trợ trực tiếp
              </a>
            ) : null}
            <Link
              href="/pricing"
              onClick={() => setExpanded(false)}
              className="support-mini-pill"
            >
              <Crown className="h-4 w-4 text-amber-500" aria-hidden="true" />
              Tư vấn gói Slide Pro
            </Link>
          </div>
        ) : null}

        <button
          type="button"
          className="support-fab"
          aria-expanded={expanded}
          aria-label={expanded ? "Thu gọn hỗ trợ nhanh" : "Mở trung tâm hỗ trợ nhanh"}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? (
            <>
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Đóng</span>
            </>
          ) : (
            <>
              <Headphones className="h-4 w-4" aria-hidden="true" />
              <span>Hỗ trợ ngay</span>
            </>
          )}
        </button>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[88dvh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Headphones className="h-5 w-5 text-primary" aria-hidden="true" />
              Trung tâm hỗ trợ saigondualuoi
            </DialogTitle>
            <DialogDescription>
              Cần trợ giúp về tài khoản, tạo Slide & Word hay nâng hạng Slide Pro? Gửi ngay tại đây —
              yêu cầu đi thẳng vào hộp thư quản trị viên.
            </DialogDescription>
          </DialogHeader>

          <div className="flex gap-1.5 rounded-xl bg-muted p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setTab("send")}
              className={`flex-1 rounded-lg py-2 transition-colors ${
                tab === "send" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              Gửi yêu cầu
            </button>
            <button
              type="button"
              onClick={() => setTab("faq")}
              className={`flex-1 rounded-lg py-2 transition-colors ${
                tab === "faq" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              Giải đáp nhanh
            </button>
            {profile ? (
              <button
                type="button"
                onClick={() => setTab("history")}
                className={`flex-1 rounded-lg py-2 transition-colors ${
                  tab === "history" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                }`}
              >
                Phản hồi ({tickets.length})
              </button>
            ) : null}
          </div>

          {tab === "send" ? (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="sup-name">Tên của bạn</Label>
                  <Input
                    id="sup-name"
                    required
                    maxLength={80}
                    placeholder="Nguyễn Minh An"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="sup-contact">Email / SĐT / Zalo liên hệ</Label>
                  <Input
                    id="sup-contact"
                    required
                    maxLength={140}
                    placeholder="ban@email.com hoặc Zalo"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="sup-cat">Nhóm vấn đề</Label>
                <select
                  id="sup-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="sup-subject">Tiêu đề ngắn</Label>
                <Input
                  id="sup-subject"
                  required
                  maxLength={140}
                  placeholder="Ví dụ: Cần kích hoạt gói Slide Pro hoặc hỏi cách xuất PowerPoint"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="sup-msg">Chi tiết vấn đề cần hỗ trợ</Label>
                <Textarea
                  id="sup-msg"
                  required
                  rows={4}
                  maxLength={2000}
                  placeholder="Mô tả ngắn gọn vấn đề bạn gặp phải để đội ngũ hỗ trợ xử lý nhanh nhất..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <Captcha onToken={setCaptchaToken} reset={captchaReset} />

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {PUBLIC_SUPPORT_EMAIL ? (
                  <a
                    href={`mailto:${PUBLIC_SUPPORT_EMAIL}?subject=Ho%20tro%20saigondualuoi`}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Hoặc gửi email: {PUBLIC_SUPPORT_EMAIL}
                  </a>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Yêu cầu được lưu an toàn & chỉ quản trị viên đã xác minh mới đọc được.
                  </span>
                )}
                <Button type="submit" variant="gradient" disabled={pending}>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {pending ? "Đang gửi..." : "Gửi yêu cầu ngay"}
                </Button>
              </div>
            </form>
          ) : null}

          {tab === "faq" ? (
            <div className="space-y-3">
              {QUICK_FAQS.map((item) => (
                <div key={item.q} className="rounded-xl border bg-muted/30 p-3.5 text-sm">
                  <p className="font-semibold">{item.q}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.a}</p>
                </div>
              ))}
              <Button type="button" variant="outline" className="w-full" onClick={() => setTab("send")}>
                Vẫn cần hỗ trợ? Gửi yêu cầu trực tiếp
              </Button>
            </div>
          ) : null}

          {tab === "history" && profile ? (
            <div className="space-y-3">
              {tickets.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  Bạn chưa gửi yêu cầu hỗ trợ nào.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {tickets.map((t) => (
                    <li key={t.id} className="rounded-xl border bg-muted/20 p-3.5 text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="text-sm">{t.subject}</strong>
                        <Badge variant={t.status === "resolved" ? "secondary" : "warning"}>
                          {STATUS_LABELS[t.status] ?? t.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {CATEGORY_LABELS[t.category] ?? t.category} · {formatDateTime(t.created_at)}
                      </p>
                      <p className="mt-1.5 text-xs">{t.message}</p>
                      {t.admin_reply ? (
                        <div className="mt-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs">
                          <p className="flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Phản hồi từ quản trị viên:
                          </p>
                          <p className="mt-1">{t.admin_reply}</p>
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
