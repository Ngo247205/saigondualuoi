import {Shop} from "@/components/shop";
import {requireProfile} from "@/lib/auth";
export default async function ShopPage(){await requireProfile();return <Shop/>;}
