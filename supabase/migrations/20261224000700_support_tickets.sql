-- Migration 007: Live Support Tickets for instant user & guest support + Admin inbox

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  sender_name text not null check (char_length(btrim(sender_name)) between 1 and 80),
  contact text not null check (char_length(btrim(contact)) between 3 and 140),
  category text not null default 'general' check (
    category in ('account', 'studio', 'slide_pro', 'bug', 'general')
  ),
  subject text not null check (char_length(btrim(subject)) between 2 and 140),
  message text not null check (char_length(btrim(message)) between 5 and 2000),
  page_url text not null default '' check (char_length(page_url) <= 240),
  status text not null default 'open' check (
    status in ('open', 'in_progress', 'resolved', 'closed')
  ),
  admin_reply text not null default '' check (char_length(admin_reply) <= 2000),
  replied_by uuid references public.profiles(id) on delete set null,
  replied_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists support_tickets_user_idx
  on public.support_tickets (user_id, created_at desc);
create index if not exists support_tickets_status_idx
  on public.support_tickets (status, created_at desc);

alter table public.support_tickets enable row level security;

revoke all on public.support_tickets from public, anon, authenticated;
grant insert (sender_name, contact, category, subject, message, page_url)
  on public.support_tickets to anon;
grant select on public.support_tickets to authenticated;
grant insert (user_id, sender_name, contact, category, subject, message, page_url)
  on public.support_tickets to authenticated;
grant update (status, admin_reply, replied_by, replied_at)
  on public.support_tickets to authenticated;

drop policy if exists support_tickets_insert_anon on public.support_tickets;
create policy support_tickets_insert_anon on public.support_tickets
  for insert to anon
  with check (user_id is null);

drop policy if exists support_tickets_insert_auth on public.support_tickets;
create policy support_tickets_insert_auth on public.support_tickets
  for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists support_tickets_select on public.support_tickets;
create policy support_tickets_select on public.support_tickets
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin((select auth.uid())));

drop policy if exists support_tickets_update_admin on public.support_tickets;
create policy support_tickets_update_admin on public.support_tickets
  for update to authenticated
  using (public.is_admin((select auth.uid())))
  with check (public.is_admin((select auth.uid())));

drop trigger if exists support_tickets_updated_at on public.support_tickets;
create trigger support_tickets_updated_at before update on public.support_tickets
  for each row execute function public.set_updated_at();

-- Extend admin_audit_logs target_type to include support_ticket
alter table public.admin_audit_logs
  drop constraint if exists admin_audit_logs_target_type_check;
alter table public.admin_audit_logs
  add constraint admin_audit_logs_target_type_check check (
    target_type in (
      'user', 'subscription', 'upgrade_request', 'report',
      'plan', 'post', 'studio_document', 'support_ticket'
    )
  );
