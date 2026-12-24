-- 010. Chat group management, message edit/recall & idempotency, inbox privacy on new direct chats,
-- Studio cloud optimistic concurrency & owner-only privacy, atomic admin upgrade review RPC, and rate_limits cleanup.

-- ===========================================================================
-- 1. Messages: edit, recall, client_message_id idempotency & joined_at history guard
-- ===========================================================================
alter table public.messages
  add column if not exists edited_at timestamptz,
  add column if not exists recalled_at timestamptz,
  add column if not exists client_message_id text;

alter table public.messages
  drop constraint if exists messages_client_message_id_length;
alter table public.messages
  add constraint messages_client_message_id_length
  check (client_message_id is null or char_length(client_message_id) between 8 and 64);

alter table public.messages
  drop constraint if exists messages_has_payload;
alter table public.messages
  add constraint messages_has_payload
  check (recalled_at is not null or content <> '' or image_path is not null);

create unique index if not exists messages_client_dedupe_idx
  on public.messages (conversation_id, sender_id, client_message_id)
  where client_message_id is not null;

-- Allow authenticated inserts with optional client_message_id; keep direct UPDATE revoked (use RPCs).
grant insert (conversation_id, sender_id, content, image_path, client_message_id)
  on public.messages to authenticated;

-- Group members only read messages from their joined_at timestamp forward; direct chats read full history.
drop policy if exists messages_select on public.messages;
create policy messages_select on public.messages
  for select to authenticated
  using (
    exists (
      select 1
      from public.conversation_members cm
      join public.conversations c on c.id = cm.conversation_id
      where cm.conversation_id = messages.conversation_id
        and cm.user_id = (select auth.uid())
        and (c.type = 'direct' or messages.created_at >= cm.joined_at - interval '1 second')
    )
  );

-- Edit own non-recalled message within 15 minutes
create or replace function public.edit_message(p_message_id uuid, p_content text)
returns timestamptz
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_clean text := btrim(coalesce(p_content, ''));
  v_msg record;
  v_edited timestamptz := now();
begin
  if not public.account_mfa_ready() then
    raise exception 'additional_verification_required' using errcode = '42501';
  end if;
  if v_me is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;
  if char_length(v_clean) < 1 or char_length(v_clean) > 2000 then
    raise exception 'invalid_content' using errcode = '22023';
  end if;

  select id, conversation_id, sender_id, created_at, recalled_at
    into v_msg
  from public.messages
  where id = p_message_id
  for update;

  if not found then
    raise exception 'message_not_found' using errcode = 'P0002';
  end if;
  if v_msg.sender_id <> v_me then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if v_msg.recalled_at is not null then
    raise exception 'message_already_recalled' using errcode = '22023';
  end if;
  if not public.can_send_message(v_msg.conversation_id, v_me) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if v_edited - v_msg.created_at > interval '15 minutes' then
    raise exception 'edit_window_expired' using errcode = '22023';
  end if;

  update public.messages
  set content = v_clean,
      edited_at = v_edited
  where id = p_message_id;

  update public.conversations
  set updated_at = v_edited
  where id = v_msg.conversation_id;

  return v_edited;
end;
$$;

revoke all on function public.edit_message(uuid, text) from public, anon;
grant execute on function public.edit_message(uuid, text) to authenticated;

