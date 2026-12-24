import { GameRoom } from "@/components/experience-hub";
import { requireProfile } from "@/lib/auth";
export default async function GamesPage() { await requireProfile(); return <div className="mx-auto max-w-2xl"><GameRoom /></div>; }
