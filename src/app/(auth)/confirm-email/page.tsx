import type { Metadata } from "next";
import { ConfirmEmailForm } from "@/components/auth/confirm-email-form";

export const metadata: Metadata = {title:"Xác nhận email"};
export default function ConfirmEmailPage(){return <ConfirmEmailForm/>;}
