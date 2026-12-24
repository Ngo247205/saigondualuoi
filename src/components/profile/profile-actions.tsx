"use client";

import Link from "next/link";
import { MessageCircle, MoreHorizontal, ShieldAlert, ShieldOff } from "lucide-react";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  blockUserAction,
  startDirectConversationAction,
  unblockUserAction,
} from "@/app/actions/friends";
import { FriendActionButton } from "@/components/friends/friend-action-button";
import { ReportDialog } from "@/components/posts/report-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import type { FriendshipState } from "@/lib/types";

export function ProfileActions({
  targetId,
  targetUsername,
  isSelf,
  friendship,
  blockedByMe,
  hasBlockedMe,
}: {
  targetId: string;
  targetUsername: string;
  isSelf: boolean;
  friendship: FriendshipState | null;
  blockedByMe: boolean;
  hasBlockedMe: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [reportOpen, setReportOpen] = React.useState(false);
  const [blockOpen, setBlockOpen] = React.useState(false);

  if (isSelf) {
    return (
      <Link
        href="/settings/profile"
        className={buttonVariants({ variant: "outline", size: "sm" })}
      >
        Chỉnh sửa hồ sơ
      </Link>
    );
  }

  if (hasBlockedMe) {
    return (
      <span className="rounded-full border border-dashed px-3 py-1.5 text-xs font-medium text-muted-foreground">
        Người dùng đã chặn bạn
      </span>
    );
  }

  const message = () => {
    startTransition(async () => {
      const result = await startDirectConversationAction(targetId);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      router.push(`/messages/${result.data.conversationId}`);
    });
  };

  const block = () => {
    startTransition(async () => {
      const result = await blockUserAction(targetId);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Đã chặn người dùng.");
      setBlockOpen(false);
      router.refresh();
    });
  };

  const unblock = () => {
    startTransition(async () => {
      const result = await unblockUserAction(targetId);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Đã bỏ chặn.");
      router.refresh();
    });
  };

  return (
    <div className="flex items-center gap-2">
      {blockedByMe ? (
        <Button variant="outline" size="sm" onClick={unblock} disabled={pending}>
          {pending ? <Spinner /> : null}
          Bỏ chặn
        </Button>
      ) : (
        <>
          <FriendActionButton targetId={targetId} friendship={friendship} />
          <Button variant="outline" size="sm" onClick={message} disabled={pending}>
            {pending ? <Spinner /> : <MessageCircle className="h-4 w-4" aria-hidden="true" />}
            Nhắn tin
          </Button>
        </>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="iconSm" aria-label="Tùy chọn người dùng">
            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link href={`/messages?to=${targetUsername}`}>
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Mở tin nhắn
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {blockedByMe ? (
            <DropdownMenuItem onSelect={unblock}>
              <ShieldOff className="h-4 w-4" aria-hidden="true" />
              Bỏ chặn
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onSelect={() => setBlockOpen(true)} destructive>
              <ShieldOff className="h-4 w-4" aria-hidden="true" />
              Chặn người dùng
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onSelect={() => setReportOpen(true)} destructive>
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            Báo cáo tài khoản
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ReportDialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        targetType="user"
        targetId={targetId}
      />

      <Dialog open={blockOpen} onOpenChange={setBlockOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Chặn người dùng này?</DialogTitle>
            <DialogDescription>
              Hai bạn sẽ không thể nhắn tin hoặc tương tác trực tiếp. Kết bạn hiện tại sẽ bị hủy.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBlockOpen(false)}>
              Hủy
            </Button>
            <Button variant="destructive" onClick={block} disabled={pending}>
              {pending ? <Spinner /> : null}
              Chặn
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
