-- One read for the public pilot schedule, enabled prices and caller's access.
create or replace function public.mqc_membership_snapshot()
returns jsonb language sql stable security definer set search_path=''
as $$
 select jsonb_build_object(
  'now',now(),
  'pilot',mqc_private.cpea_pilot_enabled(),
  'cutoff',(select free_pilot_ends_at from mqc_private.cpea_access_settings where singleton),
  'allowed',public.mqc_cpea_entitled(),
  'directUntil',(select max(ends_at) from public.mqc_subscriptions
    where account_id=auth.uid() and status='active' and ends_at>now()),
  'plans',coalesce((select jsonb_agg(jsonb_build_object(
    'code',code,'cents',price_minor,'months',term_months) order by price_minor)
    from public.mqc_usd_checkout where enabled and currency='USD'
    and code in ('student','teacher','school')),'[]'::jsonb)
 );
$$;
revoke all on function public.mqc_membership_snapshot() from public;
grant execute on function public.mqc_membership_snapshot() to anon,authenticated;
