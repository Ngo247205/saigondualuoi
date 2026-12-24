import { redirect } from "next/navigation";
import { DEFAULT_APP_HOME } from "@/lib/navigation";

export default async function HomePage() {
  redirect(DEFAULT_APP_HOME);
}
