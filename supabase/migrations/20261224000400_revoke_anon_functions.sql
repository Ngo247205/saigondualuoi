-- Migration 004: Revoke unnecessary EXECUTE grants on internal trigger functions
-- and authenticated-only RPCs (resolves Supabase Security Advisor lints 0028 & 0029).

-- 1. Trigger-only & internal helper functions: no direct RPC execution by anon or authenticated
revoke all on function public.enforce_rate_limit(text, integer) from public, anon, authenticated;
revoke all on function public.rate_limit_posts() from public, anon, authenticated;
revoke all on function public.rate_limit_comments() from public, anon, authenticated;
revoke all on function public.rate_limit_likes() from public, anon, authenticated;
revoke all on function public.rate_limit_messages() from public, anon, authenticated;
revoke all on function public.rate_limit_friend_requests() from public, anon, authenticated;
revoke all on function public.rate_limit_reports() from public, anon, authenticated;
revoke all on function public.validate_report_target() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.before_friendship_insert() from public, anon, authenticated;
revoke all on function public.before_friendship_update() from public, anon, authenticated;
revoke all on function public.notify_friend_request() from public, anon, authenticated;
revoke all on function public.notify_friend_accepted() from public, anon, authenticated;
revoke all on function public.notify_post_like() from public, anon, authenticated;
revoke all on function public.notify_post_comment() from public, anon, authenticated;
revoke all on function public.after_message_insert() from public, anon, authenticated;
revoke all on function public.enforce_inbox_privacy() from public, anon, authenticated;

-- 2. Authenticated-only RPCs: explicitly revoke from PUBLIC and anon
revoke all on function public.mark_conversation_read(uuid) from public, anon;
revoke all on function public.get_or_create_direct_conversation(uuid) from public, anon;
revoke all on function public.create_group_conversation(text, uuid[]) from public, anon;
revoke all on function public.get_conversation_overview() from public, anon;

grant execute on function public.mark_conversation_read(uuid) to authenticated;
grant execute on function public.get_or_create_direct_conversation(uuid) to authenticated;
grant execute on function public.create_group_conversation(text, uuid[]) to authenticated;
grant execute on function public.get_conversation_overview() to authenticated;
