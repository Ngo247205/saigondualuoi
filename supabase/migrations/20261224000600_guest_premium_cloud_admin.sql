-- Migration 006: Guest-first public browsing, Slide Pro / Premium subscriptions,
-- Studio Cloud documents (DB-12), and Admin management + audit logs (DB-01).

-- ===========================================================================
-- 1. Safe guest (anon) read access for PUBLIC social content only
-- ===========================================================================
-- Profiles: expose only public display columns to anon (never is_admin).
grant select (id, username, display_name, avatar_url, cover_url, bio, created_at)
  on public.profiles to anon;

drop policy if exists profiles_select_anon on public.profiles;
create policy profiles_select_anon on public.profiles
  for select to anon
  using (true);

-- Posts: anon can read ONLY visibility = 'public' posts.
grant select on public.posts to anon;
drop policy if exists posts_select_public_anon on public.posts;
create policy posts_select_public_anon on public.posts
  for select to anon
  using (visibility = 'public');

-- Post media: anon can read media belonging to public posts.
grant select on public.post_media to anon;
drop policy if exists post_media_select_public_anon on public.post_media;
create policy post_media_select_public_anon on public.post_media
  for select to anon
  using (
    exists (
      select 1 from public.posts p
      where p.id = post_id and p.visibility = 'public'
    )
  );

-- Post likes & comments: anon can read counts/comments on public posts only.
grant select on public.post_likes to anon;
drop policy if exists post_likes_select_public_anon on public.post_likes;
create policy post_likes_select_public_anon on public.post_likes
  for select to anon
  using (
    exists (
      select 1 from public.posts p
      where p.id = post_id and p.visibility = 'public'
    )
  );

grant select on public.comments to anon;
drop policy if exists comments_select_public_anon on public.comments;
create policy comments_select_public_anon on public.comments
  for select to anon
  using (
    exists (
      select 1 from public.posts p
      where p.id = post_id and p.visibility = 'public'
    )
  );

-- Storage: allow anon to sign/read media in post-media ONLY for public posts.
drop policy if exists post_media_storage_public_anon on storage.objects;
create policy post_media_storage_public_anon on storage.objects
  for select to anon
  using (
    bucket_id = 'post-media'
    and exists (
      select 1
      from public.post_media pm
      join public.posts p on p.id = pm.post_id
      where pm.storage_path = name
        and p.visibility = 'public'
    )
  );