-- Recall own message (purges text and clears image_path, returning old image_path for Storage cleanup)
create or replace function public.recall_message(p_message_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_msg record;
  v_now timestamptz := now();
begin
  if not public.account_mfa_ready() then
    raise exception 'additional_verification_required' using errcode = '42501';
  end if;
  if v_me is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;

  select id, conversation_id, sender_id, image_path, recalled_at
    into v_msg
  from public.messages
  where id = p_message_id
  for update;

  if not found then
    raise exception 'message_not_found' using errcode = 'P0002';
  end if;
  if v_msg.sender_id <> v_me then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if not public.is_conversation_member(v_msg.conversation_id, v_me) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if v_msg.recalled_at is not null then
    return null;
  end if;

  update public.messages
  set content = '',
      image_path = null,
      recalled_at = v_now
  where id = p_message_id;

  update public.conversations
  set updated_at = v_now
  where id = v_msg.conversation_id;

  return v_msg.image_path;
end;
$$;

revoke all on function public.recall_message(uuid) from public, anon;
grant execute on function public.recall_message(uuid) to authenticated;

-- Update conversation overview to render recalled messages cleanly and respect group joined_at
create or replace function public.get_conversation_overview()
returns table (
  id uuid,
  type text,
  title text,
  other_user_id uuid,
  other_username text,
  other_display_name text,
  other_avatar_url text,
  last_message text,
  last_message_at timestamptz,
  last_sender_id uuid,
  unread_count bigint
)
language sql
stable
security definer
set search_path = public
as $$
  with me as (select auth.uid() as uid where public.account_mfa_ready()),
  my_memberships as (
    select cm.conversation_id, cm.last_read_at, cm.joined_at
    from public.conversation_members cm, me
    where cm.user_id = me.uid
  )
  select
    c.id,
    c.type,
    c.title,
    other.id,
    other.username,
    other.display_name,
    other.avatar_url,
    lm.content,
    lm.created_at,
    lm.sender_id,
    (
      select count(*)
      from public.messages m2, me
      where m2.conversation_id = c.id
        and (c.type = 'direct' or m2.created_at >= mm.joined_at - interval '1 second')
        and m2.created_at > coalesce(mm.last_read_at, '-infinity'::timestamptz)
        and m2.sender_id <> me.uid
    )
  from public.conversations c
  join my_memberships mm on mm.conversation_id = c.id
  cross join me
  left join lateral (
    select
      m.id,
      m.sender_id,
      m.created_at,
      case
        when m.recalled_at is not null then '[Tin nhắn đã thu hồi]'
        when m.content <> '' then m.content
        else '[Hình ảnh]'
      end as content
    from public.messages m
    where m.conversation_id = c.id
      and (c.type = 'direct' or m.created_at >= mm.joined_at - interval '1 second')
    order by m.created_at desc, m.id desc
    limit 1
  ) lm on true
  left join lateral (
    select p.id, p.username, p.display_name, p.avatar_url
    from public.conversation_members cm2
    join public.profiles p on p.id = cm2.user_id
    where cm2.conversation_id = c.id and cm2.user_id <> me.uid
    limit 1
  ) other on c.type = 'direct'
  order by coalesce(lm.created_at, c.created_at) desc;
$$;

-- ===========================================================================
-- 2. Direct conversation inbox privacy guard on conversation creation
-- ===========================================================================
create or replace function public.get_or_create_direct_conversation(p_other uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_key text;
  v_id uuid;
  v_created boolean := false;
  v_pref text;
begin
  if not public.account_mfa_ready() then
    raise exception 'additional_verification_required' using errcode = '42501';
  end if;
  if v_me is null then
    raise exception 'not_authenticated';
  end if;
  if p_other = v_me then
    raise exception 'cannot_message_self';
  end if;
  if not exists (select 1 from public.profiles where id = p_other) then
    raise exception 'user_not_found';
  end if;
  if public.blocked_between(v_me, p_other) then
    raise exception 'blocked';
  end if;

  select s.messages_from into v_pref
  from public.privacy_settings s
  where s.user_id = p_other;

  if v_pref = 'none' or (v_pref = 'friends' and not public.are_friends(v_me, p_other)) then
    raise exception 'inbox_restricted' using errcode = '42501';
  end if;

  perform public.enforce_rate_limit('conversation_create', 30);

  v_key := least(v_me::text, p_other::text) || ':' || greatest(v_me::text, p_other::text);

  insert into public.conversations (type, created_by, direct_key)
  values ('direct', v_me, v_key)
  on conflict (direct_key) do nothing
  returning id into v_id;

  if v_id is not null then
    v_created := true;
  else
    select id into v_id from public.conversations where direct_key = v_key;
  end if;

  if v_created then
    insert into public.conversation_members (conversation_id, user_id, role)
    values (v_id, v_me, 'member'), (v_id, p_other, 'member');
  end if;

  return v_id;
end;
$$;

-- ===========================================================================
-- 3. Group Chat Administration RPCs (DB-04)
-- ===========================================================================
create or replace function public.rename_group_conversation(p_conversation uuid, p_title text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_clean text := btrim(coalesce(p_title, ''));
begin
  if not public.account_mfa_ready() then
    raise exception 'additional_verification_required' using errcode = '42501';
  end if;
  if v_me is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;
  if char_length(v_clean) < 2 or char_length(v_clean) > 80 then
    raise exception 'invalid_title' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.conversations c
    join public.conversation_members cm on cm.conversation_id = c.id
    where c.id = p_conversation and c.type = 'group'
      and cm.user_id = v_me and cm.role = 'owner'
  ) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  update public.conversations
  set title = v_clean,
      updated_at = now()
  where id = p_conversation;
end;
$$;

revoke all on function public.rename_group_conversation(uuid, text) from public, anon;
grant execute on function public.rename_group_conversation(uuid, text) to authenticated;

create or replace function public.add_group_member(p_conversation uuid, p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_count integer;
begin
  if not public.account_mfa_ready() then
    raise exception 'additional_verification_required' using errcode = '42501';
  end if;
  if v_me is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;
  if p_user_id is null or p_user_id = v_me then
    raise exception 'invalid_member' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.conversations c
    join public.conversation_members cm on cm.conversation_id = c.id
    where c.id = p_conversation and c.type = 'group'
      and cm.user_id = v_me and cm.role = 'owner'
  ) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if not public.are_friends(v_me, p_user_id) or public.blocked_between(v_me, p_user_id) then
    raise exception 'members_must_be_friends' using errcode = '42501';
  end if;

  select count(*) into v_count
  from public.conversation_members
  where conversation_id = p_conversation;
  if v_count >= 50 then
    raise exception 'group_member_limit_reached' using errcode = '22023';
  end if;

  insert into public.conversation_members (conversation_id, user_id, role, joined_at, last_read_at)
  values (p_conversation, p_user_id, 'member', now(), now())
  on conflict (conversation_id, user_id) do nothing;

  update public.conversations set updated_at = now() where id = p_conversation;
end;
$$;

revoke all on function public.add_group_member(uuid, uuid) from public, anon;
grant execute on function public.add_group_member(uuid, uuid) to authenticated;

create or replace function public.remove_group_member(p_conversation uuid, p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_target_role text;
begin
  if not public.account_mfa_ready() then
    raise exception 'additional_verification_required' using errcode = '42501';
  end if;
  if v_me is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;
  if p_user_id is null or p_user_id = v_me then
    raise exception 'invalid_member' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.conversations c
    join public.conversation_members cm on cm.conversation_id = c.id
    where c.id = p_conversation and c.type = 'group'
      and cm.user_id = v_me and cm.role = 'owner'
  ) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  select role into v_target_role
  from public.conversation_members
  where conversation_id = p_conversation and user_id = p_user_id;

  if not found then
    raise exception 'member_not_found' using errcode = 'P0002';
  end if;
  if v_target_role = 'owner' then
    raise exception 'cannot_remove_owner' using errcode = '42501';
  end if;

  delete from public.conversation_members
  where conversation_id = p_conversation and user_id = p_user_id;

  update public.conversations set updated_at = now() where id = p_conversation;
end;
$$;

revoke all on function public.remove_group_member(uuid, uuid) from public, anon;
grant execute on function public.remove_group_member(uuid, uuid) to authenticated;

create or replace function public.transfer_group_ownership(p_conversation uuid, p_new_owner uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
begin
  if not public.account_mfa_ready() then
    raise exception 'additional_verification_required' using errcode = '42501';
  end if;
  if v_me is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;
  if p_new_owner is null or p_new_owner = v_me then
    raise exception 'invalid_member' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.conversations c
    join public.conversation_members cm on cm.conversation_id = c.id
    where c.id = p_conversation and c.type = 'group'
      and cm.user_id = v_me and cm.role = 'owner'
  ) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.conversation_members
    where conversation_id = p_conversation and user_id = p_new_owner
  ) then
    raise exception 'member_not_found' using errcode = 'P0002';
  end if;

  update public.conversation_members
  set role = 'member'
  where conversation_id = p_conversation and user_id = v_me;

  update public.conversation_members
  set role = 'owner'
  where conversation_id = p_conversation and user_id = p_new_owner;

  update public.conversations set updated_at = now() where id = p_conversation;
end;
$$;

revoke all on function public.transfer_group_ownership(uuid, uuid) from public, anon;
grant execute on function public.transfer_group_ownership(uuid, uuid) to authenticated;

create or replace function public.leave_group_conversation(p_conversation uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_my_role text;
  v_other_count integer;
begin
  if not public.account_mfa_ready() then
    raise exception 'additional_verification_required' using errcode = '42501';
  end if;
  if v_me is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.conversations where id = p_conversation and type = 'group'
  ) then
    raise exception 'invalid_conversation' using errcode = '22023';
  end if;

  select role into v_my_role
  from public.conversation_members
  where conversation_id = p_conversation and user_id = v_me
  for update;

  if not found then
    raise exception 'not_a_member' using errcode = '42501';
  end if;

  select count(*) into v_other_count
  from public.conversation_members
  where conversation_id = p_conversation and user_id <> v_me;

  if v_my_role = 'owner' and v_other_count > 0 then
    raise exception 'transfer_owner_before_leaving' using errcode = '22023';
  end if;

  delete from public.conversation_members
  where conversation_id = p_conversation and user_id = v_me;

  update public.conversations set updated_at = now() where id = p_conversation;
end;
$$;

revoke all on function public.leave_group_conversation(uuid) from public, anon;
grant execute on function public.leave_group_conversation(uuid) to authenticated;

-- ===========================================================================
-- 4. Studio Cloud Optimistic Concurrency (revision) & Owner-Only Privacy
-- ===========================================================================
alter table public.studio_documents
  add column if not exists revision integer not null default 1 check (revision >= 1);

create or replace function public.bump_studio_doc_revision()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.revision := old.revision + 1;
  return new;
end;
$$;

revoke all on function public.bump_studio_doc_revision() from public, anon, authenticated;

drop trigger if exists studio_documents_bump_revision on public.studio_documents;
create trigger studio_documents_bump_revision
  before update on public.studio_documents
  for each row execute function public.bump_studio_doc_revision();

-- Least privilege: personal Studio documents are readable only by their owner (not admins by default)
drop policy if exists studio_documents_select on public.studio_documents;
create policy studio_documents_select on public.studio_documents
  for select to authenticated
  using (user_id = (select auth.uid()));

-- Sync subscription_plans copy with the live 100-template / 44-Pro catalog
update public.subscription_plans
set features = '[
  "Đầy đủ mạng xã hội, bảng tin, thước phim và tin nhắn realtime",
  "56 mẫu Slide và Word có thể chỉnh sửa và xuất tệp",
  "Tạo nhanh từ nội dung sẵn có, tối đa 15 trang/tài liệu",
  "Lưu tối đa 3 tài liệu trên đám mây + lưu nháp cục bộ không giới hạn"
]'::jsonb
where code = 'free';

