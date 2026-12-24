import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { isLocalDemoEnabled } from "@/lib/demo-config";
import { DEFAULT_APP_HOME, PAUSED_DEMO_SOCIAL_SEGMENTS } from "@/lib/navigation";
import { DemoWorkspace } from "@/components/demo/demo-workspace";
import { getStudioCatalogForViewer } from "@/lib/studio-pro.server";

export const metadata: Metadata = {
  title: "Xem thử cục bộ",
  robots: { index: false, follow: false },
};

export default async function DemoPage({
  params,
}: {
  params: Promise<{ section?: string[] }>;
}) {
  if (!isLocalDemoEnabled) notFound();
  const { section = [] } = await params;
  const first = section[0] ?? "";
  if (!first || PAUSED_DEMO_SOCIAL_SEGMENTS.includes(first)) {
    redirect(DEFAULT_APP_HOME);
  }

  const path = section.join("/");
  const allowed = ["music", "games", "privacy", "arena", "security", "studio", "settings/profile"];
  if (!allowed.includes(path)) notFound();

  const studioCatalog = first === "studio" ? getStudioCatalogForViewer(true) : undefined;
  return <DemoWorkspace section={first} studioCatalog={studioCatalog} />;
}
