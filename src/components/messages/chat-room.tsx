"use client";

import {
  ArrowLeft,
  ImagePlus,
  MessageCircle,
  Search,
  Send,
  Shield,
  UsersRound,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";
import {
  getRealtimeMessageAction,
  loadOlderMessagesAction,
  sendMessageAction,
} from "@/app/actions/messages";
import { markConversationReadAction } from "@/app/actions/friends";
import { createClient } from "@/lib/supabase/client";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { formatTime } from "@/lib/format";
import { MAX_IMAGE_BYTES } from "@/lib/media";
import { removeDirectUploads, uploadFileDirectToStorage } from "@/lib/storage-upload";
import type {
  ConversationDetailDTO,
  MessageDTO,
  MessageReadDTO,
} from "@/lib/types";
import { cn } from "@/lib/utils";

function dayLabel(input: string) {
  const date = new Date(input);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Hôm nay";
  if (date.toDateString() === yesterday.toDateString()) return "Hôm qua";
  return date.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function ChatRoom({
  conversation,
  currentUserId,
  initialMessages,
  initialReads,
  initialNextCursor,
  initialHasMore,
}: {
  conversation: ConversationDetailDTO;
  currentUserId: string;
  initialMessages: MessageDTO[];
  initialReads: MessageReadDTO[];
  initialNextCursor: string | null;
  initialHasMore: boolean;
}) {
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
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const submitLockRef = React.useRef(false);

  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const formRef = React.useRef<HTMLFormElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const otherMembers = conversation.members.filter((member) => member.user_id !== currentUserId);
  const isDirect = conversation.type === "direct";
  const directOther = otherMembers[0]?.profile ?? null;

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

  const appendMessage = React.useCallback((message: MessageDTO) => {
    setMessages((current) =>
      current.some((item) => item.id === message.id) ? current : [...current, message],
    );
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
            appendMessage(message);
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
      .subscribe((status) => {
        if (status === "SUBSCRIBED") setConnection("online");
        else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") setConnection("offline");
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [appendMessage, conversation.id, currentUserId]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (submitLockRef.current || pending) return;
    if (!text.trim() && !file) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      toast.error("Thiết bị đang ngoại tuyến. Tin nhắn chưa được gửi.");
      return;
    }

    submitLockRef.current = true;
    startTransition(async () => {
      let uploadedPath: string | null = null;
      try {
        const formData = new FormData();
        formData.set("content", text);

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
        appendMessage(result.data.message);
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

  const visibleMessages = React.useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase("vi");
    if (!q) return messages;
    return messages.filter((m) => m.content.toLocaleLowerCase("vi").includes(q));
  }, [messages, searchQuery]);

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
              {conversation.title}
            </Link>
          ) : (
            <p className="truncate text-sm font-semibold">{conversation.title}</p>
          )}
          <p className="truncate text-[11px] text-muted-foreground">
            {conversation.members.length} thành viên
            {connection === "offline" ? " · Mất kết nối realtime" : null}
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="iconSm"
          aria-label="Tìm kiếm trong cuộc trò chuyện"
          aria-pressed={searchOpen}
          onClick={() => {
            setSearchOpen((prev) => !prev);
            if (searchOpen) setSearchQuery("");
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
            placeholder="Tìm tin nhắn đã tải trong cuộc trò chuyện..."
            aria-label="Tìm tin nhắn trong cuộc trò chuyện"
            className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
          />
          {searchQuery ? (
            <span className="text-[11px] text-muted-foreground">{visibleMessages.length} kết quả</span>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="iconSm"
            aria-label="Đóng tìm kiếm tin nhắn"
            onClick={() => {
              setSearchOpen(false);
              setSearchQuery("");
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
        aria-label={`Tin nhắn trong ${conversation.title}`}
        tabIndex={0}
      >
        {hasMore ? (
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
            title={searchQuery.trim() ? "Không tìm thấy tin nhắn phù hợp" : "Bắt đầu cuộc trò chuyện"}
            description={
              searchQuery.trim()
                ? "Thử từ khóa khác hoặc tải thêm tin nhắn cũ hơn."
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
              <div key={message.id}>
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
                    <div
                      className={cn(
                        "rounded-2xl px-3 py-2 text-sm shadow-sm",
                        mine
                          ? "rounded-br-md bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white"
                          : "rounded-bl-md bg-muted text-foreground",
                      )}
                    >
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
                    </div>
                    <p
                      className={cn(
                        "flex items-center gap-2 px-1 text-[10px] text-muted-foreground",
                        mine && "justify-end",
                      )}
                    >
                      <time dateTime={message.created_at}>{formatTime(message.created_at)}</time>
                      {readLabel ? <span>{readLabel}</span> : null}
                    </p>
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
            onChange={(event) => setText(event.target.value)}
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
    </section>
  );
}
