import type { Metadata } from "next";
import { ProducerStudio } from "@/components/producer/producer-studio";

export const metadata: Metadata = {
  title: "Phòng Producer · Hợp âm FL Studio & Tách Vocal",
};

export default function ProducerPage() {
  return <ProducerStudio />;
}
