import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocalDemoEnabled } from "@/lib/demo-config";
import { DemoWorkspace } from "@/components/demo/demo-workspace";
import { getStudioCatalogForViewer } from "@/lib/studio-pro.server";

export const metadata: Metadata = {
  title: "Tài khoản demo",
  robots: { index: false, follow: false },
};

export default async function DemoPage({ params }: {
  params: Promise<{ section?: string[] }>;
}) {
  if (!isLocalDemoEnabled) notFound();
  const { section = ["feed"] } = await params;
  const path = section.join("/");
  const allowed = [
    "feed",
    "videos",
    "messages",
    "notifications",
    "friends",
    "saved",
    "music",
    "games",
    "privacy",
    "activity",
    "shop",
    "arena",
    "security",
    "studio",
    "profile/bro_vibe",
    "settings/profile",
  ];
  if (!allowed.includes(path)) notFound();

  const studioCatalog = section[0] === "studio" ? getStudioCatalogForViewer(true) : undefined;
  return <DemoWorkspace section={section[0]} studioCatalog={studioCatalog} />;
}