-- ===========================================================================
-- 2. Subscription Plans (Miễn phí, Slide Pro, Creator Plus)
-- ===========================================================================
create table if not exists public.subscription_plans (
  code text primary key check (code ~ '^[a-z0-9_]{2,32}$'),
  name text not null check (char_length(btrim(name)) between 2 and 60),
  tagline text not null default '' check (char_length(tagline) <= 180),
  price_monthly_vnd integer not null default 0 check (price_monthly_vnd >= 0),
  price_yearly_vnd integer not null default 0 check (price_yearly_vnd >= 0),
  max_slides integer not null default 15 check (max_slides between 1 and 200),
  max_cloud_docs integer not null default 3 check (max_cloud_docs between 0 and 10000),
  unlocks_pro_templates boolean not null default false,
  unlocks_brand_kit boolean not null default false,
  badge_label text check (badge_label is null or char_length(badge_label) <= 24),
  features jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.subscription_plans enable row level security;

revoke all on public.subscription_plans from public, anon, authenticated;
grant select on public.subscription_plans to anon, authenticated;
grant insert, update, delete on public.subscription_plans to authenticated;

drop policy if exists subscription_plans_select on public.subscription_plans;
create policy subscription_plans_select on public.subscription_plans
  for select to anon, authenticated
  using (active = true or public.is_admin((select auth.uid())));

drop policy if exists subscription_plans_admin_write on public.subscription_plans;
create policy subscription_plans_admin_write on public.subscription_plans
  for all to authenticated
  using (public.is_admin((select auth.uid())))
  with check (public.is_admin((select auth.uid())));

drop trigger if exists subscription_plans_updated_at on public.subscription_plans;
create trigger subscription_plans_updated_at before update on public.subscription_plans
  for each row execute function public.set_updated_at();

insert into public.subscription_plans (
  code, name, tagline, price_monthly_vnd, price_yearly_vnd,
  max_slides, max_cloud_docs, unlocks_pro_templates, unlocks_brand_kit,
  badge_label, features, sort_order, active
) values
(
  'free',
  'Miễn phí',
  'Trải nghiệm mạng xã hội, tin nhắn realtime và bộ công cụ tạo Slide & Word cơ bản.',
  0,
  0,
  15,
  3,
  false,
  false,
  null,
  '[
    "Đầy đủ mạng xã hội, bảng tin, thước phim và tin nhắn realtime",
    "40 mẫu Slide & Word cơ bản (chỉnh sửa và xuất .pptx/.docx thật)",
    "Tạo nhanh từ nội dung sẵn có, tối đa 15 trang/tài liệu",
    "Lưu tối đa 3 tài liệu trên đám mây + lưu nháp cục bộ không giới hạn"
  ]'::jsonb,
  1,
  true
),
(
  'slide_pro',
  'Slide Pro',
  'Mở khóa toàn bộ thư viện 64 mẫu cao cấp và không gian lưu trữ đám mây cho học tập & công việc.',
  79000,
  750000,
  50,
  50,
  true,
  true,
  'Slide Pro',
  '[
    "Mở khóa toàn bộ 64/64 mẫu Slide & Word (bao gồm 24 mẫu Slide Pro độc quyền)",
    "Tạo tài liệu chuyên sâu tới 50 trang/tài liệu, bảng dữ liệu native",
    "Lưu trữ đám mây tới 50 dự án Studio đồng bộ giữa các thiết bị",
    "Đầy đủ 12 bảng màu, 8 phong cách thiết kế và bộ phông chữ tiếng Việt",
    "Huy hiệu Slide Pro trên trang cá nhân & ưu tiên hỗ trợ"
  ]'::jsonb,
  2,
  true
),
(
  'creator_plus',
  'Creator Plus',
  'Dành cho nhà sáng tạo nội dung, giảng viên và đội nhóm cần lưu trữ lớn & mẫu mới liên tục.',
  149000,
  1420000,
  100,
  1000,
  true,
  true,
  'Creator+',
  '[
    "Toàn bộ quyền lợi của gói Slide Pro",
    "Tạo tài liệu lớn tới 100 trang/tài liệu",
    "Lưu trữ đám mây lên tới 1.000 tài liệu Studio",
    "Huy hiệu Creator+ nổi bật trên bảng tin & trang cá nhân",
    "Ưu tiên trải nghiệm bộ mẫu mới và tính năng Studio nâng cao"
  ]'::jsonb,
  3,
  true
)
on conflict (code) do update set
  name = excluded.name,
  tagline = excluded.tagline,
  price_monthly_vnd = excluded.price_monthly_vnd,
  price_yearly_vnd = excluded.price_yearly_vnd,
  max_slides = excluded.max_slides,
  max_cloud_docs = excluded.max_cloud_docs,
  unlocks_pro_templates = excluded.unlocks_pro_templates,
  unlocks_brand_kit = excluded.unlocks_brand_kit,
  badge_label = excluded.badge_label,
  features = excluded.features,
  sort_order = excluded.sort_order,
  active = excluded.active;

-- ===========================================================================
-- 3. User Subscriptions (Admin-managed, never self-upgraded by client)
-- ===========================================================================
create table if not exists public.user_subscriptions (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  plan_code text not null default 'free' references public.subscription_plans(code),
  status text not null default 'active' check (status in ('active', 'trialing', 'expired', 'cancelled')),
  billing_cycle text not null default 'monthly' check (billing_cycle in ('monthly', 'yearly', 'lifetime')),
  started_at timestamptz not null default now(),
  expires_at timestamptz,
  updated_by uuid references public.profiles(id) on delete set null,
  notes text not null default '' check (char_length(notes) <= 500),
  updated_at timestamptz not null default now()
);

create index if not exists user_subscriptions_plan_status_idx
  on public.user_subscriptions (plan_code, status);

alter table public.user_subscriptions enable row level security;

revoke all on public.user_subscriptions from public, anon, authenticated;
grant select on public.user_subscriptions to authenticated;
grant insert (user_id, plan_code, status, billing_cycle, started_at, expires_at, updated_by, notes)
  on public.user_subscriptions to authenticated;
