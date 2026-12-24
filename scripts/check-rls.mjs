/**
 * Kiểm tra quyền truy cập giữa các tài khoản bằng RLS thật trên Supabase.
 * Chạy sau khi đã chạy migration 001, 002, 003 và seed trên project THỬ: npm run check:rls
 * (KHÔNG chạy seed trên project production thật.)
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const PASSWORD = "VibeDemo123!";

if (!url || !anonKey || !serviceKey) {
  console.error("Thiếu biến môi trường Supabase trong .env.local.");
  process.exit(1);
}

const service = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

let failures = 0;

function check(name, condition, detail = "") {
  if (condition) {
    console.log(`  PASS  ${name}`);
  } else {
    failures += 1;
    console.error(`  FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

async function login(email) {
  const client = createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { error } = await client.auth.signInWithPassword({ email, password: PASSWORD });
  if (error) throw new Error(`Không đăng nhập được ${email}: ${error.message}`);
  return client;
}

async function main() {
  console.log("Đang kiểm tra RLS và bản vá bảo mật Đợt 1 trên Supabase...\n");

  const { data: profiles, error: profileError } = await service
    .from("profiles")
    .select("id, username, bio")
    .in("username", ["minhan", "khanhchi", "giabinh", "tiendung"]);
  if (profileError) throw profileError;

  const an = profiles.find((item) => item.username === "minhan");
  const chi = profiles.find((item) => item.username === "khanhchi");
  const binh = profiles.find((item) => item.username === "giabinh");
  const dung = profiles.find((item) => item.username === "tiendung");
  if (!an || !chi || !binh || !dung) {
    throw new Error("Chưa seed đủ tài khoản demo. Chạy npm run seed trước.");
  }

  const { data: privatePosts } = await service
    .from("posts")
    .select("id")
    .eq("author_id", chi.id)
    .eq("visibility", "private")
    .limit(1);
  const privatePost = privatePosts?.[0];
  if (!privatePost) throw new Error("Không tìm thấy bài riêng tư của Khánh Chi.");

  const key = [binh.id, dung.id].sort().join(":");
  const { data: foreignConversation } = await service
    .from("conversations")
    .select("id")
    .eq("direct_key", key)
    .maybeSingle();
  if (!foreignConversation) throw new Error("Không tìm thấy cuộc trò chuyện Bình–Dũng.");

  const { data: ownPrivatePosts } = await service
    .from("posts")
    .select("id")
    .eq("author_id", an.id)
    .eq("visibility", "private")
    .limit(1);

  const anonClient = createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const anClient = await login("minhan@vibe.demo");
  const chiClient = await login("khanhchi@vibe.demo");
  const chiBioBefore = chi.bio;

  // --- Quyền đọc/ghi cơ bản ---
  const { data: leakedPrivate } = await anClient
    .from("posts")
    .select("id")
    .eq("id", privatePost.id);
  check(
    "An không đọc được bài riêng tư của Chi",
    (leakedPrivate ?? []).length === 0,
    `nhận ${leakedPrivate?.length ?? 0} bản ghi`,
  );

  const { data: leakedMessages } = await anClient
    .from("messages")
    .select("id, content")
    .eq("conversation_id", foreignConversation.id);
  check(
    "An không đọc được tin nhắn Bình–Dũng",
    (leakedMessages ?? []).length === 0,
    `nhận ${leakedMessages?.length ?? 0} bản ghi`,
  );

  const { data: leakedConversation } = await anClient
    .from("conversations")
    .select("id")
    .eq("id", foreignConversation.id);
  check(
    "An không thấy cuộc trò chuyện không phải thành viên",
    (leakedConversation ?? []).length === 0,
  );

  const { error: updateError, data: updatedRows } = await anClient
    .from("profiles")
    .update({ bio: "BỊ SỬA TRÁI PHÉP" })
    .eq("id", chi.id)
    .select("id");
  const { data: chiAfter } = await service
    .from("profiles")
    .select("bio")
    .eq("id", chi.id)
    .single();
  check(
    "An không sửa được hồ sơ của Chi",
    Boolean(updateError) || (updatedRows ?? []).length === 0,
    updateError?.message ?? "update trả về 0 dòng",
  );
  check(
    "Bio của Chi không bị thay đổi",
    chiAfter?.bio === chiBioBefore,
    "bio đã bị thay đổi",
  );

  const { error: messageError } = await anClient.from("messages").insert({
    conversation_id: foreignConversation.id,
    sender_id: an.id,
    content: "Tin nhắn trái phép",
  });
  check(
    "An không gửi được tin nhắn vào cuộc trò chuyện không phải thành viên",
    Boolean(messageError),
    "insert không bị chặn",
  );

  const { error: likeError } = await anClient
    .from("post_likes")
    .insert({ post_id: privatePost.id, user_id: an.id });
  check(
    "An không thích được bài riêng tư của Chi",
    Boolean(likeError),
    "insert không bị chặn",
  );

  if (ownPrivatePosts && ownPrivatePosts.length > 0) {
    const { data: ownPrivate } = await anClient
      .from("posts")
      .select("id")
      .eq("id", ownPrivatePosts[0].id);
    check(
      "An vẫn đọc được bài riêng tư của chính mình",
      (ownPrivate ?? []).length === 1,
      `nhận ${ownPrivate?.length ?? 0} bản ghi`,
    );
  }

  // --- Phép thử bổ sung cho Đợt 1 (migration 003) ---

  // 1. Tài khoản thường đăng bài mới có RETURNING id (posts_select fix)
  const { data: createdPost, error: createPostErr } = await anClient
    .from("posts")
    .insert({ author_id: an.id, content: "Kiểm thử đăng bài RLS", visibility: "private" })
    .select("id")
    .single();
  check(
    "An đăng bài mới có RETURNING id thành công",
    !createPostErr && Boolean(createdPost?.id),
    createPostErr?.message ?? "",
  );

  // 2. Chặn giả mạo created_at bằng column-level grants
  const { error: spoofDateErr } = await anClient
    .from("posts")
    .insert({
      author_id: an.id,
      content: "Thử giả ngày tạo",
      visibility: "private",
      created_at: "2020-01-01T00:00:00Z",
    });
  check(
    "Client không thể tự đặt created_at khi đăng bài",
    Boolean(spoofDateErr),
    "insert với created_at không bị chặn",
  );

  // 3. Chặn post_media trỏ sang thư mục của bài khác
  if (createdPost?.id) {
    const { error: badMediaErr } = await anClient.from("post_media").insert({
      post_id: createdPost.id,
      type: "image",
      storage_path: `${privatePost.id}/stolen.jpg`,
      position: 0,
    });
    check(
      "post_media không thể trỏ sang thư mục bài viết khác",
      Boolean(badMediaErr),
      "insert storage_path sai post_id không bị chặn",
    );

    // Dọn bài kiểm thử
    await anClient.from("posts").delete().eq("id", createdPost.id);
  }

  // 4. Hàm are_friends chặn khách chưa đăng nhập (anon) và người ngoài cuộc
  const { data: anonFriends, error: anonFriendsErr } = await anonClient.rpc("are_friends", {
    a: an.id,
    b: binh.id,
  });
  check(
    "Khách chưa đăng nhập không gọi được are_friends",
    Boolean(anonFriendsErr) || anonFriends === false,
    anonFriendsErr?.message ?? `nhận ${String(anonFriends)}`,
  );

  const { data: thirdPartyFriends } = await chiClient.rpc("are_friends", {
    a: an.id,
    b: binh.id,
  });
  check(
    "Người ngoài cuộc không kiểm tra được quan hệ bạn bè của 2 người khác",
    thirdPartyFriends === false,
    `nhận ${String(thirdPartyFriends)}`,
  );

  // 5. Người bị chặn không đọc được bản ghi trong blocks
  await service
    .from("blocks")
    .upsert({ blocker_id: chi.id, blocked_id: an.id }, { onConflict: "blocker_id,blocked_id" });
  const { data: leakedBlocks } = await anClient
    .from("blocks")
    .select("blocker_id, blocked_id")
    .eq("blocker_id", chi.id);
  check(
    "Người bị chặn không đọc được ai đã chặn mình trong bảng blocks",
    (leakedBlocks ?? []).length === 0,
    `nhận ${leakedBlocks?.length ?? 0} bản ghi`,
  );
  await service.from("blocks").delete().eq("blocker_id", chi.id).eq("blocked_id", an.id);

  // 6. Chủ thông báo xóa được thông báo của chính mình (notifications_delete policy)
  const testDedupe = `rls-check:${Date.now()}`;
  const { data: seededNotif } = await service
    .from("notifications")
    .insert({
      user_id: an.id,
      actor_id: binh.id,
      type: "post_like",
      dedupe_key: testDedupe,
    })
    .select("id")
    .single();
  if (seededNotif?.id) {
    const { data: deletedRows, error: delNotifErr } = await anClient
      .from("notifications")
      .delete()
      .eq("id", seededNotif.id)
      .select("id");
    check(
      "An xóa được thông báo của chính mình (có policy DELETE)",
      !delNotifErr && (deletedRows ?? []).length === 1,
      delNotifErr?.message ?? `xóa ${deletedRows?.length ?? 0} dòng`,
    );
    // Dọn phòng trường hợp thất bại
    await service.from("notifications").delete().eq("id", seededNotif.id);
  }

  await Promise.all([anClient.auth.signOut(), chiClient.auth.signOut()]);

  console.log(`\nKết quả: ${failures === 0 ? "TẤT CẢ PASS" : `${failures} kiểm tra thất bại`}.`);
  if (failures > 0) process.exit(1);
}

main().catch((error) => {
  console.error("\nKiểm tra RLS thất bại:", error.message);
  process.exit(1);
});
