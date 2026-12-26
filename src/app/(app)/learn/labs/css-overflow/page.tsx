import type { Metadata } from "next";
import { CssOverflowLab } from "@/components/academy/css-overflow-lab";

export const metadata: Metadata = {
  title: "Lab CSS Responsive & Accessibility (Sandbox 360/768/1366)",
  description:
    "Sửa thẻ bị tràn ngang trên 3 kích thước 360, 768 và 1366 px trong sandbox cô lập, kiểm tra focus bàn phím và nhãn form.",
};

export default function CssOverflowLabPage() {
  return <CssOverflowLab />;
}
