-- Migration 005: Improve handle_new_user() for OAuth (Google/GitHub) signups
-- Preserves strict uniqueness error when explicit username is provided on email signup,
-- and derives clean unique username + display_name from OAuth metadata otherwise.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_explicit text;
  v_username text;
  v_display text;
  v_suffix text;
begin
  v_explicit := lower(coalesce(new.raw_user_meta_data ->> 'username', ''));
  v_explicit := regexp_replace(v_explicit, '[^a-z0-9_]', '', 'g');

  if length(v_explicit) >= 3 then
    v_username := left(v_explicit, 24);
    if exists (select 1 from public.profiles p where lower(p.username) = v_username) then
      raise exception 'username_taken' using errcode = '23505';
    end if;
  else
    v_username := lower(coalesce(
      nullif(new.raw_user_meta_data ->> 'user_name', ''),
      nullif(new.raw_user_meta_data ->> 'preferred_username', ''),
      split_part(coalesce(new.email, ''), '@', 1),
      ''
    ));
    v_username := regexp_replace(v_username, '[^a-z0-9_]', '', 'g');
    if length(v_username) < 3 then
      v_username := 'user_' || substr(replace(new.id::text, '-', ''), 1, 8);
    end if;
    v_username := left(v_username, 24);

    if exists (select 1 from public.profiles p where lower(p.username) = v_username) then
      v_suffix := '_' || substr(replace(new.id::text, '-', ''), 1, 4);
      v_username := left(v_username, 24 - length(v_suffix)) || v_suffix;
    end if;
  end if;

  v_display := left(
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''),
      nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
      v_username
    ),
    50
  );

  insert into public.profiles (id, username, display_name)
  values (new.id, v_username, v_display);

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;
