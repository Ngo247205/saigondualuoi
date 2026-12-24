-- Vibe MVP schema, RLS, storage policies, realtime and helper RPCs.
-- Apply with: supabase db push  (or paste into Supabase SQL Editor)

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  display_name text not null,
  avatar_url text,
  cover_url text,
  bio text not null default '',
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[a-z0-9_]{3,24}$'),
  constraint profiles_display_name_length check (char_length(display_name) between 1 and 50),
  constraint profiles_bio_length check (char_length(bio) <= 300)
);
create unique index if not exists profiles_username_lower_idx on public.profiles (lower(username));

create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles (id) on delete cascade,
  addressee_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint friendships_not_self check (requester_id <> addressee_id)
);
create unique index if not exists friendships_pair_idx
  on public.friendships (least(requester_id::text, addressee_id::text), greatest(requester_id::text, addressee_id::text));
create index if not exists friendships_addressee_idx on public.friendships (addressee_id, status);
create index if not exists friendships_requester_idx on public.friendships (requester_id, status);

create table if not exists public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint blocks_not_self check (blocker_id <> blocked_id)
);
create index if not exists blocks_blocked_idx on public.blocks (blocked_id);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  content text not null default '',
  visibility text not null default 'public' check (visibility in ('public', 'friends', 'private')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint posts_content_length check (char_length(content) <= 5000)
);
create index if not exists posts_created_idx on public.posts (created_at desc, id desc);
create index if not exists posts_author_created_idx on public.posts (author_id, created_at desc, id desc);

create table if not exists public.post_media (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  type text not null check (type in ('image', 'video')),
  storage_path text not null,
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists post_media_post_idx on public.post_media (post_id, position);

create table if not exists public.post_likes (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index if not exists post_likes_user_idx on public.post_likes (user_id);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  constraint comments_content_length check (char_length(content) between 1 and 1000)
);
create index if not exists comments_post_idx on public.comments (post_id, created_at);

create table if not exists public.bookmarks (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index if not exists bookmarks_user_idx on public.bookmarks (user_id, created_at desc);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('direct', 'group')),
  title text,
  created_by uuid references public.profiles (id) on delete set null,
  direct_key text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint conversations_direct_key_required check (
    (type = 'direct' and direct_key is not null) or (type = 'group')
  ),
  constraint conversations_title_length check (title is null or char_length(title) between 1 and 80)
);

create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  last_read_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);
create index if not exists conversation_members_user_idx on public.conversation_members (user_id);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  content text not null default '',
  image_path text,
  created_at timestamptz not null default now(),
  constraint messages_content_length check (char_length(content) <= 2000),
  constraint messages_has_payload check (content <> '' or image_path is not null)
);
create index if not exists messages_conversation_idx
  on public.messages (conversation_id, created_at desc, id desc);

create table if not exists public.message_reads (
  message_id uuid not null references public.messages (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (message_id, user_id)
);
create index if not exists message_reads_user_idx on public.message_reads (user_id);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  actor_id uuid not null references public.profiles (id) on delete cascade,
  type text not null check (type in ('friend_request', 'friend_accepted', 'post_like', 'post_comment')),
  post_id uuid references public.posts (id) on delete cascade,
  friendship_id uuid references public.friendships (id) on delete cascade,
  dedupe_key text not null unique,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx
  on public.notifications (user_id, read_at, created_at desc);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  target_type text not null check (target_type in ('post', 'user', 'comment', 'message')),
  target_id uuid not null,
  reason text not null,
  details text not null default '',
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  created_at timestamptz not null default now(),
  constraint reports_reason_length check (char_length(reason) between 1 and 80),
  constraint reports_details_length check (char_length(details) <= 1000)
);
create index if not exists reports_created_idx on public.reports (created_at desc);
create index if not exists reports_target_idx on public.reports (target_type, target_id);

create table if not exists public.rate_limits (
  user_id uuid not null references public.profiles (id) on delete cascade,
  action text not null,
  window_start timestamptz not null,
  count integer not null default 0,
  primary key (user_id, action, window_start)
);

-- ---------------------------------------------------------------------------
-- Generic helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

drop trigger if exists friendships_set_updated_at on public.friendships;
create trigger friendships_set_updated_at
  before update on public.friendships
  for each row execute function public.set_updated_at();