grant update (plan_code, status, billing_cycle, started_at, expires_at, updated_by, notes)
  on public.user_subscriptions to authenticated;

drop policy if exists user_subscriptions_select on public.user_subscriptions;
create policy user_subscriptions_select on public.user_subscriptions
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin((select auth.uid())));

drop policy if exists user_subscriptions_admin_insert on public.user_subscriptions;
create policy user_subscriptions_admin_insert on public.user_subscriptions
  for insert to authenticated
  with check (public.is_admin((select auth.uid())));

drop policy if exists user_subscriptions_admin_update on public.user_subscriptions;
create policy user_subscriptions_admin_update on public.user_subscriptions
  for update to authenticated
  using (public.is_admin((select auth.uid())))
  with check (public.is_admin((select auth.uid())));

drop trigger if exists user_subscriptions_updated_at on public.user_subscriptions;
create trigger user_subscriptions_updated_at before update on public.user_subscriptions
  for each row execute function public.set_updated_at();

-- ===========================================================================
-- 4. Upgrade Requests (Honest manual/admin activation flow before payment gateway)
-- ===========================================================================
create table if not exists public.upgrade_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_code text not null references public.subscription_plans(code),
  billing_cycle text not null default 'monthly' check (billing_cycle in ('monthly', 'yearly')),
  contact_note text not null default '' check (char_length(contact_note) <= 500),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'cancelled')),
  admin_note text not null default '' check (char_length(admin_note) <= 500),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists upgrade_requests_user_idx
  on public.upgrade_requests (user_id, created_at desc);
create index if not exists upgrade_requests_status_idx
  on public.upgrade_requests (status, created_at desc);

alter table public.upgrade_requests enable row level security;

revoke all on public.upgrade_requests from public, anon, authenticated;
grant select on public.upgrade_requests to authenticated;
grant insert (user_id, plan_code, billing_cycle, contact_note)
  on public.upgrade_requests to authenticated;
grant update (status, admin_note, reviewed_by, reviewed_at)
  on public.upgrade_requests to authenticated;

drop policy if exists upgrade_requests_select on public.upgrade_requests;
create policy upgrade_requests_select on public.upgrade_requests
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin((select auth.uid())));

drop policy if exists upgrade_requests_insert on public.upgrade_requests;
create policy upgrade_requests_insert on public.upgrade_requests
  for insert to authenticated
  with check (user_id = (select auth.uid()) and plan_code <> 'free');

drop policy if exists upgrade_requests_update_admin on public.upgrade_requests;
create policy upgrade_requests_update_admin on public.upgrade_requests
  for update to authenticated
  using (public.is_admin((select auth.uid())))
  with check (public.is_admin((select auth.uid())));

drop policy if exists upgrade_requests_cancel_own on public.upgrade_requests;
create policy upgrade_requests_cancel_own on public.upgrade_requests
  for update to authenticated
  using (user_id = (select auth.uid()) and status = 'pending')
  with check (
    user_id = (select auth.uid())
    and status = 'cancelled'
    and reviewed_by is null
    and reviewed_at is null
    and admin_note = ''
  );

-- ===========================================================================
-- 5. Studio Cloud Documents (DB-12)
-- ===========================================================================
create table if not exists public.studio_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 140),
  kind text not null check (kind in ('slides', 'word')),
  template_id text not null default '' check (char_length(template_id) <= 80),
  slide_count integer not null default 1 check (slide_count between 1 and 100),
  payload jsonb not null check (octet_length(payload::text) <= 4194304),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists studio_documents_user_updated_idx
  on public.studio_documents (user_id, updated_at desc);

alter table public.studio_documents enable row level security;

revoke all on public.studio_documents from public, anon, authenticated;
grant select on public.studio_documents to authenticated;
grant insert (user_id, title, kind, template_id, slide_count, payload)
  on public.studio_documents to authenticated;
grant update (title, kind, template_id, slide_count, payload)
  on public.studio_documents to authenticated;
grant delete on public.studio_documents to authenticated;

drop policy if exists studio_documents_select on public.studio_documents;
create policy studio_documents_select on public.studio_documents
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin((select auth.uid())));

