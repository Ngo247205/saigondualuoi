import {requireProfile} from "@/lib/auth";
import {MobaArena} from "@/components/moba-arena";
export default async function ArenaPage(){await requireProfile();return <MobaArena/>;}
