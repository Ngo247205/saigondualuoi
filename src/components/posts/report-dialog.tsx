"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import * as React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { reportContentAction } from "@/app/actions/notifications";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { reportSchema } from "@/lib/validation";

type ReportValues = z.infer<typeof reportSchema>;

const reasons = [
  "Spam hoặc quảng cáo",
  "Quấy rối hoặc xúc phạm",
  "Nội dung gây hại",
  "Thông tin sai lệch",
  "Nội dung không phù hợp",
];

export function ReportDialog({
  open,
  onOpenChange,
  targetType,
  targetId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetType: "post" | "user" | "comment" | "message";
  targetId: string;
}) {
  const [pending, startTransition] = React.useTransition();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReportValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: { reason: reasons[0], details: "" },
  });

  React.useEffect(() => {
    if (open) reset({ reason: reasons[0], details: "" });
  }, [open, reset]);

  const onSubmit = (values: ReportValues) => {
    startTransition(async () => {
      const result = await reportContentAction(
        targetType,
        targetId,
        values.reason,
        values.details ?? "",
      );
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Đã gửi báo cáo.");
      onOpenChange(false);
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Báo cáo nội dung</DialogTitle>
          <DialogDescription>
            Báo cáo được gửi đến người quản trị. Chúng tôi không thông báo người bị báo cáo.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="report-reason">Lý do</Label>
            <select
              id="report-reason"
              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              {...register("reason")}
            >
              {reasons.map((reason) => (
                <option key={reason} value={reason}>
                  {reason}
                </option>
              ))}
              <option value="Khác">Khác</option>
            </select>
            {errors.reason ? (
              <p className="text-xs text-destructive">{errors.reason.message}</p>
            ) : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="report-details">Chi tiết (không bắt buộc)</Label>
            <Textarea
              id="report-details"
              rows={3}
              placeholder="Mô tả ngắn giúp người quản trị xem xét nhanh hơn."
              {...register("details")}
            />
            {errors.details ? (
              <p className="text-xs text-destructive">{errors.details.message}</p>
            ) : null}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" variant="destructive" disabled={pending}>
              {pending ? <Spinner /> : null}
              Gửi báo cáo
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
