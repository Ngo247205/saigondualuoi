-- Migration 008: Security Hardening
-- 1. Enforce AAL2 (2FA / MFA) inside Postgres public.is_admin() so stolen password alone cannot access admin data.
-- 2. Lock strict allowed_mime_types & file_size_limit on all 4 Storage buckets + block check on chat-media upload.
-- 3. Add Postgres-level rate limiting on support_tickets and upgrade_requests.

-- ===========================================================================
-- 1. Database-enforced Admin 2FA (AAL2 required for ALL admin RLS & RPCs)
-- ===========================================================================
create or replace function public.is_admin(uid uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select
    uid is not null
    and uid = auth.uid()
    and coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
    and exists (
      select 1 from public.profiles p
      where p.id = uid and p.is_admin = true
    );
$$;

revoke all on function public.is_admin(uuid) from public, anon;
grant execute on function public.is_admin(uuid) to authenticated;

-- Revoke table-wide SELECT on profiles from anon so ONLY public columns (never is_admin) are readable
revoke select on public.profiles from anon;
grant select (id, username, display_name, avatar_url, cover_url, bio, created_at)
  on public.profiles to anon;

-- ===========================================================================
-- 2. Strict Storage Bucket MIME & Size Limits + Chat-Media Block Guard
-- ===========================================================================
update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'avatars';

update storage.buckets
set file_size_limit = 8388608,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'covers';

update storage.buckets
set file_size_limit = 8388608,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'chat-media';

update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
where id = 'post-media';

drop policy if exists chat_media_member_insert on storage.objects;
create policy chat_media_member_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'chat-media'
    and public.can_send_message(((storage.foldername(name))[1])::uuid, (select auth.uid()))
  );

-- ===========================================================================
-- 3. Database Rate Limits on Support Tickets & Upgrade Requests
-- ===========================================================================
create or replace function public.rate_limit_support_tickets()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_guest_recent integer;
begin
  if new.user_id is not null then
    perform public.enforce_rate_limit('support_ticket', 5);
  else
    select count(*) into v_guest_recent
    from public.support_tickets
    where user_id is null
      and created_at > now() - interval '1 hour';
    if v_guest_recent >= 25 then
      raise exception 'rate_limit_exceeded';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.rate_limit_support_tickets() from public, anon, authenticated;

drop trigger if exists support_tickets_rate_limit on public.support_tickets;
create trigger support_tickets_rate_limit before insert on public.support_tickets
  for each row execute function public.rate_limit_support_tickets();

create or replace function public.rate_limit_upgrade_requests()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.enforce_rate_limit('upgrade_request', 5);
  return new;
end;
$$;

revoke all on function public.rate_limit_upgrade_requests() from public, anon, authenticated;

drop trigger if exists upgrade_requests_rate_limit on public.upgrade_requests;
create trigger upgrade_requests_rate_limit before insert on public.upgrade_requests
  for each row execute function public.rate_limit_upgrade_requests();
