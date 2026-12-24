-- Run after the initial migration. Preferences are private to their owner.
create table if not exists public.privacy_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  default_visibility text not null default 'friends' check (default_visibility in ('public','friends','private')),
  messages_from text not null default 'everyone' check (messages_from in ('everyone','friends','none'))
);
alter table public.privacy_settings enable row level security;
create policy privacy_read_own on public.privacy_settings for select to authenticated using (user_id = auth.uid());
create policy privacy_insert_own on public.privacy_settings for insert to authenticated with check (user_id = auth.uid());
create policy privacy_update_own on public.privacy_settings for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.privacy_settings to authenticated;

-- Enforce recipient preferences for direct messages at the database boundary.
create or replace function public.enforce_inbox_privacy()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.conversations where id = new.conversation_id and type = 'direct')
  and exists (
    select 1 from public.conversation_members m
    join public.privacy_settings s on s.user_id = m.user_id
    where m.conversation_id = new.conversation_id and m.user_id <> new.sender_id
      and (s.messages_from = 'none' or
        (s.messages_from = 'friends' and not public.are_friends(new.sender_id, m.user_id)))
  ) then
    raise exception 'Người nhận đang giới hạn tin nhắn riêng.' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function public.enforce_inbox_privacy() from public;
create trigger enforce_inbox_privacy before insert on public.messages
for each row execute function public.enforce_inbox_privacy();
