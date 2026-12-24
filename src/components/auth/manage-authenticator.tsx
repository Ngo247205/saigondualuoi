"use client";

import * as React from "react";
import { Plus, Smartphone, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { SecurityStatus } from "@/lib/session-security";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { CodeForm } from "./authenticator-challenge";

type Setup = { id: string; qr: string; secret: string };
type Removal = { id: string; name: string };

export function ManageAuthenticator({ status, onChange }: {
  status: SecurityStatus;
  onChange: () => void;
}) {
  const [setup, setSetup] = React.useState<Setup | null>(null);
  const [remove, setRemove] = React.useState<Removal | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const apps = status.apps;
  const active = apps.length > 0;
  const lastAdmin = status.admin && apps.length === 1;

  async function enroll() {
    if (busy || !status.databaseReady) return;
    setBusy(true);
    setError("");
    try {
      const { data, error } = await createClient().auth.mfa.enroll({
        factorType: "totp",
        issuer: "saigondualuoi",
        friendlyName: "saigondualuoi · " + crypto.randomUUID().slice(0, 6),
      });
      if (error) {
        setError("Không tạo được mã QR. Kiểm tra kết nối hoặc số ứng dụng đã liên kết.");
        return;
      }
      setSetup({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
    } catch {
      setError("Không thể kết nối dịch vụ xác thực. Hãy thử lại.");
    } finally {
      setBusy(false);
    }
  }

  async function cancel() {
    if (busy) return;
    setError("");
    setRemove(null);
    setSetup(null);
    if (!setup) return;
    // Only clean up the pending factor created by this dialog. Do not
    // remove another tab's factor or a verification that just succeeded.
    setBusy(true);
    try {
      const auth = createClient().auth;
      const { data } = await auth.getUser();
      if (data.user?.factors?.some(f => f.id === setup.id && f.status === "unverified")) {
        const { error } = await auth.mfa.unenroll({ factorId: setup.id });
        if (error) setError("Chưa thể xóa yêu cầu liên kết đang chờ. Hãy thử lại sau.");
      } else onChange();
    } catch {
      setError("Không thể kiểm tra trạng thái liên kết. Hãy tải lại trang.");
    } finally {
      setBusy(false);
    }
  }

  async function verify(code: string) {
    if (busy || (!setup && !remove)) return;
    setBusy(true);
    setError("");
    try {
      const auth = createClient().auth;
      // Verify another enrolled device if available, so a lost phone can be removed.
      const factorId = setup?.id ?? apps.find(f => f.id !== remove?.id)?.id ?? remove?.id;
      if (!factorId) return;
      const { error } = await auth.mfa.challengeAndVerify({ factorId, code });
      if (error) {
        setError(error.status === 429 ? "Hãy đợi trước khi thử mã khác." : "Mã không đúng hoặc đã hết hạn. Hãy thử mã mới.");
        return;
      }
      if (remove) {
        if (lastAdmin) return;
        const { error } = await auth.mfa.unenroll({ factorId: remove.id });
        if (error) {
          setError("Không thể gỡ ứng dụng. Tải lại trang để kiểm tra trạng thái.");
          return;
        }
        setRemove(null);
        const { error: refreshError } = await auth.refreshSession();
        if (refreshError) toast.warning("Đã gỡ ứng dụng. Hãy đăng nhập lại để cập nhật phiên.");
        else toast.success("Đã gỡ ứng dụng xác thực.");
      } else {
        setSetup(null);
        toast.success("Đã liên kết ứng dụng xác thực.");
      }
      onChange();
    } catch {
      setError("Kết nối bị gián đoạn. Tải lại trang trước khi thử lại.");
    } finally {
      setBusy(false);
    }
  }

  const confirmation = apps.find(f => f.id !== remove?.id) ?? remove;
  return (
    <div className="space-y-3">
      {apps.map(app => (
        <div key={app.id} className="flex items-center gap-3 rounded-xl bg-muted/60 p-3 text-sm">
          <Smartphone className="h-5 w-5 shrink-0 text-primary" aria-hidden />
          <div className="min-w-0 flex-1">
            <span className="block truncate font-medium">{app.name}</span>
            <span className="text-xs text-muted-foreground">Liên kết ngày {new Date(app.created).toLocaleDateString("vi-VN")}</span>
          </div>
          {!lastAdmin && <Button type="button" size="sm" variant="ghost" disabled={busy}
            onClick={() => { setError(""); setRemove(app); }}>
            <Trash2 className="h-4 w-4" aria-hidden />Gỡ
          </Button>}
        </div>
      ))}
      {lastAdmin && <p className="text-xs text-muted-foreground">Quản trị viên cần giữ một ứng dụng xác thực. Thêm ứng dụng dự phòng trước khi đổi máy.</p>}
      {status.databaseReady ? (
        <Button type="button" variant={active ? "outline" : "default"} size="sm" disabled={busy} onClick={() => void enroll()}>
          <Plus className="h-4 w-4" aria-hidden />
          {active ? "Thêm ứng dụng dự phòng" : "Bật xác minh hai bước"}
        </Button>
      ) : (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
          Chưa thể xác nhận lớp bảo vệ dữ liệu trên máy chủ. Tạm thời chưa thể thêm ứng dụng xác thực.
        </p>
      )}
      {!setup && !remove && error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Dialog open={!!setup || !!remove} onOpenChange={open => { if (!open) void cancel(); }}>
        <DialogContent>
          <DialogTitle className="pr-6 leading-snug">{setup ? "Liên kết ứng dụng xác thực" : "Gỡ ứng dụng xác thực?"}</DialogTitle>
          <DialogDescription>
            {setup ? "Quét mã QR bằng ứng dụng Authenticator trên điện thoại. Giữ kín mã QR và khóa thiết lập."
              : `Gỡ ${remove?.name ?? ""}. ${apps.length === 1 ? "Tài khoản sẽ không còn yêu cầu mã khi đăng nhập." : ""} Xác nhận bằng mã của ${confirmation?.name ?? ""}.`}
          </DialogDescription>
          {setup && (
            <>
              <img src={setup.qr} width={200} height={200} alt="Mã QR liên kết ứng dụng xác thực" className="mx-auto rounded-xl bg-white p-2" />
              <details className="text-sm">
                <summary className="cursor-pointer text-primary">Không quét được? Xem khóa nhập tay</summary>
                <code className="mt-2 block select-all break-all rounded-lg bg-muted p-2">{setup.secret}</code>
              </details>
            </>
          )}
          <CodeForm pending={busy} onVerify={verify} submit={setup ? "Xác nhận liên kết" : "Xác nhận gỡ"} />
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="button" variant="outline" disabled={busy} onClick={() => void cancel()}>Hủy</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
