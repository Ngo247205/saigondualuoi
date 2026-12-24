"use client";

import {
  ArrowLeft,
  Check,
  Crown,
  ImagePlus,
  LogOut,
  MessageCircle,
  Pencil,
  RotateCcw,
  Search,
  Send,
  Settings2,
  Shield,
  UserMinus,
  UserPlus,
  UsersRound,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import {
  addGroupMemberAction,
  editMessageAction,
  getRealtimeMessageAction,
  leaveGroupConversationAction,
  loadOlderMessagesAction,
  recallMessageAction,
  removeGroupMemberAction,
  renameGroupConversationAction,
  searchConversationMessagesAction,
  sendMessageAction,
  transferGroupOwnershipAction,
} from "@/app/actions/messages";
import { markConversationReadAction } from "@/app/actions/friends";
import { createClient } from "@/lib/supabase/client";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { formatTime } from "@/lib/format";
import { MAX_IMAGE_BYTES } from "@/lib/media";
import { removeDirectUploads, uploadFileDirectToStorage } from "@/lib/storage-upload";
import type {
  ConversationDetailDTO,
  MessageDTO,
  MessageReadDTO,
  ProfileSummary,
} from "@/lib/types";
import { cn } from "@/lib/utils";

const EDIT_WINDOW_MS = 15 * 60 * 1000;

function dayLabel(input: string) {
  const date = new Date(input);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Hôm nay";
  if (date.toDateString() === yesterday.toDateString()) return "Hôm qua";
  return date.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function generateClientMessageId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function ChatRoom({
  conversation,
  currentUserId,
  initialMessages,
  initialReads,
  initialNextCursor,
  initialHasMore,
  availableFriends = [],
}: {
  conversation: ConversationDetailDTO;
  currentUserId: string;
  initialMessages: MessageDTO[];
  initialReads: MessageReadDTO[];
  initialNextCursor: string | null;
  initialHasMore: boolean;
  availableFriends?: ProfileSummary[];
}) {
  const router = useRouter();
  const [messages, setMessages] = React.useState(initialMessages);
  const [reads, setReads] = React.useState(initialReads);
  const [cursor, setCursor] = React.useState(initialNextCursor);
  const [hasMore, setHasMore] = React.useState(initialHasMore);
  const [loadingOlder, setLoadingOlder] = React.useState(false);
  const [text, setText] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();
  const [connection, setConnection] = React.useState<"connecting" | "online" | "offline">("connecting");

  // Server-side full-history search
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [searchResults, setSearchResults] = React.useState<MessageDTO[] | null>(null);
  const [searching, setSearching] = React.useState(false);

  // Edit & recall state
  const [editingMessageId, setEditingMessageId] = React.useState<string | null>(null);
  const [editDraft, setEditDraft] = React.useState("");
  const [messageActionBusyId, setMessageActionBusyId] = React.useState<string | null>(null);
  const [recallTargetId, setRecallTargetId] = React.useState<string | null>(null);

  // Group management state
  const [groupDialogOpen, setGroupDialogOpen] = React.useState(false);
  const [groupTitle, setGroupTitle] = React.useState(conversation.title);
  const [groupTitleInput, setGroupTitleInput] = React.useState(conversation.title);
  const [members, setMembers] = React.useState(conversation.members);
  const [groupBusy, setGroupBusy] = React.useState(false);

  const submitLockRef = React.useRef(false);
  const pendingClientMsgIdRef = React.useRef<string | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const formRef = React.useRef<HTMLFormElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    setGroupTitle(conversation.title);
    setGroupTitleInput(conversation.title);
    setMembers(conversation.members);
  }, [conversation.title, conversation.members]);

  const otherMembers = members.filter((member) => member.user_id !== currentUserId);
  const isDirect = conversation.type === "direct";
  const directOther = otherMembers[0]?.profile ?? null;
  const myMember = members.find((member) => member.user_id === currentUserId);
  const isGroupOwner = !isDirect && myMember?.role === "owner";

  const addableFriends = React.useMemo(() => {
    const memberIds = new Set(members.map((m) => m.user_id));
    return availableFriends.filter((f) => !memberIds.has(f.id));
  }, [availableFriends, members]);

  React.useLayoutEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, []);

  React.useEffect(() => {
    void markConversationReadAction(conversation.id);
  }, [conversation.id]);

  React.useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const upsertMessage = React.useCallback((message: MessageDTO) => {
    setMessages((current) => {
      const idx = current.findIndex((item) => item.id === message.id);
      if (idx === -1) return [...current, message];
      const next = [...current];
      next[idx] = message;
      return next;
    });
    setSearchResults((current) => {
      if (!current) return current;
      const idx = current.findIndex((item) => item.id === message.id);
      if (idx === -1) return current;
      if (message.recalled_at) return current.filter((item) => item.id !== message.id);
      const next = [...current];
      next[idx] = message;
      return next;
    });
  }, []);

  React.useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`conversation-${conversation.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversation.id}`,
        },
        (payload) => {
          const newId = (payload.new as { id?: string }).id;
          if (!newId) return;
          void (async () => {
            const message = await getRealtimeMessageAction(newId);
            if (!message) return;
            upsertMessage(message);
            if (message.sender_id !== currentUserId) {
              void markConversationReadAction(conversation.id);
              const element = scrollRef.current;
              if (element) {
                const nearBottom =
                  element.scrollHeight - element.scrollTop - element.clientHeight < 160;
                if (nearBottom) {
                  requestAnimationFrame(() => {
                    element.scrollTop = element.scrollHeight;
                  });
                }
              }
            }
          })();
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversation.id}`,
        },
        (payload) => {
          const updatedId = (payload.new as { id?: string }).id;
          if (!updatedId) return;
          void (async () => {
            const message = await getRealtimeMessageAction(updatedId);
            if (!message) return;
            upsertMessage(message);
          })();
        },
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "message_reads" },
        (payload) => {
          const row = payload.new as MessageReadDTO;
          setReads((current) => {
            if (
              current.some(
                (item) => item.message_id === row.message_id && item.user_id === row.user_id,
              )
            ) {
              return current;
            }
            return [...current, row];
          });
        },
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "conversation_members",
          filter: `conversation_id=eq.${conversation.id}`,
        },
        (payload) => {
          const removedUserId = (payload.old as { user_id?: string } | undefined)?.user_id;
          if (removedUserId === currentUserId) {
            toast.info("Bạn không còn là thành viên của nhóm trò chuyện này.");
            router.push("/messages");
          } else {
            router.refresh();
          }
        },
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") setConnection("online");
        else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") setConnection("offline");
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [upsertMessage, conversation.id, currentUserId, router]);

  // Debounced server-side search across full accessible conversation history
  React.useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!searchOpen || !trimmed) {
      setSearchResults(null);
      setSearching(false);
      return;
    }

    let cancelled = false;
    setSearching(true);
    const timer = window.setTimeout(() => {
      void searchConversationMessagesAction(conversation.id, trimmed)
        .then((res) => {
          if (cancelled) return;
          if (res.ok) {
            setSearchResults(res.data.messages);
          } else {
            toast.error(res.error);
          }
        })
        .catch(() => {
          if (!cancelled) toast.error("Không thể tìm kiếm lịch sử tin nhắn lúc này.");
        })
        .finally(() => {
          if (!cancelled) setSearching(false);
        });
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [conversation.id, searchOpen, searchQuery]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (submitLockRef.current || pending) return;
    if (!text.trim() && !file) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      toast.error("Thiết bị đang ngoại tuyến. Tin nhắn chưa được gửi.");
      return;
    }

    if (!pendingClientMsgIdRef.current) {
      pendingClientMsgIdRef.current = generateClientMessageId();
    }
    const clientMessageId = pendingClientMsgIdRef.current;

    submitLockRef.current = true;
    startTransition(async () => {
      let uploadedPath: string | null = null;
      try {
        const formData = new FormData();
        formData.set("content", text);
        formData.set("clientMessageId", clientMessageId);

        if (file) {
          const up = await uploadFileDirectToStorage("chat-media", conversation.id, file, "image");
          if (!up.ok) {
            toast.error(up.error);
            return;
          }
          uploadedPath = up.data.path;
          formData.set("imagePath", uploadedPath);
        }

        const result = await sendMessageAction(conversation.id, formData);
        if (!result.ok) {
          if (uploadedPath) await removeDirectUploads("chat-media", [uploadedPath]);
          toast.error(result.error);
          return;
        }
        upsertMessage(result.data.message);
        pendingClientMsgIdRef.current = null;
        setText("");
        setFile(null);
        requestAnimationFrame(() => {
          const element = scrollRef.current;
          if (element) element.scrollTop = element.scrollHeight;
        });
      } catch {
        if (uploadedPath) await removeDirectUploads("chat-media", [uploadedPath]);
        toast.error("Không thể gửi tin nhắn do lỗi kết nối. Nội dung vẫn được giữ lại để thử lại.");
      } finally {
        submitLockRef.current = false;
      }
    });
  };

  const handleStartEdit = (message: MessageDTO) => {
    setEditingMessageId(message.id);
    setEditDraft(message.content);
  };

  const handleSaveEdit = async (messageId: string) => {
    const trimmed = editDraft.trim();
    if (!trimmed) {
      toast.error("Nội dung tin nhắn không được để trống.");
      return;
    }
    setMessageActionBusyId(messageId);
    try {
      const res = await editMessageAction(messageId, trimmed);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      upsertMessage(res.data.message);
      setEditingMessageId(null);
      setEditDraft("");
      toast.success(res.message ?? "Đã chỉnh sửa tin nhắn.");
    } catch {
      toast.error("Không thể sửa tin nhắn lúc này.");
    } finally {
      setMessageActionBusyId(null);
    }
  };

  const handleConfirmRecall = async () => {
    if (!recallTargetId) return;
    const id = recallTargetId;
    setRecallTargetId(null);
    setMessageActionBusyId(id);
    try {
      const res = await recallMessageAction(id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      upsertMessage(res.data.message);
      if (editingMessageId === id) {
        setEditingMessageId(null);
        setEditDraft("");
      }
      toast.success(res.message ?? "Đã thu hồi tin nhắn.");
    } catch {
      toast.error("Không thể thu hồi tin nhắn lúc này.");
    } finally {
      setMessageActionBusyId(null);
    }
  };

  const handleRenameGroup = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = groupTitleInput.trim();
    if (!trimmed || trimmed === groupTitle) return;
    setGroupBusy(true);
    try {
      const res = await renameGroupConversationAction(conversation.id, trimmed);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setGroupTitle(res.data.title);
      toast.success(res.message ?? "Đã đổi tên nhóm.");
      router.refresh();
    } finally {
      setGroupBusy(false);
    }
  };

  const handleAddMember = async (friend: ProfileSummary) => {
    setGroupBusy(true);
    try {
      const res = await addGroupMemberAction(conversation.id, friend.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setMembers((prev) =>
        prev.some((m) => m.user_id === friend.id)
          ? prev
          : [...prev, { user_id: friend.id, role: "member", profile: friend }],
      );
      toast.success(`Đã thêm ${friend.display_name} vào nhóm.`);
      router.refresh();
    } finally {
      setGroupBusy(false);
    }
  };

  const handleRemoveMember = async (targetUserId: string, displayName: string) => {
    setGroupBusy(true);
    try {
      const res = await removeGroupMemberAction(conversation.id, targetUserId);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setMembers((prev) => prev.filter((m) => m.user_id !== targetUserId));
      toast.success(`Đã xóa ${displayName} khỏi nhóm.`);
      router.refresh();
    } finally {
      setGroupBusy(false);
    }
  };

  const handleTransferOwnership = async (newOwnerId: string, displayName: string) => {
    setGroupBusy(true);
    try {
      const res = await transferGroupOwnershipAction(conversation.id, newOwnerId);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setMembers((prev) =>
        prev.map((m) => {
          if (m.user_id === newOwnerId) return { ...m, role: "owner" };
          if (m.user_id === currentUserId) return { ...m, role: "member" };
          return m;
        }),
      );
      toast.success(`Đã chuyển quyền trưởng nhóm cho ${displayName}.`);
      router.refresh();
    } finally {
      setGroupBusy(false);
    }
  };

  const handleLeaveGroup = async () => {
    setGroupBusy(true);
    try {
      const res = await leaveGroupConversationAction(conversation.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? "Đã rời nhóm.");
      setGroupDialogOpen(false);
      router.push("/messages");
      router.refresh();
    } finally {
      setGroupBusy(false);
    }
  };

  const loadOlder = async () => {
    if (loadingOlder || !cursor) return;
    setLoadingOlder(true);
    const element = scrollRef.current;
    const previousHeight = element?.scrollHeight ?? 0;
    const result = await loadOlderMessagesAction(conversation.id, cursor);
    setMessages((current) => {
      const existing = new Set(current.map((item) => item.id));
      return [...result.messages.filter((item) => !existing.has(item.id)), ...current];
    });
    setCursor(result.nextCursor);
    setHasMore(result.hasMore);
    setLoadingOlder(false);
    requestAnimationFrame(() => {
      const node = scrollRef.current;
      if (node) node.scrollTop = node.scrollHeight - previousHeight;
    });
  };

  const onPickFile = (selected: File | null) => {
    if (!selected) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(selected.type)) {
      toast.error("Chỉ hỗ trợ ảnh JPG, PNG, WEBP, GIF.");
      return;
    }
    if (selected.size > MAX_IMAGE_BYTES) {
      toast.error("Ảnh tối đa 8MB.");
      return;
    }
    setFile(selected);
  };

  const readersFor = (messageId: string) => {
    const ids = new Set(otherMembers.map((member) => member.user_id));
    return reads.filter((read) => read.message_id === messageId && ids.has(read.user_id));
  };

  const canEditMessage = (message: MessageDTO) => {
    if (message.sender_id !== currentUserId) return false;
    if (message.recalled_at || !message.content) return false;
    return Date.now() - new Date(message.created_at).getTime() <= EDIT_WINDOW_MS;
  };

  const isSearchingHistory = searchOpen && searchQuery.trim().length > 0;
  const visibleMessages = isSearchingHistory ? (searchResults ?? []) : messages;

  return (
    <section className="flex h-[calc(100dvh-9.5rem)] flex-col overflow-hidden rounded-2xl border bg-card shadow-sm md:h-[calc(100dvh-4rem)]">
      <header className="flex items-center gap-3 border-b px-3 py-2.5">
        <Link
          href="/messages"
          aria-label="Quay lại danh sách tin nhắn"
          className={cn(buttonVariants({ variant: "ghost", size: "iconSm" }), "md:hidden")}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Link>
        {directOther ? (
          <Link
            href={`/profile/${directOther.username}`}
            className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Avatar src={directOther.avatar_url} name={directOther.display_name} size="sm" />
          </Link>
        ) : (
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-secondary">
            <UsersRound className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          {directOther ? (
            <Link
              href={`/profile/${directOther.username}`}
              className="block truncate text-sm font-semibold hover:underline"
            >
              {groupTitle}
            </Link>
          ) : (
            <p className="truncate text-sm font-semibold">{groupTitle}</p>
          )}
          <p className="truncate text-[11px] text-muted-foreground">
            {members.length} thành viên
            {connection === "offline" ? " · Mất kết nối realtime" : null}
          </p>
        </div>
        {!isDirect ? (
          <Button
            type="button"
            variant="ghost"
            size="iconSm"
            aria-label="Quản lý nhóm trò chuyện"
            onClick={() => setGroupDialogOpen(true)}
          >
            <Settings2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        ) : null}
        <Button
          type="button"
          variant="ghost"
          size="iconSm"
          aria-label="Tìm kiếm trong cuộc trò chuyện"
          aria-pressed={searchOpen}
          onClick={() => {
            setSearchOpen((prev) => !prev);
            if (searchOpen) {
              setSearchQuery("");
              setSearchResults(null);
            }
          }}
        >
          <Search className="h-4 w-4" aria-hidden="true" />
        </Button>
        <span
          title={
            connection === "online"
              ? "Realtime đang hoạt động"
              : connection === "connecting"
                ? "Đang kết nối realtime"
                : "Không thể kết nối realtime"
          }
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground"
        >
          {connection === "online" ? (
            <Wifi className="h-4 w-4 text-emerald-500" aria-hidden="true" />
          ) : connection === "connecting" ? (
            <Spinner label="Đang kết nối" />
          ) : (
            <WifiOff className="h-4 w-4 text-destructive" aria-hidden="true" />
          )}
        </span>
        <Link
          href="/messages"
          className="hidden text-xs font-medium text-primary hover:underline md:block"
        >
          Tất cả tin nhắn
        </Link>
      </header>

      {searchOpen ? (
        <div className="flex items-center gap-2 border-b bg-muted/40 px-3 py-2">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Tìm trong toàn bộ lịch sử cuộc trò chuyện..."
            aria-label="Tìm tin nhắn trong lịch sử cuộc trò chuyện"
            className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
          />
          {searching ? (
            <Spinner label="Đang tìm" />
          ) : isSearchingHistory ? (
            <span className="text-[11px] text-muted-foreground">
              {visibleMessages.length} kết quả
            </span>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="iconSm"
            aria-label="Đóng tìm kiếm tin nhắn"
            onClick={() => {
              setSearchOpen(false);
              setSearchQuery("");
              setSearchResults(null);
            }}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      ) : null}

      <div
        ref={scrollRef}
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
        role="log"
        aria-live="polite"
        aria-label={`Tin nhắn trong ${groupTitle}`}
        tabIndex={0}
      >
        {hasMore && !isSearchingHistory ? (
          <div className="flex justify-center pb-2">
            <Button variant="ghost" size="sm" onClick={() => void loadOlder()} disabled={loadingOlder}>
              {loadingOlder ? <Spinner /> : null}
              {loadingOlder ? "Đang tải..." : "Tải tin nhắn cũ hơn"}
            </Button>
          </div>
        ) : null}

        {visibleMessages.length === 0 ? (
          <EmptyState
            icon={MessageCircle}
            title={
              isSearchingHistory
                ? searching
                  ? "Đang tìm tin nhắn..."
                  : "Không tìm thấy tin nhắn phù hợp"
                : "Bắt đầu cuộc trò chuyện"
            }
            description={
              isSearchingHistory
                ? "Thử từ khóa khác trong lịch sử tin nhắn."
                : "Gửi lời chào đầu tiên hoặc chia sẻ một hình ảnh."
            }
            className="my-8 border-0 bg-transparent"
          />
        ) : (
          visibleMessages.map((message, index) => {
            const previous = index > 0 ? visibleMessages[index - 1] : null;
            const showDay =
              !previous ||
              new Date(previous.created_at).toDateString() !==
                new Date(message.created_at).toDateString();
            const mine = message.sender_id === currentUserId;
            const isRecalled = Boolean(message.recalled_at);
            const isEditing = editingMessageId === message.id;
            const isActionBusy = messageActionBusyId === message.id;
            const editable = canEditMessage(message);
            const readers = mine ? readersFor(message.id) : [];
            const readLabel = mine
              ? isDirect
                ? readers.length > 0
                  ? "Đã đọc"
                  : "Đã gửi"
                : readers.length > 0
                  ? `Đã xem bởi ${readers.length}`
                  : "Đã gửi"
              : "";

            return (
              <div key={message.id} className="group">
                {showDay ? (
                  <p className="py-2 text-center text-[11px] font-medium text-muted-foreground">
                    {dayLabel(message.created_at)}
                  </p>
                ) : null}
                <div className={cn("flex items-end gap-2", mine ? "justify-end" : "justify-start")}>
                  {!mine ? (
                    <Link
                      href={`/profile/${message.sender.username}`}
                      className="mb-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Avatar
                        src={message.sender.avatar_url}
                        name={message.sender.display_name}
                        size="xs"
                      />
                    </Link>
                  ) : null}
                  <div className={cn("max-w-[80%] space-y-1", mine && "items-end")}>
                    {!mine && !isDirect ? (
                      <p className="px-1 text-[11px] font-medium text-muted-foreground">
                        {message.sender.display_name}
                      </p>
                    ) : null}

                    {isEditing ? (
                      <div className="space-y-1.5 rounded-2xl border bg-background p-2.5 shadow-sm">
                        <Textarea
                          rows={2}
                          value={editDraft}
                          maxLength={2000}
                          onChange={(event) => setEditDraft(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === "Escape") {
                              setEditingMessageId(null);
                              setEditDraft("");
                            }
                          }}
                          className="min-h-[60px] text-sm"
                          aria-label="Chỉnh sửa nội dung tin nhắn"
                        />
                        <div className="flex justify-end gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            disabled={isActionBusy}
                            onClick={() => {
                              setEditingMessageId(null);
                              setEditDraft("");
                            }}
                          >
                            Hủy
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="gradient"
                            disabled={isActionBusy || !editDraft.trim()}
                            onClick={() => void handleSaveEdit(message.id)}
                          >
                            {isActionBusy ? <Spinner className="text-white" /> : <Check className="h-3.5 w-3.5" />}
                            Lưu
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div
                        className={cn(
                          "rounded-2xl px-3 py-2 text-sm shadow-sm",
                          isRecalled
                            ? "border border-dashed bg-muted/50 italic text-muted-foreground"
                            : mine
                              ? "rounded-br-md bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white"
                              : "rounded-bl-md bg-muted text-foreground",
                        )}
                      >
                        {isRecalled ? (
                          <p>Tin nhắn đã được thu hồi</p>
                        ) : (
                          <>
                            {message.image_url ? (
                              <img
                                src={message.image_url}
                                alt="Hình ảnh trong tin nhắn"
                                loading="lazy"
                                className="mb-1 max-h-72 w-full max-w-xs rounded-lg object-cover"
                              />
                            ) : null}
                            {message.content ? (
                              <p className="whitespace-pre-wrap break-words">{message.content}</p>
                            ) : null}
                          </>
                        )}
                      </div>
                    )}

                    <div
                      className={cn(
                        "flex flex-wrap items-center gap-2 px-1 text-[10px] text-muted-foreground",
                        mine && "justify-end",
                      )}
                    >
                      <time dateTime={message.created_at}>{formatTime(message.created_at)}</time>
                      {message.edited_at && !isRecalled ? <span>(đã chỉnh sửa)</span> : null}
                      {readLabel ? <span>{readLabel}</span> : null}
                      {mine && !isRecalled && !isEditing ? (
                        <span className="inline-flex items-center gap-1 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
                          {editable ? (
                            <button
                              type="button"
                              disabled={isActionBusy}
                              onClick={() => handleStartEdit(message)}
                              className="inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-[10px] text-muted-foreground hover:bg-accent hover:text-foreground"
                            >
                              <Pencil className="h-2.5 w-2.5" aria-hidden="true" />
                              Sửa
                            </button>
                          ) : null}
                          <button
                            type="button"
                            disabled={isActionBusy}
                            onClick={() => setRecallTargetId(message.id)}
                            className="inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-[10px] text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          >
                            <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
                            Thu hồi
                          </button>
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <form ref={formRef} onSubmit={submit} className="border-t p-3" noValidate>
        {previewUrl ? (
          <div className="relative mb-2 inline-block">
            <img
              src={previewUrl}
              alt="Ảnh xem trước"
              className="h-20 w-20 rounded-lg border object-cover"
            />
            <button
              type="button"
              onClick={() => setFile(null)}
              aria-label="Xóa ảnh đã chọn"
              className="absolute -right-1.5 -top-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        <div className="flex items-end gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            onChange={(event) => {
              onPickFile(event.target.files?.[0] ?? null);
              event.target.value = "";
            }}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Chọn ảnh để gửi"
            onClick={() => inputRef.current?.click()}
            disabled={pending}
          >
            <ImagePlus className="h-5 w-5" aria-hidden="true" />
          </Button>
          <label htmlFor="chat-input" className="sr-only">
            Nội dung tin nhắn
          </label>
          <Textarea
            id="chat-input"
            rows={1}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              if (!event.target.value.trim() && !file) {
                pendingClientMsgIdRef.current = null;
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                formRef.current?.requestSubmit();
              }
            }}
            maxLength={2000}
            placeholder="Nhập tin nhắn..."
            className="max-h-32 min-h-[44px] resize-none py-2.5"
          />
          <Button
            type="submit"
            size="icon"
            variant="gradient"
            aria-label="Gửi tin nhắn"
            disabled={pending || (!text.trim() && !file)}
          >
            {pending ? <Spinner className="text-white" /> : <Send className="h-4 w-4" aria-hidden="true" />}
          </Button>
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Shield className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>Tin nhắn được bảo vệ theo phân quyền thành viên; hiện chưa áp dụng mã hóa đầu cuối (E2EE).</span>
        </p>
      </form>

      {/* Recall confirmation dialog */}
      <Dialog open={Boolean(recallTargetId)} onOpenChange={(open) => !open && setRecallTargetId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Thu hồi tin nhắn?</DialogTitle>
            <DialogDescription>
              Tin nhắn (kèm ảnh nếu có) sẽ bị thu hồi với mọi thành viên trong cuộc trò chuyện này và không thể khôi phục.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setRecallTargetId(null)}>
              Hủy
            </Button>
            <Button type="button" variant="destructive" onClick={() => void handleConfirmRecall()}>
              Thu hồi tin nhắn
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Group management dialog */}
      {!isDirect ? (
        <Dialog open={groupDialogOpen} onOpenChange={setGroupDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <UsersRound className="h-5 w-5 text-primary" aria-hidden="true" />
                Quản lý nhóm trò chuyện
              </DialogTitle>
              <DialogDescription>
                {isGroupOwner
                  ? "Bạn là trưởng nhóm. Có thể đổi tên, thêm/xóa thành viên hoặc chuyển quyền trưởng nhóm."
                  : "Xem danh sách thành viên hoặc rời khỏi nhóm trò chuyện này."}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {isGroupOwner ? (
                <form onSubmit={handleRenameGroup} className="space-y-1.5">
                  <label htmlFor="group-title-edit" className="text-xs font-medium text-muted-foreground">
                    Tên nhóm
                  </label>
                  <div className="flex gap-2">
                    <Input
                      id="group-title-edit"
                      value={groupTitleInput}
                      onChange={(event) => setGroupTitleInput(event.target.value)}
                      maxLength={80}
                      disabled={groupBusy}
                    />
                    <Button
                      type="submit"
                      size="sm"
                      disabled={groupBusy || !groupTitleInput.trim() || groupTitleInput.trim() === groupTitle}
                    >
                      Lưu tên
                    </Button>
                  </div>
                </form>
              ) : null}

              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Thành viên ({members.length}/50)
                </p>
                <ul className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
                  {members.map((member) => {
                    const isSelf = member.user_id === currentUserId;
                    const memberIsOwner = member.role === "owner";
                    return (
                      <li
                        key={member.user_id}
                        className="flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <Avatar
                            src={member.profile.avatar_url}
                            name={member.profile.display_name}
                            size="xs"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold">
                              {member.profile.display_name}
                              {isSelf ? " (Bạn)" : ""}
                            </p>
                            <p className="truncate text-[11px] text-muted-foreground">
                              @{member.profile.username}
                              {memberIsOwner ? " · Trưởng nhóm" : ""}
                            </p>
                          </div>
                        </div>
                        {isGroupOwner && !isSelf ? (
                          <div className="flex shrink-0 items-center gap-1">
                            <Button
                              type="button"
                              size="iconSm"
                              variant="ghost"
                              title="Chuyển quyền trưởng nhóm"
                              aria-label={`Chuyển quyền trưởng nhóm cho ${member.profile.display_name}`}
                              disabled={groupBusy}
                              onClick={() =>
                                void handleTransferOwnership(member.user_id, member.profile.display_name)
                              }
                            >
                              <Crown className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                            </Button>
                            <Button
                              type="button"
                              size="iconSm"
                              variant="ghost"
                              title="Xóa khỏi nhóm"
                              aria-label={`Xóa ${member.profile.display_name} khỏi nhóm`}
                              disabled={groupBusy}
                              onClick={() =>
                                void handleRemoveMember(member.user_id, member.profile.display_name)
                              }
                            >
                              <UserMinus className="h-3.5 w-3.5 text-destructive" aria-hidden="true" />
                            </Button>
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </div>

              {isGroupOwner ? (
                <div className="space-y-2 border-t pt-3">
                  <p className="text-xs font-medium text-muted-foreground">
                    Thêm bạn bè vào nhóm
                  </p>
                  {addableFriends.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      Tất cả bạn bè hiện tại đã ở trong nhóm hoặc bạn chưa có thêm bạn bè nào.
                    </p>
                  ) : (
                    <ul className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                      {addableFriends.map((friend) => (
                        <li
                          key={friend.id}
                          className="flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <Avatar src={friend.avatar_url} name={friend.display_name} size="xs" />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-medium">{friend.display_name}</p>
                              <p className="truncate text-[11px] text-muted-foreground">
                                @{friend.username}
                              </p>
                            </div>
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={groupBusy}
                            onClick={() => void handleAddMember(friend)}
                          >
                            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                            Thêm
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : null}
            </div>

            <DialogFooter className="border-t pt-3 sm:justify-between">
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={groupBusy}
                onClick={() => void handleLeaveGroup()}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Rời nhóm
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => setGroupDialogOpen(false)}>
                Đóng
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : null}
    </section>
  );
}
