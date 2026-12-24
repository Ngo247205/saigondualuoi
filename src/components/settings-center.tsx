"use client";

import * as React from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  Search,
  ShieldCheck,
  UserRound,
  BookOpen,
  Boxes,
  LockKeyhole,
  FileText,
  Cookie,
  Moon,
  ChevronRight,
  ArrowLeft,
  Award,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccountSecurity } from "@/components/account-security";

const sections = [
  {
    title: "Tài khoản và bảo mật",
    description: "Đăng nhập, TOTP 2FA, khôi phục và kiểm soát phiên.",
    items: [
      { id: "security", label: "Mật khẩu và bảo mật", icon: ShieldCheck },
      { id: "profile", label: "Thông tin tài khoản", icon: UserRound },
    ],
  },
  {
    title: "Dữ liệu học tập & Quyền riêng tư",
    description: "Quản lý bản nháp, chứng nhận và yêu cầu dữ liệu cũ.",
    items: [
      { id: "privacy", label: "Quyền riêng tư học tập", icon: LockKeyhole },
      { id: "certificates", label: "Chứng nhận & xác minh", icon: Award },
      { id: "learning", label: "Hồ sơ học tập của tôi", icon: GraduationCap },
    ],
  },
  {
    title: "Hiển thị & công cụ",
    description: "Giao diện sáng tối và các công cụ đi kèm.",
    items: [
      { id: "appearance", label: "Màn hình và giao diện", icon: Moon },
      { id: "apps", label: "Công cụ & liên kết ngoài", icon: Boxes },
    ],
  },
  {
    title: "Điều khoản và chính sách",
    description: "Quy tắc sử dụng nền tảng và xử lý dữ liệu.",
    items: [
      { id: "terms", label: "Điều khoản dịch vụ", icon: FileText },
      { id: "policy", label: "Chính sách quyền riêng tư", icon: LockKeyhole },
      { id: "cookies", label: "Chính sách cookie", icon: Cookie },
      { id: "community", label: "Quy tắc học tập", icon: BookOpen },
    ],
  },
];

export function SettingsCenter({
  children,
  demo = false,
}: {
  children: React.ReactNode;
  demo?: boolean;
  username?: string;
  initialBlocked?: { id: string; name: string }[];
}) {
  const [panel, setPanel] = React.useState("privacy");
  const [query, setQuery] = React.useState("");
  const { theme, setTheme } = useTheme();

  const navigate = (id: string) => {
    setPanel(id);
    setQuery("");
    window.scrollTo({ top: 0 });
  };

  const allItems = sections.flatMap((section) => section.items);
  const selected = allItems.find((item) => item.id === panel);
  const matches = allItems.filter((item) =>
    item.label.toLocaleLowerCase("vi").includes(query.toLocaleLowerCase("vi")),
  );
  const policyMap: Record<string, string> = {
    terms: "terms",
    policy: "privacy",
    cookies: "cookies",
    community: "community",
  };

  return (
    <div className="settings-center">
      <aside className="settings-sidebar">
        <button
          type="button"
          className="mb-5 text-left text-2xl font-bold leading-tight"
          onClick={() => navigate("privacy")}
        >
          Cài đặt và quyền riêng tư
        </button>
        <label className="settings-search">
          <Search className="h-5 w-5 shrink-0" aria-hidden="true" />
          <input
            aria-label="Tìm kiếm cài đặt"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm kiếm cài đặt"
          />
        </label>
        <nav aria-label="Danh mục cài đặt">
          {sections.map((section) => (
            <div key={section.title} className="settings-group">
              <h2>{section.title}</h2>
              <p>{section.description}</p>
              {section.items
                .filter((item) => !query || matches.includes(item))
                .map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={panel === item.id ? "page" : undefined}
                    onClick={() => navigate(item.id)}
                  >
                    <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    {item.label}
                  </button>
                ))}
            </div>
          ))}
        </nav>
      </aside>

      <div className="settings-body">
        <div className="settings-panel">
          {panel !== "privacy" ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mb-4"
              onClick={() => navigate("privacy")}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Quay lại Quyền riêng tư học tập
            </Button>
          ) : null}

          {panel === "privacy" && children}
          {panel === "security" && <AccountSecurity demo={demo} />}
          {panel === "profile" && (
            <div className="space-y-4">
              <h2>Thông tin tài khoản</h2>
              <p className="text-sm text-muted-foreground">
                Chỉnh sửa tên hiển thị (dùng trên chứng nhận khi bạn xác nhận), ảnh đại diện và giới thiệu.
              </p>
              <Link className="inline-flex items-center text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300" href="/settings/profile">
                Mở trang chỉnh sửa tài khoản
                <ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
          {panel === "certificates" && (
            <div className="space-y-4">
              <h2>Chứng nhận &amp; chia sẻ xác minh</h2>
              <p className="text-sm text-muted-foreground">
                Mặc định chứng nhận hoàn thành là riêng tư. Bạn có thể bật hoặc tắt liên kết QR xác minh công khai bất cứ lúc nào.
              </p>
              <Link className="inline-flex items-center text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300" href="/learn/certificates">
                Quản lý chứng nhận của tôi
                <ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
          {panel === "learning" && (
            <div className="space-y-4">
              <h2>Hồ sơ học tập</h2>
              <p className="text-sm text-muted-foreground">
                Xem lộ trình đang học, các phòng đã luyện tập, ghi chú cá nhân và danh sách ôn tập.
              </p>
              <Link className="inline-flex items-center text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300" href="/learn/me">
                Mở hồ sơ học tập
                <ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
          {panel === "appearance" && (
            <div className="space-y-4">
              <h2>Màn hình và giao diện</h2>
              <p className="text-sm text-muted-foreground">
                Lựa chọn sáng hoặc tối được lưu riêng trên trình duyệt này.
              </p>
              <div className="space-y-2.5">
                {[
                  ["light", "Sáng · Nền sáng rõ chữ"],
                  ["dark", "Tối · Nền xanh đen dịu mắt khi viết code"],
                  ["system", "Theo thiết bị"],
                ].map(([value, label]) => (
                  <label key={value} className="flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm">
                    <input
                      type="radio"
                      name="theme"
                      checked={theme === value}
                      onChange={() => setTheme(value)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          )}
          {panel === "apps" && (
            <div className="space-y-4">
              <h2>Công cụ &amp; liên kết ngoài</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Mục Nhạc mở liên kết chính thức tới Spotify, YouTube hoặc SoundCloud khi bạn chủ động chọn;
                không đăng nhập thay bạn, không tải lậu nhạc và không đọc thư viện cá nhân.
              </p>
              <Link className="inline-flex items-center text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300" href="/music">
                Mở mục Nhạc
                <ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
          {policyMap[panel] && (
            <div className="space-y-4">
              <h2>{selected?.label}</h2>
              <p className="text-sm text-muted-foreground">
                Xem tài liệu chính sách và điều khoản áp dụng cho saigondualuoi.
              </p>
              <Link
                className="inline-flex items-center text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300"
                href={`/policies/${policyMap[panel]}`}
              >
                Đọc {selected?.label?.toLocaleLowerCase("vi")}
                <ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
