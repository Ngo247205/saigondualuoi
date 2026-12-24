import { redirect } from "next/navigation";
import { DEFAULT_APP_HOME } from "@/lib/navigation";

export default function PausedPostDetailPage() {
  redirect(DEFAULT_APP_HOME);
}
