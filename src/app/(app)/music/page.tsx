import { MusicRoom } from "@/components/experience-hub";
import { requireProfile } from "@/lib/auth";
export default async function MusicPage() { await requireProfile(); return <div className="mx-auto max-w-2xl"><MusicRoom /></div>; }
