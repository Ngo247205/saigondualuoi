# Báo cáo Ngừng hoạt động Mạng xã hội An toàn (NAV-03 · M0)

Ngày lập: 25/12/2026 · Áp dụng cho `saigondualuoi` (`D:\DU AN MXH`).

## 1. Bảng ánh xạ Route → Page → Action → RPC → Bảng / Bucket

| Route cũ | Trạng thái M0 | Server Actions đã khóa ở server | RPC / Bảng / Bucket liên quan | Thành phần dùng chung ĐƯỢC GIỮ |
|---|---|---|---|---|
| `/feed`, `/posts/[id]`, `/saved` | GET/HEAD → `307 /learn` (xóa query/ID); non-GET → `410 Gone`; page redirect `/learn` | `src/app/actions/posts.ts` (tất cả mutation trả lỗi tạm ngừng) | `posts`, `post_media`, `post_likes`, `comments`, `bookmarks`, bucket `post-media` | Không ảnh hưởng `profiles`, `studio_documents`, `subscription_plans` |
| `/videos` | GET/HEAD → `307 /learn`; non-GET → `410 Gone`; page redirect `/learn` | `src/app/actions/posts.ts` | `posts`, `post_media`, bucket `post-media` | Không xóa bucket hay dữ liệu |
| `/friends`, `/profile/[username]` | GET/HEAD → `307 /learn`; non-GET → `410 Gone`; page redirect `/learn` | `src/app/actions/friends.ts` (tất cả mutation trả lỗi tạm ngừng) | `friendships`, `blocks`, `privacy_settings` | `profiles` (dùng chung cho Auth, Studio Pro, Admin, Học tập), buckets `avatars` & `covers` (cài đặt tài khoản `/settings/profile`) |
| `/messages`, `/messages/[id]` | GET/HEAD → `307 /learn`; non-GET → `410 Gone`; page redirect `/learn` | `src/app/actions/messages.ts`, `src/app/actions/friends.ts` | `conversations`, `conversation_members`, `messages`, `message_reads`, bucket `chat-media`, RPC chat ở `001/002/004/010` | **Giữ nguyên migration `010`** vì chứa `studio_documents.revision`, `studio_documents_select` owner-only, `admin_review_upgrade_request` và `cleanup_old_rate_limits` |
| `/notifications` | GET/HEAD → `307 /learn`; non-GET → `410 Gone`; page redirect `/learn` | `src/app/actions/notifications.ts` | `notifications`, `reports` | `reports` giữ read-only trong `/admin/reports` để xử lý tồn đọng |
| `/shop` | GET/HEAD → `307 /learn`; non-GET → `410 Gone`; page redirect `/learn` | Không có DB mutation | `localStorage` giỏ hàng mẫu | Không có dữ liệu server bị xóa |
| `/demo/feed`, `/demo/videos`, `/demo/messages`, `/demo/friends`, `/demo/notifications`, `/demo/saved`, `/demo/shop`, `/demo/profile/*`, `/demo/activity` | Chặn ở middleware (`307 /learn`) và `src/app/demo/[[...section]]/page.tsx` | Không có | Chỉ demo cục bộ dev | Chỉ còn mở công cụ dev cục bộ (`studio`, `music`, `games`, `arena`, `security`, `privacy`) khi `isLocalDemoEnabled` |

## 2. Phân tách bảng dùng chung (KHÔNG thu hồi đại trà)

Các bảng & bucket **bắt buộc tiếp tục hoạt động** cho Tài khoản, Studio, Hỗ trợ và Quản trị:
- `public.profiles`, `public.username_available`, `public.account_mfa_ready`, `public.is_admin`
- `public.subscription_plans`, `public.user_subscriptions`, `public.upgrade_requests`, `public.studio_documents`
- `public.support_tickets`, `public.admin_audit_logs`, `public.rate_limits`
- RPC `admin_review_upgrade_request`, `admin_set_user_admin`, `cleanup_old_rate_limits`
- Storage buckets `avatars`, `covers` (cho `/settings/profile`)

## 3. Báo cáo dữ liệu cũ & giới hạn hiện tại (không hứa sai)

1. **Dữ liệu từng công khai hoặc đã có URL ký sẵn:** Ẩn giao diện và chặn Server Action trong Next.js **không** tự động làm dữ liệu đã từng công khai biến mất khỏi các bản sao ngoài hệ thống, và **chưa** tự khóa truy cập trực tiếp bằng Supabase Data API (`anon`/`authenticated`) tới các bảng xã hội cho đến khi chủ dự án chủ động áp dụng bản migration khóa quyền ở Mục 4 trên môi trường đích.
2. **Bảo toàn dữ liệu:** Toàn bộ bài viết, tin nhắn, ảnh/video trong `post-media` và `chat-media` cũ **không bị xóa**.
3. **Lấy lại hoặc xóa dữ liệu cũ:** Người dùng có thể gửi yêu cầu qua nút **Hỗ trợ ngay** hoặc trang `/privacy` để quản trị viên xử lý theo quy trình đã duyệt.

## 4. Dự thảo SQL khóa quyền Supabase trực tiếp (Có thể hoàn tác — CHƯA chạy lên production)

> Chỉ chạy trên môi trường đích sau khi chủ dự án duyệt và sao lưu DB. Không đặt thẳng vào chuỗi migration kiểm thử `check-account-mfa.mjs` nếu chưa cập nhật fixture PGlite.

```sql
-- ÁP DỤNG KHÓA TẠM NGỪNG CÁC BẢNG/RPC MẠNG XÃ HỘI (KHÔNG XÓA DỮ LIỆU, KHÔNG ĐỤNG BẢNG DÙNG CHUNG)
begin;

-- 1. Chặn ghi/đọc trực tiếp các bảng xã hội từ anon & authenticated
revoke select, insert, update, delete on
  public.posts,
  public.post_media,
  public.post_likes,
  public.comments,
  public.bookmarks,
  public.friendships,
  public.blocks,
  public.conversations,
  public.conversation_members,
  public.messages,
  public.message_reads,
  public.notifications
from anon, authenticated;

-- 2. Thu hồi EXECUTE trên các RPC chat xã hội (giữ nguyên Studio/Admin/MFA RPC)
revoke execute on function
  public.get_or_create_direct_conversation(uuid),
  public.create_group_conversation(text, uuid[]),
  public.mark_conversation_read(uuid),
  public.get_conversation_overview(),
  public.edit_message(uuid, text),
  public.recall_message(uuid),
  public.rename_group_conversation(uuid, text),
  public.add_group_member(uuid, uuid),
  public.remove_group_member(uuid, uuid),
  public.transfer_group_ownership(uuid, uuid),
  public.leave_group_conversation(uuid)
from authenticated;

-- 3. Khóa upload/tải mới vào bucket chat-media và post-media bằng restrictive policy
drop policy if exists social_media_paused on storage.objects;
create policy social_media_paused on storage.objects as restrictive for all to anon, authenticated
  using (bucket_id not in ('post-media', 'chat-media'))
  with check (bucket_id not in ('post-media', 'chat-media'));

commit;
```

### Lệnh hoàn tác (Rollback) nếu cần mở lại để xuất dữ liệu:

```sql
begin;
drop policy if exists social_media_paused on storage.objects;
-- Cấp lại quyền SELECT/INSERT/UPDATE/DELETE và EXECUTE đúng theo migrations 001, 004, 006, 010.
commit;
```
