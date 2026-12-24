"use client";

import Link from "next/link";
import { MessageCircle, MoreHorizontal, ShieldOff, UserMinus } from "lucide-react";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  blockUserAction,
  deleteFriendshipAction,
  startDirectConversationAction,
} from "@/app/actions/friends";
import { Button } from "@/components/ui/button";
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

export function FriendListActions({
  targetId,
  targetUsername,
  friendshipId,
}: {
  targetId: string;
  targetUsername: string;
  friendshipId: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [blockOpen, setBlockOpen] = React.useState(false);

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

  const unfriend = () => {
    startTransition(async () => {
      const result = await deleteFriendshipAction(friendshipId);
      if (!result.ok) toast.error(result.error);
      else {
        toast.success("Đã hủy kết bạn.");
        router.refresh();
      }
    });
  };

  const block = () => {
    startTransition(async () => {
      const result = await blockUserAction(targetId);
      if (!result.ok) toast.error(result.error);
      else {
        toast.success("Đã chặn người dùng.");
        setBlockOpen(false);
        router.refresh();
      }
    });
  };

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="ghost"
        size="iconSm"
        onClick={message}
        disabled={pending}
        aria-label={`Nhắn tin cho ${targetUsername}`}
        title="Nhắn tin"
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="iconSm" aria-label="Tùy chọn bạn bè">
            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link href={`/profile/${targetUsername}`}>Xem trang cá nhân</Link>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={unfriend} destructive>
            <UserMinus className="h-4 w-4" aria-hidden="true" />
            Hủy kết bạn
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setBlockOpen(true)} destructive>
            <ShieldOff className="h-4 w-4" aria-hidden="true" />
            Chặn người dùng
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={blockOpen} onOpenChange={setBlockOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Chặn người dùng?</DialogTitle>
            <DialogDescription>
              Kết bạn sẽ bị hủy và hai bạn không thể nhắn tin hoặc tương tác trực tiếp.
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
