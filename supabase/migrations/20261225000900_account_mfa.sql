-- 009. Optional account TOTP. Deploy the challenge page before enabling this migration.
-- Existing admin AAL2 checks in 008 remain in force, even without a factor.
begin;

-- No user ID argument. Only the caller's own verified TOTP factors are checked.
create or replace function public.account_mfa_ready()
returns boolean language sql stable security definer set search_path = ''
as $$
  select auth.uid() is not null and (
    coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
    or not exists (
      select 1 from auth.mfa_factors
      where user_id = auth.uid() and factor_type = 'totp' and status = 'verified'
    )
  );
$$;
revoke all on function public.account_mfa_ready() from public, anon;
grant execute on function public.account_mfa_ready() to authenticated;

-- Restrictive policies are ANDed with each table's existing permissions.
-- Guest access is unchanged. No direct grant on auth.mfa_factors is needed.
do $$
declare
  tbl regclass;
begin
  foreach tbl in array array[
    'public.profiles'::regclass, 'public.friendships'::regclass, 'public.blocks'::regclass,
    'public.posts'::regclass, 'public.post_media'::regclass, 'public.post_likes'::regclass,
    'public.comments'::regclass, 'public.bookmarks'::regclass, 'public.conversations'::regclass,
    'public.conversation_members'::regclass, 'public.messages'::regclass, 'public.message_reads'::regclass,
    'public.notifications'::regclass, 'public.reports'::regclass, 'public.rate_limits'::regclass,
    'public.privacy_settings'::regclass, 'public.subscription_plans'::regclass,
    'public.user_subscriptions'::regclass, 'public.upgrade_requests'::regclass,
    'public.studio_documents'::regclass, 'public.admin_audit_logs'::regclass,
    'public.support_tickets'::regclass, 'storage.objects'::regclass
  ] loop
    execute format('drop policy if exists account_requires_mfa on %s', tbl);
    execute format('create policy account_requires_mfa on %s as restrictive for all to authenticated
      using ((select public.account_mfa_ready())) with check ((select public.account_mfa_ready()))', tbl);
  end loop;
end;
$$;

-- SECURITY DEFINER RPCs do not inherit table RLS. Preserve signatures, grants
-- and existing authorization rules from 001 and 003, including internal calls.

create or replace function public.are_friends(a uuid, b uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select
    (auth.uid() is null or public.account_mfa_ready()) and
    a is not null
    and b is not null
    and (
      (auth.uid() is not null and (auth.uid() = a or auth.uid() = b))
      or (auth.uid() is null and coalesce(current_setting('request.jwt.claim.role', true), '') in ('', 'service_role'))
    )
    and exists (
      select 1 from public.friendships f
      where f.status = 'accepted'
        and ((f.requester_id = a and f.addressee_id = b) or (f.requester_id = b and f.addressee_id = a))
    );
$$;

create or replace function public.blocked_between(a uuid, b uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select
    (auth.uid() is null or public.account_mfa_ready()) and
    a is not null
    and b is not null
    and (
      (auth.uid() is not null and (auth.uid() = a or auth.uid() = b))
      or (auth.uid() is null and coalesce(current_setting('request.jwt.claim.role', true), '') in ('', 'service_role'))
    )
    and exists (
      select 1 from public.blocks bl
      where (bl.blocker_id = a and bl.blocked_id = b) or (bl.blocker_id = b and bl.blocked_id = a)
    );
$$;

create or replace function public.can_view_post(p_post uuid, p_viewer uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select
    (auth.uid() is null or public.account_mfa_ready()) and
    p_viewer is not null
    and (
      (auth.uid() is not null and auth.uid() = p_viewer)
      or (auth.uid() is null and coalesce(current_setting('request.jwt.claim.role', true), '') in ('', 'service_role'))
    )
    and exists (
      select 1 from public.posts p
      where p.id = p_post
        and (
          p.author_id = p_viewer
          or (
            not public.blocked_between(p.author_id, p_viewer)
            and (
              p.visibility = 'public'
              or (p.visibility = 'friends' and public.are_friends(p.author_id, p_viewer))
            )
          )
        )
    );
$$;

create or replace function public.is_conversation_member(c uuid, u uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select
    (auth.uid() is null or public.account_mfa_ready()) and
    u is not null
    and (
      (auth.uid() is not null and auth.uid() = u)
      or (auth.uid() is null and coalesce(current_setting('request.jwt.claim.role', true), '') in ('', 'service_role'))
    )
    and exists (
      select 1 from public.conversation_members cm
      where cm.conversation_id = c and cm.user_id = u
    );
$$;

create or replace function public.can_send_message(c uuid, u uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select
    (auth.uid() is null or public.account_mfa_ready()) and
    u is not null
    and (
      (auth.uid() is not null and auth.uid() = u)
      or (auth.uid() is null and coalesce(current_setting('request.jwt.claim.role', true), '') in ('', 'service_role'))
    )
    and exists (
      select 1 from public.conversations conv
      join public.conversation_members me
        on me.conversation_id = conv.id and me.user_id = u
      where conv.id = c
        and (
          conv.type = 'group'
          or not exists (
            select 1
            from public.conversation_members other
            join public.blocks bl
              on (bl.blocker_id = other.user_id and bl.blocked_id = u)
              or (bl.blocker_id = u and bl.blocked_id = other.user_id)
            where other.conversation_id = conv.id and other.user_id <> u
          )
        )
    );
$$;

create or replace function public.mark_conversation_read(p_conversation uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.account_mfa_ready() then
    raise exception 'additional_verification_required' using errcode = '42501';
  end if;
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;
  if not public.is_conversation_member(p_conversation, auth.uid()) then
    raise exception 'not_a_member';
  end if;

  insert into public.message_reads (message_id, user_id)
  select m.id, auth.uid()
  from public.messages m
  where m.conversation_id = p_conversation
  on conflict (message_id, user_id) do nothing;

  update public.conversation_members
  set last_read_at = now()
  where conversation_id = p_conversation and user_id = auth.uid();
end;
$$;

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

create or replace function public.create_group_conversation(p_title text, p_member_ids uuid[])
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_id uuid;
  v_member uuid;
  v_seen uuid[] := '{}';
begin
  if not public.account_mfa_ready() then
    raise exception 'additional_verification_required' using errcode = '42501';
  end if;
  if v_me is null then
    raise exception 'not_authenticated';
  end if;
  if p_title is null or char_length(trim(p_title)) < 2 or char_length(p_title) > 80 then
    raise exception 'invalid_title';
  end if;
  if p_member_ids is null or cardinality(p_member_ids) = 0 or cardinality(p_member_ids) > 50 then
    raise exception 'invalid_members';
  end if;

  foreach v_member in array p_member_ids loop
    if v_member = v_me or v_member = any(v_seen) then
      raise exception 'invalid_members';
    end if;
    if not public.are_friends(v_me, v_member) or public.blocked_between(v_me, v_member) then
      raise exception 'members_must_be_friends';
    end if;
    v_seen := array_append(v_seen, v_member);
  end loop;

  perform public.enforce_rate_limit('conversation_create', 30);

  insert into public.conversations (type, title, created_by)
  values ('group', trim(p_title), v_me)
  returning id into v_id;

  insert into public.conversation_members (conversation_id, user_id, role)
  values (v_id, v_me, 'owner');

  insert into public.conversation_members (conversation_id, user_id, role)
  select v_id, unnest(p_member_ids), 'member';

  return v_id;
end;
$$;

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
    select cm.conversation_id, cm.last_read_at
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
      case when m.content <> '' then m.content else '[Hình ảnh]' end as content
    from public.messages m
    where m.conversation_id = c.id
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

commit;
