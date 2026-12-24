"use client";

import { UsersRound, Check } from "lucide-react";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createGroupConversationAction } from "@/app/actions/friends";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import type { ProfileSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

export function NewGroupDialog({ friends }: { friends: ProfileSummary[] }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [selected, setSelected] = React.useState<string[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const toggle = (id: string) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (title.trim().length < 2) {
      setError("Tên nhóm phải có ít nhất 2 ký tự.");
      return;
    }
    if (selected.length === 0) {
      setError("Chọn ít nhất một thành viên.");
      return;
    }
    startTransition(async () => {
      const result = await createGroupConversationAction(title.trim(), selected);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast.success("Đã tạo nhóm trò chuyện.");
      setOpen(false);
      setTitle("");
      setSelected([]);
      router.push(`/messages/${result.data.conversationId}`);
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <UsersRound className="h-4 w-4" aria-hidden="true" />
          Tạo nhóm
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tạo nhóm trò chuyện</DialogTitle>
          <DialogDescription>
            Chỉ có thể mời những người bạn chưa chặn bạn. Nhóm tối đa 50 thành viên.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="group-title">Tên nhóm</Label>
            <Input
              id="group-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={80}
              placeholder="Ví dụ: Hội bạn thân"
            />
          </div>

          <div className="space-y-1.5">
            <Label>Thành viên ({selected.length})</Label>
            {friends.length === 0 ? (
              <p className="rounded-xl border border-dashed p-3 text-sm text-muted-foreground">
                Bạn chưa có bạn bè. Hãy kết bạn trước khi tạo nhóm.
              </p>
            ) : (
              <ul className="max-h-56 space-y-1 overflow-y-auto rounded-xl border p-1">
                {friends.map((friend) => {
                  const isSelected = selected.includes(friend.id);
                  return (
                    <li key={friend.id}>
                      <button
                        type="button"
                        onClick={() => toggle(friend.id)}
                        aria-pressed={isSelected}
                        className={cn(
                          "flex w-full items-center gap-2.5 rounded-lg p-2 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          isSelected && "bg-primary/10",
                        )}
                      >
                        <Avatar src={friend.avatar_url} name={friend.display_name} size="sm" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">
                            {friend.display_name}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            @{friend.username}
                          </span>
                        </span>
                        {isSelected ? (
                          <Check className="h-4 w-4 text-primary" aria-hidden="true" />
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {error ? <p role="alert" className="text-xs text-destructive">{error}</p> : null}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" variant="gradient" disabled={pending || friends.length === 0}>
              {pending ? <Spinner className="text-white" /> : null}
              Tạo nhóm
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
