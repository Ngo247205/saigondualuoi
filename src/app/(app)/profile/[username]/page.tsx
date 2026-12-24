import { redirect } from "next/navigation";
import { DEFAULT_APP_HOME } from "@/lib/navigation";

export default function PausedProfilePage() {
  redirect(DEFAULT_APP_HOME);
}