update public.subscription_plans
set tagline = 'Mở khóa toàn bộ thư viện 100 mẫu cao cấp (44 mẫu Slide Pro) và không gian lưu trữ đám mây.',
    features = '[
      "Mở khóa toàn bộ 100 mẫu Slide & Word (bao gồm 44 mẫu Slide Pro độc quyền)",
      "Tạo tài liệu chuyên sâu tới 50 trang/tài liệu, bảng dữ liệu native",
      "Lưu trữ đám mây tới 50 dự án Studio đồng bộ giữa các thiết bị",
      "Đầy đủ 12 bảng màu, 12 phong cách thiết kế và bộ phông chữ tiếng Việt",
      "Huy hiệu Slide Pro trên trang cá nhân & ưu tiên hỗ trợ"
    ]'::jsonb
where code = 'slide_pro';

-- ===========================================================================
-- 5. Atomic Admin Upgrade Review RPC & Rate Limits Maintenance (DB-03)
-- ===========================================================================
create or replace function public.admin_review_upgrade_request(
  p_request_id uuid,
  p_decision text,
  p_admin_note text default ''
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := auth.uid();
  v_req record;
  v_now timestamptz := now();
  v_note text := btrim(coalesce(p_admin_note, ''));
  v_expires timestamptz;
begin
  if v_actor is null or not public.is_admin(v_actor) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_decision not in ('approved', 'rejected') then
    raise exception 'invalid_decision' using errcode = '22023';
  end if;
  if char_length(v_note) > 500 then
    raise exception 'invalid_note' using errcode = '22023';
  end if;

  select id, user_id, plan_code, billing_cycle, status
    into v_req
  from public.upgrade_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'request_not_found' using errcode = 'P0002';
  end if;
  if v_req.status <> 'pending' then
    raise exception 'request_already_processed' using errcode = '22023';
  end if;

  update public.upgrade_requests
  set status = p_decision,
      admin_note = v_note,
      reviewed_by = v_actor,
      reviewed_at = v_now
  where id = p_request_id;

  if p_decision = 'approved' then
    v_expires := v_now + case when v_req.billing_cycle = 'yearly' then interval '365 days' else interval '30 days' end;
    insert into public.user_subscriptions (
      user_id, plan_code, status, billing_cycle, started_at, expires_at, updated_by, notes
    )
    values (
      v_req.user_id,
      v_req.plan_code,
      'active',
      v_req.billing_cycle,
      v_now,
      v_expires,
      v_actor,
      case when v_note <> '' then v_note else 'Kích hoạt từ yêu cầu #' || substr(p_request_id::text, 1, 8) end
    )
    on conflict (user_id) do update set
      plan_code = excluded.plan_code,
      status = excluded.status,
      billing_cycle = excluded.billing_cycle,
      started_at = excluded.started_at,
      expires_at = excluded.expires_at,
      updated_by = excluded.updated_by,
      notes = excluded.notes;
  end if;

  insert into public.admin_audit_logs (admin_id, action, target_type, target_id, details)
  values (
    v_actor,
    case when p_decision = 'approved' then 'approve_upgrade_request' else 'reject_upgrade_request' end,
    'upgrade_request',
    p_request_id::text,
    jsonb_build_object(
      'userId', v_req.user_id,
      'planCode', v_req.plan_code,
      'billingCycle', v_req.billing_cycle,
      'adminNote', v_note
    )
  );
end;
$$;

revoke all on function public.admin_review_upgrade_request(uuid, text, text) from public, anon;
grant execute on function public.admin_review_upgrade_request(uuid, text, text) to authenticated;

create or replace function public.cleanup_old_rate_limits(p_older_than_hours integer default 24)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := auth.uid();
  v_hours integer := greatest(1, least(coalesce(p_older_than_hours, 24), 720));
  v_deleted integer := 0;
begin
  if not (
    (v_actor is not null and public.is_admin(v_actor))
    or (v_actor is null and coalesce(current_setting('request.jwt.claim.role', true), '') in ('', 'service_role'))
  ) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  delete from public.rate_limits
  where window_start < now() - make_interval(hours => v_hours);
  get diagnostics v_deleted = row_count;
  return v_deleted;
end;
$$;

revoke all on function public.cleanup_old_rate_limits(integer) from public, anon;
grant execute on function public.cleanup_old_rate_limits(integer) to authenticated;
