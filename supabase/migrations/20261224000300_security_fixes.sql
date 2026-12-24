-- Migration 003: Security & RLS fixes (Đợt 1)
-- Run in Supabase SQL Editor AFTER 20261210000100_init.sql and 20261210000200_privacy.sql.
--
-- Fixes:
-- 1. posts_select allows author_id = auth.uid() directly so INSERT ... RETURNING id works.
-- 2. Helper functions (are_friends, blocked_between, is_admin, can_view_post,
--    is_conversation_member, can_send_message) revoke PUBLIC/anon execute and restrict
--    authenticated callers to relationships/records involving auth.uid().
-- 3. blocks_select only lets the blocker read their own block list (prevents blocked user enumeration).
-- 4. Adds DELETE policy & grant on notifications for the owner.
-- 5. Replaces broad table-level INSERT/UPDATE grants with strict column-level grants
--    (prevents spoofing created_at, updated_at, is_admin, report status, etc.).
-- 6. Constrains post_media.storage_path (and messages.image_path) to match owning folder
--    and block path traversal (..).

-- ---------------------------------------------------------------------------
-- 1. Fix posts SELECT policy for INSERT ... RETURNING id
-- ---------------------------------------------------------------------------

drop policy if exists posts_select on public.posts;
create policy posts_select on public.posts
  for select to authenticated
  using (author_id = auth.uid() or public.can_view_post(id, auth.uid()));

-- ---------------------------------------------------------------------------
-- 2. Harden helper functions: revoke anon/public & restrict to participant
-- ---------------------------------------------------------------------------

create or replace function public.are_friends(a uuid, b uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select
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

create or replace function public.is_admin(uid uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select
    uid is not null
    and (
      (auth.uid() is not null and auth.uid() = uid)
      or (auth.uid() is null and coalesce(current_setting('request.jwt.claim.role', true), '') in ('', 'service_role'))
    )
    and exists (select 1 from public.profiles p where p.id = uid and p.is_admin);
$$;

create or replace function public.can_view_post(p_post uuid, p_viewer uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select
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

revoke all on function public.are_friends(uuid, uuid) from public, anon;
revoke all on function public.blocked_between(uuid, uuid) from public, anon;
revoke all on function public.is_admin(uuid) from public, anon;
revoke all on function public.can_view_post(uuid, uuid) from public, anon;
revoke all on function public.is_conversation_member(uuid, uuid) from public, anon;
revoke all on function public.can_send_message(uuid, uuid) from public, anon;

grant execute on function public.are_friends(uuid, uuid) to authenticated;
grant execute on function public.blocked_between(uuid, uuid) to authenticated;
grant execute on function public.is_admin(uuid) to authenticated;
grant execute on function public.can_view_post(uuid, uuid) to authenticated;
grant execute on function public.is_conversation_member(uuid, uuid) to authenticated;
grant execute on function public.can_send_message(uuid, uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 3. Restrict blocks SELECT policy so blocked users cannot enumerate blockers
-- ---------------------------------------------------------------------------

drop policy if exists blocks_select on public.blocks;
create policy blocks_select on public.blocks
  for select to authenticated
  using (blocker_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 4. Add DELETE policy & grant on notifications for the owner
-- ---------------------------------------------------------------------------

drop policy if exists notifications_delete on public.notifications;
create policy notifications_delete on public.notifications
  for delete to authenticated
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 5. Enforce strict column-level grants (prevent spoofing timestamps/status)
-- ---------------------------------------------------------------------------

revoke all on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (username, display_name, avatar_url, cover_url, bio) on public.profiles to authenticated;

revoke all on public.friendships from authenticated;
grant select, delete on public.friendships to authenticated;
grant insert (requester_id, addressee_id, status) on public.friendships to authenticated;
grant update (status) on public.friendships to authenticated;

revoke all on public.blocks from authenticated;
grant select, delete on public.blocks to authenticated;
grant insert (blocker_id, blocked_id) on public.blocks to authenticated;

revoke all on public.posts from authenticated;
grant select, delete on public.posts to authenticated;
grant insert (author_id, content, visibility) on public.posts to authenticated;
grant update (content, visibility) on public.posts to authenticated;

revoke all on public.post_media from authenticated;
grant select, delete on public.post_media to authenticated;
grant insert (post_id, type, storage_path, position) on public.post_media to authenticated;
grant update (position) on public.post_media to authenticated;

revoke all on public.post_likes from authenticated;
grant select, delete on public.post_likes to authenticated;
grant insert (post_id, user_id) on public.post_likes to authenticated;

revoke all on public.comments from authenticated;
grant select, delete on public.comments to authenticated;
grant insert (post_id, author_id, content) on public.comments to authenticated;

revoke all on public.bookmarks from authenticated;
grant select, delete on public.bookmarks to authenticated;
grant insert (post_id, user_id) on public.bookmarks to authenticated;

revoke all on public.messages from authenticated;
grant select on public.messages to authenticated;
grant insert (conversation_id, sender_id, content, image_path) on public.messages to authenticated;

revoke all on public.message_reads from authenticated;
grant select on public.message_reads to authenticated;
grant insert (message_id, user_id) on public.message_reads to authenticated;

revoke all on public.notifications from authenticated;
grant select, delete on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

revoke all on public.reports from authenticated;
grant select on public.reports to authenticated;
grant insert (reporter_id, target_type, target_id, reason, details) on public.reports to authenticated;

-- ---------------------------------------------------------------------------
-- 6. Validate media storage_path matches owning post_id / conversation_id
-- ---------------------------------------------------------------------------

alter table public.post_media
  drop constraint if exists post_media_storage_path_matches_post;
alter table public.post_media
  add constraint post_media_storage_path_matches_post
  check (
    split_part(storage_path, '/', 1) = post_id::text
    and position('/' in storage_path) > 0
    and storage_path !~ '(^|/)\.\.(/|$)'
  ) not valid;

alter table public.messages
  drop constraint if exists messages_image_path_matches_conversation;
alter table public.messages
  add constraint messages_image_path_matches_conversation
  check (
    image_path is null
    or (
      split_part(image_path, '/', 1) = conversation_id::text
      and position('/' in image_path) > 0
      and image_path !~ '(^|/)\.\.(/|$)'
    )
  ) not valid;

drop policy if exists post_media_insert on public.post_media;
create policy post_media_insert on public.post_media
  for insert to authenticated
  with check (
    split_part(storage_path, '/', 1) = post_id::text
    and storage_path !~ '(^|/)\.\.(/|$)'
    and exists (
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
  )
  with check (
    split_part(storage_path, '/', 1) = post_id::text
    and storage_path !~ '(^|/)\.\.(/|$)'
    and exists (
      select 1 from public.posts p
      where p.id = post_id and p.author_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- Optional manual step on your real Supabase project (replace <PROJECT_REF>):
-- Restrict profiles.avatar_url and profiles.cover_url to your own Storage URLs:
--
-- alter table public.profiles add constraint profiles_image_urls check (
--   (avatar_url is null or starts_with(avatar_url, 'https://<PROJECT_REF>.supabase.co/storage/v1/object/public/avatars/'))
--   and (cover_url is null or starts_with(cover_url, 'https://<PROJECT_REF>.supabase.co/storage/v1/object/public/covers/'))
-- ) not valid;
-- ---------------------------------------------------------------------------