drop trigger if exists conversations_set_updated_at on public.conversations;
create trigger conversations_set_updated_at
  before update on public.conversations
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Rate limiting (hourly windows, enforced in the database)
-- ---------------------------------------------------------------------------

create or replace function public.enforce_rate_limit(p_action text, p_limit integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_window timestamptz := date_trunc('hour', now());
  v_count integer;
begin
  if v_uid is null then
    return;
  end if;

  insert into public.rate_limits (user_id, action, window_start, count)
  values (v_uid, p_action, v_window, 1)
  on conflict (user_id, action, window_start)
  do update set count = public.rate_limits.count + 1
  returning count into v_count;

  if v_count > p_limit then
    raise exception 'rate_limit_exceeded';
  end if;
end;
$$;

revoke all on function public.enforce_rate_limit(text, integer) from public;

create or replace function public.rate_limit_posts()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.enforce_rate_limit('post_create', 30);
  return new;
end;
$$;

create or replace function public.rate_limit_comments()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.enforce_rate_limit('comment_create', 120);
  return new;
end;
$$;

create or replace function public.rate_limit_likes()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.enforce_rate_limit('post_like', 300);
  return new;
end;
$$;

create or replace function public.rate_limit_messages()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.enforce_rate_limit('message_send', 300);
  return new;
end;
$$;

create or replace function public.rate_limit_friend_requests()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.enforce_rate_limit('friend_request', 30);
  return new;
end;
$$;

create or replace function public.rate_limit_reports()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.enforce_rate_limit('report_create', 10);
  return new;
end;
$$;

drop trigger if exists posts_rate_limit on public.posts;
create trigger posts_rate_limit before insert on public.posts
  for each row execute function public.rate_limit_posts();

drop trigger if exists comments_rate_limit on public.comments;
create trigger comments_rate_limit before insert on public.comments
  for each row execute function public.rate_limit_comments();

drop trigger if exists post_likes_rate_limit on public.post_likes;
create trigger post_likes_rate_limit before insert on public.post_likes
  for each row execute function public.rate_limit_likes();

drop trigger if exists messages_rate_limit on public.messages;
create trigger messages_rate_limit before insert on public.messages
  for each row execute function public.rate_limit_messages();

drop trigger if exists friendships_rate_limit on public.friendships;
create trigger friendships_rate_limit before insert on public.friendships
  for each row execute function public.rate_limit_friend_requests();

drop trigger if exists reports_rate_limit on public.reports;
create trigger reports_rate_limit before insert on public.reports
  for each row execute function public.rate_limit_reports();

-- ---------------------------------------------------------------------------
-- Authorization helpers (security definer to avoid recursive RLS)
-- ---------------------------------------------------------------------------

create or replace function public.are_friends(a uuid, b uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select a is not null and b is not null and exists (
    select 1 from public.friendships f
    where f.status = 'accepted'
      and ((f.requester_id = a and f.addressee_id = b) or (f.requester_id = b and f.addressee_id = a))
  );
$$;

create or replace function public.blocked_between(a uuid, b uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select a is not null and b is not null and exists (
    select 1 from public.blocks bl
    where (bl.blocker_id = a and bl.blocked_id = b) or (bl.blocker_id = b and bl.blocked_id = a)
  );
$$;

create or replace function public.is_admin(uid uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.profiles p where p.id = uid and p.is_admin);
$$;

create or replace function public.can_view_post(p_post uuid, p_viewer uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select p_viewer is not null and exists (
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
  select u is not null and exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id = c and cm.user_id = u
  );
$$;

create or replace function public.can_send_message(c uuid, u uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select u is not null and exists (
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

create or replace function public.username_available(p_username text)
returns boolean
language sql stable security definer set search_path = public
as $$
  select not exists (
    select 1 from public.profiles p
    where lower(p.username) = lower(p_username)
      and (auth.uid() is null or p.id <> auth.uid())
  );
$$;

grant execute on function public.username_available(text) to anon, authenticated;

create or replace function public.validate_report_target()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new;
  end if;

  if new.target_type = 'post' then
    if not public.can_view_post(new.target_id, auth.uid()) then
      raise exception 'invalid_report_target';
    end if;
  elsif new.target_type = 'comment' then
    if not exists (
      select 1
      from public.comments c
      where c.id = new.target_id and public.can_view_post(c.post_id, auth.uid())
    ) then
      raise exception 'invalid_report_target';
    end if;
  elsif new.target_type = 'message' then
    if not exists (
      select 1
      from public.messages m
      where m.id = new.target_id and public.is_conversation_member(m.conversation_id, auth.uid())
    ) then
      raise exception 'invalid_report_target';
    end if;
  elsif new.target_type = 'user' then
    if not exists (select 1 from public.profiles p where p.id = new.target_id) then
      raise exception 'invalid_report_target';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists reports_validate_target on public.reports;
create trigger reports_validate_target
  before insert on public.reports
  for each row execute function public.validate_report_target();

-- ---------------------------------------------------------------------------
-- New user profile trigger
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_username text;
  v_display text;
begin
  v_username := lower(coalesce(new.raw_user_meta_data ->> 'username', ''));
  v_username := regexp_replace(v_username, '[^a-z0-9_]', '', 'g');

  if length(v_username) < 3 then
    v_username := 'user_' || substr(replace(new.id::text, '-', ''), 1, 8);
  end if;
  if length(v_username) > 24 then
    v_username := substr(v_username, 1, 24);
  end if;

  if exists (select 1 from public.profiles p where lower(p.username) = v_username) then
    raise exception 'username_taken' using errcode = '23505';
  end if;

  v_display := left(coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), v_username), 50);

  insert into public.profiles (id, username, display_name)
  values (new.id, v_username, v_display);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Friendship guards
-- ---------------------------------------------------------------------------

create or replace function public.before_friendship_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null then
    new.status := 'pending';
    if public.blocked_between(new.requester_id, new.addressee_id) then
      raise exception 'blocked';
    end if;
  end if;

  if public.blocked_between(new.requester_id, new.addressee_id) then
    raise exception 'blocked';
  end if;

  return new;
end;
$$;

drop trigger if exists friendships_guard_insert on public.friendships;
create trigger friendships_guard_insert
  before insert on public.friendships
  for each row execute function public.before_friendship_insert();

create or replace function public.before_friendship_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.requester_id <> old.requester_id or new.addressee_id <> old.addressee_id then
    raise exception 'friendship_participants_are_immutable';
  end if;

  if old.status = 'accepted' and new.status <> 'accepted' then
    raise exception 'invalid_friendship_transition';
  end if;

  if old.status = 'pending' and new.status = 'accepted'
     and auth.uid() is not null and auth.uid() <> old.addressee_id then
    raise exception 'only_addressee_can_accept';
  end if;

  return new;
end;
$$;

drop trigger if exists friendships_guard_update on public.friendships;
create trigger friendships_guard_update
  before update on public.friendships
  for each row execute function public.before_friendship_update();

-- ---------------------------------------------------------------------------
-- Notification triggers (deduplicated, never self-notifications)
-- ---------------------------------------------------------------------------

create or replace function public.notify_friend_request()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'pending' then
    insert into public.notifications (user_id, actor_id, type, friendship_id, dedupe_key)
    values (
      new.addressee_id,
      new.requester_id,
      'friend_request',
      new.id,
      'friend_request:' || new.id::text
    )
    on conflict (dedupe_key) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists friendships_notify_request on public.friendships;
create trigger friendships_notify_request
  after insert on public.friendships
  for each row execute function public.notify_friend_request();

create or replace function public.notify_friend_accepted()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status = 'pending' and new.status = 'accepted' then
    delete from public.notifications
    where friendship_id = new.id and type = 'friend_request';

    insert into public.notifications (user_id, actor_id, type, friendship_id, dedupe_key)
    values (
      new.requester_id,
      new.addressee_id,
      'friend_accepted',
      new.id,
      'friend_accepted:' || new.id::text
    )
    on conflict (dedupe_key) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists friendships_notify_accept on public.friendships;
create trigger friendships_notify_accept
  after update on public.friendships
  for each row execute function public.notify_friend_accepted();

create or replace function public.notify_post_like()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_author uuid;
begin
  select author_id into v_author from public.posts where id = new.post_id;
  if v_author is null or v_author = new.user_id then
    return new;
  end if;

  insert into public.notifications (user_id, actor_id, type, post_id, dedupe_key)
  values (
    v_author,
    new.user_id,
    'post_like',
    new.post_id,
    'post_like:' || new.post_id::text || ':' || new.user_id::text
  )
  on conflict (dedupe_key) do nothing;

  return new;
end;
$$;

drop trigger if exists post_likes_notify on public.post_likes;
create trigger post_likes_notify
  after insert on public.post_likes
  for each row execute function public.notify_post_like();

create or replace function public.notify_post_comment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_author uuid;
begin
  select author_id into v_author from public.posts where id = new.post_id;
  if v_author is null or v_author = new.author_id then
    return new;
  end if;

  insert into public.notifications (user_id, actor_id, type, post_id, dedupe_key)
  values (
    v_author,
    new.author_id,
    'post_comment',
    new.post_id,
    'post_comment:' || new.id::text
  )
  on conflict (dedupe_key) do nothing;

  return new;
end;
$$;

drop trigger if exists comments_notify on public.comments;
create trigger comments_notify
  after insert on public.comments
  for each row execute function public.notify_post_comment();

-- ---------------------------------------------------------------------------
-- Message helpers
-- ---------------------------------------------------------------------------

create or replace function public.after_message_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.message_reads (message_id, user_id)
  values (new.id, new.sender_id)
  on conflict (message_id, user_id) do nothing;

  update public.conversation_members
  set last_read_at = now()
  where conversation_id = new.conversation_id and user_id = new.sender_id;

  update public.conversations
  set updated_at = now()
  where id = new.conversation_id;

  return new;
end;
$$;

drop trigger if exists messages_after_insert on public.messages;
create trigger messages_after_insert
  after insert on public.messages
  for each row execute function public.after_message_insert();

create or replace function public.mark_conversation_read(p_conversation uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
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

grant execute on function public.mark_conversation_read(uuid) to authenticated;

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

grant execute on function public.get_or_create_direct_conversation(uuid) to authenticated;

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

grant execute on function public.create_group_conversation(text, uuid[]) to authenticated;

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
  with me as (select auth.uid() as uid),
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

grant execute on function public.get_conversation_overview() to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.blocks enable row level security;
alter table public.posts enable row level security;
alter table public.post_media enable row level security;
alter table public.post_likes enable row level security;
alter table public.comments enable row level security;
alter table public.bookmarks enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.message_reads enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;
alter table public.rate_limits enable row level security;

-- Profiles
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated using (true);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Friendships
drop policy if exists friendships_select on public.friendships;
create policy friendships_select on public.friendships
  for select to authenticated
  using (auth.uid() = requester_id or auth.uid() = addressee_id);

drop policy if exists friendships_insert on public.friendships;
create policy friendships_insert on public.friendships
  for insert to authenticated
  with check (
    requester_id = auth.uid()
    and addressee_id <> auth.uid()
    and status = 'pending'
  );

drop policy if exists friendships_update_accept on public.friendships;
create policy friendships_update_accept on public.friendships
  for update to authenticated
  using (addressee_id = auth.uid() and status = 'pending')
  with check (addressee_id = auth.uid() and status = 'accepted');

drop policy if exists friendships_delete on public.friendships;
create policy friendships_delete on public.friendships
  for delete to authenticated
  using (auth.uid() = requester_id or auth.uid() = addressee_id);

-- Blocks
drop policy if exists blocks_select on public.blocks;
create policy blocks_select on public.blocks
  for select to authenticated
  using (blocker_id = auth.uid() or blocked_id = auth.uid());

drop policy if exists blocks_insert on public.blocks;
create policy blocks_insert on public.blocks
  for insert to authenticated
  with check (blocker_id = auth.uid() and blocked_id <> auth.uid());

drop policy if exists blocks_delete on public.blocks;
create policy blocks_delete on public.blocks
  for delete to authenticated using (blocker_id = auth.uid());

-- Posts
drop policy if exists posts_select on public.posts;
create policy posts_select on public.posts
  for select to authenticated
  using (public.can_view_post(id, auth.uid()));

drop policy if exists posts_insert on public.posts;
create policy posts_insert on public.posts
  for insert to authenticated
  with check (author_id = auth.uid());

drop policy if exists posts_update on public.posts;
create policy posts_update on public.posts
  for update to authenticated
  using (author_id = auth.uid())
  with check (author_id = auth.uid());

drop policy if exists posts_delete on public.posts;
create policy posts_delete on public.posts
  for delete to authenticated using (author_id = auth.uid());

-- Post media
drop policy if exists post_media_select on public.post_media;
create policy post_media_select on public.post_media
  for select to authenticated
  using (public.can_view_post(post_id, auth.uid()));

drop policy if exists post_media_insert on public.post_media;
create policy post_media_insert on public.post_media
  for insert to authenticated
  with check (
    exists (
      select 1 from public.posts p
      where p.id = post_id and p.author_id = auth.uid()
    )
  );

drop policy if exists post_media_update on public.post_media;
create policy post_media_update on public.post_media
  for update to authenticated
  using (
    exists (
      select 1 from public.posts p
      where p.id = post_id and p.author_id = auth.uid()
    )
  );

drop policy if exists post_media_delete on public.post_media;
create policy post_media_delete on public.post_media
  for delete to authenticated
  using (
    exists (
      select 1 from public.posts p
      where p.id = post_id and p.author_id = auth.uid()
    )
  );

-- Likes
drop policy if exists post_likes_select on public.post_likes;
create policy post_likes_select on public.post_likes
  for select to authenticated
  using (public.can_view_post(post_id, auth.uid()));

drop policy if exists post_likes_insert on public.post_likes;
create policy post_likes_insert on public.post_likes
  for insert to authenticated
  with check (user_id = auth.uid() and public.can_view_post(post_id, auth.uid()));

drop policy if exists post_likes_delete on public.post_likes;
create policy post_likes_delete on public.post_likes
  for delete to authenticated using (user_id = auth.uid());

-- Comments
drop policy if exists comments_select on public.comments;
create policy comments_select on public.comments
  for select to authenticated
  using (public.can_view_post(post_id, auth.uid()));

drop policy if exists comments_insert on public.comments;
create policy comments_insert on public.comments
  for insert to authenticated
  with check (author_id = auth.uid() and public.can_view_post(post_id, auth.uid()));

drop policy if exists comments_delete on public.comments;
create policy comments_delete on public.comments
  for delete to authenticated
  using (
    author_id = auth.uid()
    or exists (
      select 1 from public.posts p
      where p.id = post_id and p.author_id = auth.uid()
    )
  );

-- Bookmarks
drop policy if exists bookmarks_select on public.bookmarks;
create policy bookmarks_select on public.bookmarks
  for select to authenticated using (user_id = auth.uid());

drop policy if exists bookmarks_insert on public.bookmarks;
create policy bookmarks_insert on public.bookmarks
  for insert to authenticated
  with check (user_id = auth.uid() and public.can_view_post(post_id, auth.uid()));

drop policy if exists bookmarks_delete on public.bookmarks;
create policy bookmarks_delete on public.bookmarks
  for delete to authenticated using (user_id = auth.uid());

-- Conversations
drop policy if exists conversations_select on public.conversations;
create policy conversations_select on public.conversations
  for select to authenticated
  using (public.is_conversation_member(id, auth.uid()));

-- Conversation members
drop policy if exists conversation_members_select on public.conversation_members;
create policy conversation_members_select on public.conversation_members
  for select to authenticated
  using (public.is_conversation_member(conversation_id, auth.uid()));

-- Messages
drop policy if exists messages_select on public.messages;
create policy messages_select on public.messages
  for select to authenticated
  using (public.is_conversation_member(conversation_id, auth.uid()));

drop policy if exists messages_insert on public.messages;
create policy messages_insert on public.messages
  for insert to authenticated
  with check (
    sender_id = auth.uid()
    and public.can_send_message(conversation_id, auth.uid())
    and (image_path is null or split_part(image_path, '/', 1) = conversation_id::text)
  );

-- Message reads
drop policy if exists message_reads_select on public.message_reads;
create policy message_reads_select on public.message_reads
  for select to authenticated
  using (
    exists (
      select 1 from public.messages m
      where m.id = message_id
        and public.is_conversation_member(m.conversation_id, auth.uid())
    )
  );

drop policy if exists message_reads_insert on public.message_reads;
create policy message_reads_insert on public.message_reads
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.messages m
      where m.id = message_id
        and public.is_conversation_member(m.conversation_id, auth.uid())
    )
  );

-- Notifications
drop policy if exists notifications_select on public.notifications;
create policy notifications_select on public.notifications
  for select to authenticated using (user_id = auth.uid());

drop policy if exists notifications_update on public.notifications;
create policy notifications_update on public.notifications
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Reports: reporters create; only admins read
drop policy if exists reports_insert on public.reports;
create policy reports_insert on public.reports
  for insert to authenticated
  with check (reporter_id = auth.uid());

drop policy if exists reports_admin_select on public.reports;
create policy reports_admin_select on public.reports
  for select to authenticated using (public.is_admin(auth.uid()));

-- Rate limits: no client access (security definer only)
-- (RLS enabled with no policies)

-- Grants (RLS still applies). Column grants protect is_admin and read_at.
revoke all on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (username, display_name, avatar_url, cover_url, bio, updated_at) on public.profiles to authenticated;

revoke update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;

grant select, insert, update, delete on public.friendships to authenticated;
grant select, insert, delete on public.blocks to authenticated;
grant select, insert, update, delete on public.posts to authenticated;
grant select, insert, update, delete on public.post_media to authenticated;
grant select, insert, delete on public.post_likes to authenticated;
grant select, insert, delete on public.comments to authenticated;
grant select, insert, delete on public.bookmarks to authenticated;
grant select on public.conversations to authenticated;
grant select on public.conversation_members to authenticated;
grant select, insert on public.messages to authenticated;
grant select, insert on public.message_reads to authenticated;
grant select, update on public.notifications to authenticated;
grant select on public.reports to authenticated;
grant insert (reporter_id, target_type, target_id, reason, details) on public.reports to authenticated;
revoke all on public.rate_limits from authenticated;

-- ---------------------------------------------------------------------------
-- Storage buckets and policies
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('covers', 'covers', true, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('post-media', 'post-media', false, 52428800, array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm']),
  ('chat-media', 'chat-media', false, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read" on storage.objects
  for select using (bucket_id = 'avatars');

drop policy if exists "avatars_owner_insert" on storage.objects;
create policy "avatars_owner_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_owner_update" on storage.objects;
create policy "avatars_owner_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and owner_id = auth.uid()::text)
  with check (bucket_id = 'avatars' and owner_id = auth.uid()::text);

drop policy if exists "avatars_owner_delete" on storage.objects;
create policy "avatars_owner_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and owner_id = auth.uid()::text);

drop policy if exists "covers_public_read" on storage.objects;
create policy "covers_public_read" on storage.objects
  for select using (bucket_id = 'covers');

drop policy if exists "covers_owner_insert" on storage.objects;
create policy "covers_owner_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'covers'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "covers_owner_update" on storage.objects;
create policy "covers_owner_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'covers' and owner_id = auth.uid()::text)
  with check (bucket_id = 'covers' and owner_id = auth.uid()::text);

drop policy if exists "covers_owner_delete" on storage.objects;
create policy "covers_owner_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'covers' and owner_id = auth.uid()::text);

drop policy if exists "post_media_visible_read" on storage.objects;
create policy "post_media_visible_read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'post-media'
    and public.can_view_post(((storage.foldername(name))[1])::uuid, auth.uid())
  );

drop policy if exists "post_media_author_insert" on storage.objects;
create policy "post_media_author_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'post-media'
    and exists (
      select 1 from public.posts p
      where p.id = ((storage.foldername(name))[1])::uuid
        and p.author_id = auth.uid()
    )
  );

drop policy if exists "post_media_author_delete" on storage.objects;
create policy "post_media_author_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'post-media'
    and (
      owner_id = auth.uid()::text
      or exists (
        select 1 from public.posts p
        where p.id = ((storage.foldername(name))[1])::uuid
          and p.author_id = auth.uid()
      )
    )
  );

drop policy if exists "chat_media_member_read" on storage.objects;
create policy "chat_media_member_read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'chat-media'
    and public.is_conversation_member(((storage.foldername(name))[1])::uuid, auth.uid())
  );

drop policy if exists "chat_media_member_insert" on storage.objects;
create policy "chat_media_member_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'chat-media'
    and public.is_conversation_member(((storage.foldername(name))[1])::uuid, auth.uid())
  );

drop policy if exists "chat_media_owner_delete" on storage.objects;
create policy "chat_media_owner_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'chat-media' and owner_id = auth.uid()::text);

-- ---------------------------------------------------------------------------
-- Realtime publication
-- ---------------------------------------------------------------------------

do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
  begin
    alter publication supabase_realtime add table public.messages;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.message_reads;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.notifications;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.conversations;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.conversation_members;
  exception when duplicate_object then null;
  end;
end;
$$;

alter table public.messages replica identity full;
