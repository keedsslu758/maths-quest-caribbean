create table mqc_private.review_keys(
 question_id text not null, form int not null check(form in (0,1)),
 answer smallint not null check(answer between 0 and 2),
 bloom_level text not null, standard text not null, explanation text not null,
 primary key(question_id,form)
);
alter table mqc_private.review_keys enable row level security;
revoke all on mqc_private.review_keys from anon,authenticated,public;
alter table public.mqc_subscription_plans
 drop constraint mqc_subscription_plans_currency_check,
 drop constraint mqc_subscription_plans_term_months_check;
update public.mqc_subscription_plans p set currency=u.currency, price_minor=u.price_minor,term_months=u.term_months from public.mqc_usd_checkout u where p.code=u.code;
alter table public.mqc_subscription_plans
 add constraint mqc_subscription_plans_currency_check check(currency='USD'),
 add constraint mqc_subscription_plans_term_months_check check(term_months=case when code='student' then 9 else 12 end),
 alter column currency set default 'USD';
