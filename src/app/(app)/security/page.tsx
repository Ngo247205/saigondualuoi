import {requireProfile} from "@/lib/auth";
import {AccountSecurity} from "@/components/account-security";
export default async function SecurityPage(){await requireProfile();return <AccountSecurity/>;}
