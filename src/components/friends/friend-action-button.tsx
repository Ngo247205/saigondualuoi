"use client";

import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import {
  acceptFriendRequestAction,
  deleteFriendshipAction,
  sendFriendRequestAction,
} from "@/app/actions/friends";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { FriendshipState } from "@/lib/types";

export function FriendActionButton({
  targetId,
  friendship,
  size = "sm",
  className,
}: {
  targetId: string;
  friendship: FriendshipState | null;
  size?: "sm" | "default";
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();

  const run = (action: () => Promise<{ ok: boolean; error?: string; message?: string }>) => {
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        toast.error(result.error ?? "Không thể thực hiện.");
        return;
      }
      if (result.message) toast.success(result.message);
      router.refresh();
    });
  };

  if (friendship?.direction === "friends") {
    return (
      <Button variant="secondary" size={size} className={className} disabled>
        Bạn bè
      </Button>
    );
  }

  if (friendship?.direction === "outgoing") {
    return (
      <Button
        variant="outline"
        size={size}
        className={className}
        disabled={pending}
        onClick={() => run(() => deleteFriendshipAction(friendship.id))}
      >
        {pending ? <Spinner /> : null}
        Hủy lời mời
      </Button>
    );
  }

  if (friendship?.direction === "incoming") {
    return (
      <div className="flex gap-2">
        <Button
          size={size}
          className={className}
          disabled={pending}
          onClick={() => run(() => acceptFriendRequestAction(friendship.id))}
        >
          {pending ? <Spinner /> : null}
          Chấp nhận
        </Button>
        <Button
          variant="outline"
          size={size}
          disabled={pending}
          onClick={() => run(() => deleteFriendshipAction(friendship.id))}
        >
          Từ chối
        </Button>
      </div>
    );
  }

  return (
    <Button
      variant="default"
      size={size}
      className={className}
      disabled={pending}
      onClick={() => run(() => sendFriendRequestAction(targetId))}
    >
      {pending ? <Spinner /> : null}
      Kết bạn
    </Button>
  );
}
