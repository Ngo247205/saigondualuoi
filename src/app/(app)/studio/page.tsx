import {requireProfile} from "@/lib/auth";
import {DocumentStudio} from "@/components/studio/document-studio";
import type {Metadata} from "next";
export const metadata:Metadata={title:"Tạo slide & Word"};
export default async function StudioPage(){await requireProfile();return <DocumentStudio/>;}
