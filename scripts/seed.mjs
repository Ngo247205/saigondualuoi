/**
 * Seed dữ liệu demo cho Vibe.
 * Chạy: npm run seed  (đọc .env.local; cần SUPABASE_SERVICE_ROLE_KEY)
 * KHÔNG dùng service role key trên client hoặc trong production.
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY trong .env.local.\n" +
      "Sao chép .env.example thành .env.local và điền khóa service role (chỉ dùng local).",
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const PASSWORD = "VibeDemo123!";

const users = [
  {
    email: "minhan@vibe.demo",
    username: "minhan",
    displayName: "Nguyễn Minh An",
    bio: "Thích cà phê, chụp ảnh và những cuộc trò chuyện dài. Đang thử Vibe!",
  },
  {
    email: "giabinh@vibe.demo",
    username: "giabinh",
    displayName: "Trần Gia Bình",
    bio: "Chạy bộ mỗi sáng. Kết nối để cùng lên kế hoạch cuối tuần.",
  },
  {
    email: "khanhchi@vibe.demo",
    username: "khanhchi",
    displayName: "Lê Khánh Chi",
    bio: "Thiết kế nhỏ, ước mơ lớn. Chia sẻ góc làm việc và món ăn tự nấu.",
  },
  {
    email: "tiendung@vibe.demo",
    username: "tiendung",
    displayName: "Phạm Tiến Dũng",
    bio: "Mê công nghệ, thích học điều mới mỗi ngày.",
  },
  {
    email: "quantri@vibe.demo",
    username: "quantri",
    displayName: "Quản trị Vibe",
    bio: "Tài khoản quản trị demo dùng để xem báo cáo nội dung.",
    isAdmin: true,
  },
];

function ago(minutes) {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString();
}

async function listAllUsers() {
  const all = [];
  let page = 1;
  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    all.push(...data.users);
    if (data.users.length < 1000) break;
    page += 1;
  }
  return all;
}

async function ensureUser(def, existingUsers) {
  let user = existingUsers.find((item) => item.email === def.email);
  if (!user) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: def.email,
      password: PASSWORD,
      email_confirm: true,
      user_metadata: { username: def.username, display_name: def.displayName },
    });
    if (error) throw new Error(`Không tạo được ${def.email}: ${error.message}`);
    user = data.user;
  } else {
    const { error: passwordError } = await supabase.auth.admin.updateUserById(user.id, {
      password: PASSWORD,
      email_confirm: true,
    });
    if (passwordError) {
      console.warn(`  ! Không đặt lại được mật khẩu demo cho ${def.email}: ${passwordError.message}`);
    }
  }

  const { error: profileError } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      username: def.username,
      display_name: def.displayName,
      bio: def.bio,
      is_admin: Boolean(def.isAdmin),
    },
    { onConflict: "id" },
  );
  if (profileError) {
    throw new Error(
      `Không cập nhật được hồ sơ ${def.username}: ${profileError.message}. ` +
        "Có thể username đã thuộc tài khoản khác.",
    );
  }
  return user.id;
}

async function ensureFriendship(requesterId, addresseeId, status = "pending") {
  const { data: existing } = await supabase
    .from("friendships")
    .select("id, status")
    .or(
      `and(requester_id.eq.${requesterId},addressee_id.eq.${addresseeId}),and(requester_id.eq.${addresseeId},addressee_id.eq.${requesterId})`,
    )
    .maybeSingle();

  if (existing) {
    if (existing.status !== status) {
      await supabase.from("friendships").update({ status }).eq("id", existing.id);
    }
    return existing.id;
  }

  const { data, error } = await supabase
    .from("friendships")
    .insert({ requester_id: requesterId, addressee_id: addresseeId, status })
    .select("id")
    .single();
  if (error) throw new Error(`Không tạo được friendship: ${error.message}`);
  return data.id;
}

async function ensurePost(authorId, content, visibility, minutesAgo) {
  const { data: existing } = await supabase
    .from("posts")
    .select("id")
    .eq("author_id", authorId)
    .eq("content", content)
    .maybeSingle();
  if (existing) return existing.id;

  const { data, error } = await supabase
    .from("posts")
    .insert({
      author_id: authorId,
      content,
      visibility,
      created_at: ago(minutesAgo),
      updated_at: ago(minutesAgo),
    })
    .select("id")
    .single();
  if (error) throw new Error(`Không tạo được bài viết: ${error.message}`);
  return data.id;
}

async function ensureComment(postId, authorId, content) {
  const { data: existing } = await supabase
    .from("comments")
    .select("id")
    .eq("post_id", postId)
    .eq("author_id", authorId)
    .eq("content", content)
    .maybeSingle();
  if (existing) return;
  const { error } = await supabase
    .from("comments")
    .insert({ post_id: postId, author_id: authorId, content });
  if (error) throw new Error(`Không tạo được bình luận: ${error.message}`);
}

async function ensureDirectConversation(userA, userB) {
  const key = [userA, userB].sort().join(":");
  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .eq("direct_key", key)
    .maybeSingle();

  let id = existing?.id;
  if (!id) {
    const { data, error } = await supabase
      .from("conversations")
      .insert({ type: "direct", created_by: userA, direct_key: key })
      .select("id")
      .single();
    if (error) throw new Error(`Không tạo được cuộc trò chuyện: ${error.message}`);
    id = data.id;
    const { error: memberError } = await supabase.from("conversation_members").insert([
      { conversation_id: id, user_id: userA, role: "member" },
      { conversation_id: id, user_id: userB, role: "member" },
    ]);
    if (memberError) throw new Error(`Không thêm được thành viên: ${memberError.message}`);
  }
  return id;
}

async function ensureGroupConversation(ownerId, title, memberIds) {
  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .eq("type", "group")
    .eq("title", title)
    .eq("created_by", ownerId)
    .maybeSingle();

  let id = existing?.id;
  if (!id) {
    const { data, error } = await supabase
      .from("conversations")
      .insert({ type: "group", title, created_by: ownerId })
      .select("id")
      .single();
    if (error) throw new Error(`Không tạo được nhóm: ${error.message}`);
    id = data.id;
    const rows = [
      { conversation_id: id, user_id: ownerId, role: "owner" },
      ...memberIds.map((memberId) => ({
        conversation_id: id,
        user_id: memberId,
        role: "member",
      })),
    ];
    const { error: memberError } = await supabase.from("conversation_members").insert(rows);
    if (memberError) throw new Error(`Không thêm được thành viên nhóm: ${memberError.message}`);
  }
  return id;
}

async function ensureMessage(conversationId, senderId, content, minutesAgo) {
  const { data: existing } = await supabase
    .from("messages")
    .select("id")
    .eq("conversation_id", conversationId)
    .eq("sender_id", senderId)
    .eq("content", content)
    .maybeSingle();
  if (existing) return;

  const { error } = await supabase.from("messages").insert({
    conversation_id: conversationId,
    sender_id: senderId,
    content,
    created_at: ago(minutesAgo),
  });
  if (error) throw new Error(`Không tạo được tin nhắn: ${error.message}`);
}

async function main() {
  console.log("Đang seed dữ liệu demo Vibe...");
  const existingUsers = await listAllUsers();
  const ids = {};

  for (const def of users) {
    ids[def.username] = await ensureUser(def, existingUsers);
    console.log(`  - ${def.email}`);
  }

  const an = ids.minhan;
  const binh = ids.giabinh;
  const chi = ids.khanhchi;
  const dung = ids.tiendung;

  await ensureFriendship(an, binh, "accepted");
  await ensureFriendship(an, chi, "accepted");
  await ensureFriendship(binh, chi, "accepted");
  await ensureFriendship(dung, an, "pending");
  console.log("  - Bạn bè và lời mời kết bạn");

  const post1 = await ensurePost(
    an,
    "Chào mừng đến với Vibe!\n\nMình vừa thử đăng bài đầu tiên. Ai đang online thì để lại một lời chào nhé — hẹn gặp ở bảng tin!",
    "public",
    180,
  );
  const post2 = await ensurePost(
    binh,
    "Sáng nay chạy bộ 5km quanh hồ. Không khí mát, đường vắng, rất đáng để dậy sớm.\n\nCuối tuần này có ai muốn tham gia không?",
    "public",
    140,
  );
  const post3 = await ensurePost(
    chi,
    "Góc làm việc hôm nay: một tách trà, một cuốn sổ và danh sách việc cần làm. Chỉ bạn bè mới thấy bài này thôi nhé!",
    "friends",
    95,
  );
  const post4 = await ensurePost(
    chi,
    "Nhật ký riêng tư: học cách nói không với những việc không còn phù hợp.",
    "private",
    60,
  );
  const post5 = await ensurePost(
    dung,
    "Mình đang tìm hiểu Supabase RLS cho một dự án nhỏ. Có ai từng triển khai realtime chat chưa?",
    "public",
    35,
  );
  await ensurePost(
    an,
    "Ghi chú riêng: chỉ mình mình thấy bài này. Dùng để kiểm tra quyền riêng tư ở database.",
    "private",
    20,
  );
  console.log("  - Bài viết công khai, bạn bè và riêng tư");

  await supabase
    .from("post_likes")
    .upsert(
      [
        { post_id: post1, user_id: binh },
        { post_id: post1, user_id: chi },
        { post_id: post2, user_id: an },
        { post_id: post5, user_id: an },
      ],
      { onConflict: "post_id,user_id", ignoreDuplicates: true },
    );

  await ensureComment(post1, binh, "Chào An! Giao diện Vibe nhìn gọn ghê.");
  await ensureComment(post1, chi, "Mình cũng vừa tham gia, hân hạnh làm quen!");
  await ensureComment(post2, an, "Cho mình đăng ký một suất cuối tuần nhé.");
  await ensureComment(post5, binh, "Mình từng làm rồi, cứ hỏi khi cần nhé Dũng!");

  await supabase
    .from("bookmarks")
    .upsert(
      [{ post_id: post2, user_id: an }],
      { onConflict: "post_id,user_id", ignoreDuplicates: true },
    );
  console.log("  - Lượt thích, bình luận và bài đã lưu");

  const directAB = await ensureDirectConversation(an, binh);
  await ensureMessage(directAB, an, "Chào Bình, cậu đã thử đăng video trên Vibe chưa?", 50);
  await ensureMessage(directAB, binh, "Chưa, mình đang thử bảng tin trước. Giao diện mượt thật!", 42);
  await ensureMessage(directAB, an, "Khi nào rảnh mình thử quay một clip ngắn nhé.", 30);

  const directAC = await ensureDirectConversation(an, chi);
  await ensureMessage(directAC, chi, "An ơi, bài bạn bè của mình hiển thị ổn không?", 25);
  await ensureMessage(directAC, an, "Ổn lắm, chỉ bạn bè thấy thôi. Yên tâm nhé!", 20);

  const directBD = await ensureDirectConversation(binh, dung);
  await ensureMessage(
    directBD,
    dung,
    "Tin nhắn riêng của Bình và Dũng — An không được phép đọc nội dung này.",
    12,
  );

  const group = await ensureGroupConversation(an, "Hội bạn thân Vibe", [binh, chi]);
  await ensureMessage(group, an, "Mọi người thấy Vibe thế nào?", 18);
  await ensureMessage(group, chi, "Mình thích phần video ngắn, vuốt rất mượt.", 16);
  await ensureMessage(group, binh, "Nhóm chat cập nhật realtime nhanh thật.", 14);
  console.log("  - Trò chuyện cá nhân và nhóm");

  const { data: existingReport } = await supabase
    .from("reports")
    .select("id")
    .eq("reporter_id", an)
    .eq("target_type", "post")
    .eq("target_id", post5)
    .maybeSingle();
  if (!existingReport) {
    await supabase.from("reports").insert({
      reporter_id: an,
      target_type: "post",
      target_id: post5,
      reason: "Spam hoặc quảng cáo",
      details: "Báo cáo demo để kiểm tra trang quản trị. Nội dung thực tế không vi phạm.",
    });
  }

  // Để Minh An có tin nhắn chưa đọc khi đăng nhập lần đầu.
  await supabase
    .from("conversation_members")
    .update({ last_read_at: ago(120) })
    .eq("conversation_id", directAB)
    .eq("user_id", an);

  console.log("\nHoàn tất seed. Đăng nhập bằng các tài khoản sau (mật khẩu chung):");
  console.log(`  Mật khẩu: ${PASSWORD}`);
  for (const def of users) {
    console.log(
      `  - ${def.email}  →  @${def.username}${def.isAdmin ? " (quản trị)" : ""}`,
    );
  }
  console.log("\nNếu đăng nhập báo lỗi, hãy tắt xác nhận email trong Supabase Auth.");
  console.log("Chạy: npm run dev  →  http://localhost:3000");
}

main().catch((error) => {
  console.error("\nSeed thất bại:", error.message);
  process.exit(1);
});
