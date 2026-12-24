"use client";

import * as React from "react";
import { ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CodeForm({ onVerify, submit, pending }: {
  onVerify: (code: string) => Promise<void>;
  submit: string;
  pending: boolean;
}) {
  const id = React.useId();
  return (
    <form className="space-y-3" onSubmit={async event => {
      event.preventDefault();
      if (pending) return;
      const form = event.currentTarget;
      const code = String(new FormData(form).get("code") ?? "").trim();
      form.reset();
      if (/^\d{6}$/.test(code)) await onVerify(code);
    }}>
      <Label htmlFor={id}>Mã 6 chữ số trong ứng dụng xác thực</Label>
      <Input id={id} name="code" type="text" autoComplete="one-time-code" className="h-12 text-center font-mono text-xl tracking-[0.4em]"
        placeholder="000000" required inputMode="numeric" maxLength={6} pattern="[0-9]{6}" disabled={pending} />
      <Button className="w-full" type="submit" disabled={pending}>{pending ? "Đang xử lý…" : submit}</Button>
    </form>
  );
}

export function AuthenticatorChallenge({ apps, next }: {
  apps: { id: string; name: string }[];
  next: string;
}) {
  const [factorId, setFactor] = React.useState(apps[0]?.id);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState("");

  async function verify(code: string) {
    setError("");
    setPending(true);
    try {
      const { error } = await createClient().auth.mfa.challengeAndVerify({ factorId, code });
      if (!error) {
        window.location.replace(next);
        return;
      }
      setError(error.status === 429 ? "Bạn đã thử nhiều lần. Vui lòng đợi rồi thử lại." :
        "Mã không đúng hoặc đã hết hạn. Hãy thử mã mới và kiểm tra giờ trên điện thoại.");
    } catch {
      setError("Chưa thể xác minh. Kiểm tra kết nối rồi thử lại.");
    }
    setPending(false);
  }

  async function leave() {
    setPending(true);
    try {
      const { error } = await createClient().auth.signOut({ scope: "local" });
      if (!error) {
        window.location.replace("/login");
        return;
      }
    } catch { /* Show the same message for connection failures. */ }
    setError("Chưa đăng xuất được. Hãy thử lại.");
    setPending(false);
  }

  return (
    <div className="space-y-5">
      <ShieldCheck className="h-9 w-9 text-primary" aria-hidden />
      <h1 className="text-2xl font-bold">Xác minh hai bước</h1>
      <p className="text-sm text-muted-foreground">Mở ứng dụng xác thực đã liên kết với saigondualuoi. Không chia sẻ mã này với bất kỳ ai.</p>
      {apps.length > 1 && (
        <select aria-label="Ứng dụng xác thực" disabled={pending} value={factorId} onChange={e => setFactor(e.target.value)}
          className="w-full rounded-xl border bg-background p-2">
          {apps.map(app => <option value={app.id} key={app.id}>{app.name}</option>)}
        </select>
      )}
      <CodeForm onVerify={verify} pending={pending} submit="Xác minh và tiếp tục" />
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <p className="text-sm text-muted-foreground">Mất điện thoại? Dùng ứng dụng dự phòng nếu đã liên kết. Đặt lại mật khẩu không tắt xác minh hai bước.</p>
      <Button variant="outline" className="w-full" disabled={pending} onClick={() => void leave()}>Đăng xuất khỏi trình duyệt này</Button>
    </div>
  );
}
