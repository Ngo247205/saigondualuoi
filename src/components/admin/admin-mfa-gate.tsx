"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { KeyRound, ShieldCheck, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AdminMfaGate({
  hasVerifiedFactor,
  verifiedFactorId,
}: {
  hasVerifiedFactor: boolean;
  verifiedFactorId: string | null;
}) {
  const router = useRouter();
  const [factorId, setFactorId] = React.useState<string | null>(verifiedFactorId);
  const [qrSvg, setQrSvg] = React.useState<string | null>(null);
  const [secret, setSecret] = React.useState<string | null>(null);
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const startEnroll = async () => {
    setError(null);
    setBusy(true);
    try {
      const supabase = createClient();
      // Remove any unverified stale factors first
      const { data: list } = await supabase.auth.mfa.listFactors();
      for (const stale of list?.totp ?? []) {
        if ((stale as any).status === "unverified") {
          await supabase.auth.mfa.unenroll({ factorId: stale.id });
        }
      }
      const { data, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "saigondualuoi-admin-2fa",
      });
      if (enrollError || !data) {
        setError("Không thể khởi tạo mã xác minh 2 bước. Vui lòng thử lại.");
        return;
      }
      setFactorId(data.id);
      setQrSvg(data.totp.qr_code);
      setSecret(data.totp.secret);
    } catch {
      setError("Kết nối bị gián đoạn khi khởi tạo 2FA.");
    } finally {
      setBusy(false);
    }
  };

  const verifyCode = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!factorId) {
      setError("Hãy tạo mã QR xác minh 2 bước trước.");
      return;
    }
    const clean = code.replace(/\s+/g, "");
    if (!/^\d{6}$/.test(clean)) {
      setError("Nhập đúng mã gồm 6 chữ số từ ứng dụng xác thực.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const supabase = createClient();
      const { error: verifyErr } = await supabase.auth.mfa.challengeAndVerify({
        factorId,
        code: clean,
      });
      if (verifyErr) {
        setError("Mã xác minh không đúng hoặc đã hết hạn. Vui lòng kiểm tra lại.");
        return;
      }
      toast.success("Xác minh 2 bước (AAL2) thành công!");
      router.refresh();
    } catch {
      setError("Không thể xác minh lúc này. Vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto my-8 w-full max-w-lg rounded-3xl border bg-card p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-600 dark:text-violet-300">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-xl font-bold tracking-tight">Xác minh 2 bước bắt buộc (Admin 2FA)</h1>
          <p className="text-xs text-muted-foreground">
            Cả máy chủ ứng dụng và cơ sở dữ liệu Supabase yêu cầu phiên AAL2 để mở trang quản trị.
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
        <p className="flex items-center gap-1.5 font-semibold">
          <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          Chỉ có mật khẩu sẽ không vào được /admin
        </p>
        <p className="mt-1">
          Dùng Google Authenticator, Microsoft Authenticator hoặc Authy để quét mã và nhập mã 6 chữ số.
        </p>
      </div>

      {!hasVerifiedFactor && !qrSvg ? (
        <div className="mt-5 space-y-3">
          <p className="text-sm text-muted-foreground">
            Tài khoản quản trị này chưa gắn ứng dụng xác thực 2 bước (TOTP). Bấm nút bên dưới để tạo
            mã QR và kích hoạt ngay.
          </p>
          <Button type="button" variant="gradient" className="w-full" disabled={busy} onClick={() => void startEnroll()}>
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            {busy ? "Đang tạo mã QR..." : "Thiết lập xác minh 2 bước (TOTP)"}
          </Button>
        </div>
      ) : null}

      {qrSvg ? (
        <div className="mt-5 space-y-3 rounded-2xl border bg-muted/30 p-4 text-center">
          <p className="text-xs font-semibold">Bước 1: Quét mã QR bằng ứng dụng Authenticator</p>
          <div className="mx-auto inline-block rounded-xl bg-white p-3 shadow-sm">
            <img src={qrSvg} alt="Mã QR xác minh 2 bước cho quản trị viên" className="h-44 w-44" />
          </div>
          {secret ? (
            <p className="break-all text-[11px] text-muted-foreground">
              Khóa thủ công: <code className="font-mono font-semibold text-foreground">{secret}</code>
            </p>
          ) : null}
        </div>
      ) : null}

      {(hasVerifiedFactor || qrSvg) ? (
        <form onSubmit={(e) => void verifyCode(e)} className="mt-5 space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="admin-totp-code">
              {qrSvg ? "Bước 2: Nhập mã 6 chữ số từ ứng dụng" : "Nhập mã 6 chữ số từ ứng dụng Authenticator"}
            </Label>
            <Input
              id="admin-totp-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={8}
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>
          {error ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {error}
            </p>
          ) : null}
          <Button type="submit" variant="gradient" className="w-full" disabled={busy}>
            {busy ? "Đang xác minh..." : "Xác minh & Mở Trung tâm quản trị"}
          </Button>
        </form>
      ) : null}
    </div>
  );
}
