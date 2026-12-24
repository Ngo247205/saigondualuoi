import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./social.css";
import "./studio.css";
import "./motion.css";
import "./academy.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: {
    default: "saigondualuoi — Nền tảng học CNTT thực hành",
    template: "%s · saigondualuoi",
  },
  description:
    "Nền tảng đào tạo công nghệ thông tin thực hành tiếng Việt theo phòng nhiệm vụ, viết code trực tiếp, an toàn thông tin phòng thủ và bộ công cụ Slide & Word.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#07111d" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="min-h-dvh font-sans">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
          <Toaster richColors position="top-center" closeButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
