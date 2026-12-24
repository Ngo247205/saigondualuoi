import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./social.css";
import "./studio.css";
import "./motion.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: {
    default: "saigondualuoi — Kết nối & bùng nổ",
    template: "%s · saigondualuoi",
  },
  description:
    "saigondualuoi là mạng xã hội kết hợp bảng tin, trò chuyện và video ngắn dành cho cộng đồng Việt.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b10" },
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
