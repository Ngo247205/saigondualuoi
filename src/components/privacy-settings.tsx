"use client";
import * as React from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function PrivacySettings({ userId, initial, available }: {userId: string; initial: {default_visibility: string; messages_from: string}; available: boolean}) {
  const [value,setValue] = React.useState(initial);
  const [pending,setPending] = React.useState(false);
  const [status,setStatus] = React.useState("");
  return <section className="mx-auto max-w-2xl space-y-5"><h1 className="text-3xl font-bold">Quyền riêng tư</h1><p className="text-sm text-muted-foreground">Chọn đối tượng cho bài viết mới và người có thể gửi tin nhắn riêng. Các bài viết cũ giữ quyền hiển thị đã chọn.</p>
    {!available && <p role="alert" className="rounded-xl border p-4 text-sm">Chức năng chưa sẵn sàng. Quản trị viên cần cập nhật dịch vụ quyền riêng tư.</p>}
    <Card className="space-y-6 p-5"><label className="block space-y-2 text-sm font-medium">Quyền hiển thị mặc định<select disabled={!available} className="block w-full rounded-lg border bg-background p-3" value={value.default_visibility} onChange={event => setValue({...value,default_visibility:event.target.value})}><option value="public">Công khai</option><option value="friends">Bạn bè</option><option value="private">Chỉ mình tôi</option></select></label>
      <label className="block space-y-2 text-sm font-medium">Ai có thể gửi tin nhắn riêng?<select disabled={!available} className="block w-full rounded-lg border bg-background p-3" value={value.messages_from} onChange={event => setValue({...value,messages_from:event.target.value})}><option value="everyone">Mọi người</option><option value="friends">Chỉ bạn bè</option><option value="none">Không ai</option></select></label>
      <p className="text-xs text-muted-foreground">Lựa chọn tin nhắn áp dụng cho tin mới trong hội thoại cá nhân, bao gồm hội thoại đã có. Tin nhắn nhóm không bị ảnh hưởng.</p>
      <Button disabled={!available || pending} onClick={async () => {setPending(true);setStatus(""); try {const {error} = await createClient().from("privacy_settings").upsert({user_id:userId,...value}); setStatus(error ? "Chưa lưu được. Vui lòng thử lại." : "Đã lưu quyền riêng tư.");} catch {setStatus("Không thể kết nối. Vui lòng thử lại.");} finally {setPending(false);} }}>{pending ? "Đang lưu…" : "Lưu thay đổi"}</Button>
      <p role="status" className="text-sm">{status}</p>
    </Card></section>;
}