drop policy if exists studio_documents_insert on public.studio_documents;
create policy studio_documents_insert on public.studio_documents
  for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists studio_documents_update on public.studio_documents;
create policy studio_documents_update on public.studio_documents
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists studio_documents_delete on public.studio_documents;
create policy studio_documents_delete on public.studio_documents
  for delete to authenticated
  using (user_id = (select auth.uid()));

drop trigger if exists studio_documents_updated_at on public.studio_documents;
create trigger studio_documents_updated_at before update on public.studio_documents
  for each row execute function public.set_updated_at();

-- Enforce per-plan cloud document quota at database level too
create or replace function public.enforce_studio_doc_quota()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_limit integer;
  v_count integer;
begin
  select coalesce(sp.max_cloud_docs, 3)
    into v_limit
  from public.profiles p
  left join public.user_subscriptions us
    on us.user_id = p.id
   and us.status in ('active', 'trialing')
   and (us.expires_at is null or us.expires_at > now())
  left join public.subscription_plans sp
    on sp.code = coalesce(us.plan_code, 'free')
  where p.id = new.user_id;

  v_limit := coalesce(v_limit, 3);

  select count(*) into v_count
  from public.studio_documents
  where user_id = new.user_id;

  if v_count >= v_limit then
    raise exception 'studio_cloud_quota_exceeded' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

revoke all on function public.enforce_studio_doc_quota() from public, anon, authenticated;

drop trigger if exists studio_documents_quota_guard on public.studio_documents;
create trigger studio_documents_quota_guard before insert on public.studio_documents
  for each row execute function public.enforce_studio_doc_quota();

-- ===========================================================================
-- 6. Admin Audit Logs & Report Resolution (DB-01)
-- ===========================================================================
alter table public.reports
  add column if not exists resolved_by uuid references public.profiles(id) on delete set null,
  add column if not exists resolved_at timestamptz;

grant update (status, resolved_by, resolved_at) on public.reports to authenticated;

drop policy if exists reports_update_admin on public.reports;
create policy reports_update_admin on public.reports
  for update to authenticated
  using (public.is_admin((select auth.uid())))
  with check (public.is_admin((select auth.uid())));

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.profiles(id) on delete cascade,
  action text not null check (char_length(btrim(action)) between 2 and 80),
  target_type text not null check (
    target_type in ('user', 'subscription', 'upgrade_request', 'report', 'plan', 'post', 'studio_document')
  ),
  target_id text not null check (char_length(target_id) between 1 and 120),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists admin_audit_logs_created_idx
  on public.admin_audit_logs (created_at desc);

alter table public.admin_audit_logs enable row level security;

revoke all on public.admin_audit_logs from public, anon, authenticated;
grant select on public.admin_audit_logs to authenticated;
grant insert (admin_id, action, target_type, target_id, details)
  on public.admin_audit_logs to authenticated;

drop policy if exists admin_audit_logs_select on public.admin_audit_logs;
create policy admin_audit_logs_select on public.admin_audit_logs
  for select to authenticated
  using (public.is_admin((select auth.uid())));

drop policy if exists admin_audit_logs_insert on public.admin_audit_logs;
create policy admin_audit_logs_insert on public.admin_audit_logs
  for insert to authenticated
  with check (
    public.is_admin((select auth.uid()))
    and admin_id = (select auth.uid())
  );

-- Safe admin-only RPC for toggling is_admin on another profile (never grant update(is_admin) to authenticated!)
create or replace function public.admin_set_user_admin(p_target_user uuid, p_is_admin boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := auth.uid();
begin
  if v_actor is null or not public.is_admin(v_actor) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_target_user is null or p_target_user = v_actor then
    raise exception 'cannot_modify_own_admin_flag' using errcode = '22023';
  end if;

  update public.profiles
  set is_admin = p_is_admin
  where id = p_target_user;

  insert into public.admin_audit_logs (admin_id, action, target_type, target_id, details)
  values (
    v_actor,
    case when p_is_admin then 'grant_admin' else 'revoke_admin' end,
    'user',
    p_target_user::text,
    jsonb_build_object('is_admin', p_is_admin)
  );
end;
$$;

revoke all on function public.admin_set_user_admin(uuid, boolean) from public, anon;
grant execute on function public.admin_set_user_admin(uuid, boolean) to authenticated;
