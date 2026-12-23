create or replace function mqc_private.console_allowed() returns boolean language sql stable security definer set search_path='' as $$
select exists(select 1 from mqc_private.console_admins a join auth.users u on u.id=a.user_id
where a.user_id=auth.uid() and lower(u.email)='keedsslu@gmail.com' and u.email_confirmed_at is not null
and u.deleted_at is null and (u.banned_until is null or u.banned_until<now()))
$$;
create or replace function public.mqc_can_open_console() returns boolean language sql stable security definer set search_path='' as $$ select mqc_private.console_allowed() $$;
revoke all on function public.mqc_can_open_console() from public,anon;
grant execute on function public.mqc_can_open_console() to authenticated;