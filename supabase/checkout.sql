create table public.mqc_usd_checkout(
 code text primary key references public.mqc_subscription_plans(code),
 price_minor int not null check(price_minor>0),
 currency text not null default 'USD' check(currency='USD'),
 term_months int not null check(term_months in(9,12)),
 enabled boolean not null default true);
alter table public.mqc_usd_checkout enable row level security;
revoke all on public.mqc_usd_checkout from anon,authenticated;
grant select on public.mqc_usd_checkout to service_role;
insert into public.mqc_usd_checkout(code,price_minor,term_months) values ('student',1000,9),('teacher',5600,12),('school',18500,12);
create unique index mqc_capture_once on public.mqc_subscriptions(provider_subscription_id) where provider='paypal-v2';
create function public.mqc_activate_capture(p_account uuid,p_plan text,p_capture text,p_cents int) returns void language plpgsql set search_path='' as $$
declare months int; expiry timestamptz;
begin
 select term_months into strict months from public.mqc_usd_checkout where code=p_plan and currency='USD' and price_minor=p_cents and enabled;
 perform pg_advisory_xact_lock(hashtext(p_account::text));
 select greatest(now(),max(ends_at)) into expiry from public.mqc_subscriptions where account_id=p_account and plan_code=p_plan and status='active';
 insert into public.mqc_subscriptions(account_id,plan_code,status,starts_at,ends_at,provider,provider_subscription_id)
 values(p_account,p_plan,'active',now(),expiry+make_interval(months=>months),'paypal-v2',p_capture)
 on conflict(provider_subscription_id) where provider='paypal-v2' do nothing;
end $$;
revoke all on function public.mqc_activate_capture(uuid,text,text,int) from public,anon,authenticated;
grant execute on function public.mqc_activate_capture(uuid,text,text,int) to service_role;
