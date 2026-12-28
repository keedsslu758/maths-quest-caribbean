-- Run as a database owner. Isolated fixtures, no customer records or payment calls.
begin;
create temp table mqc_subscriptions(account_id uuid,plan_code text,status text,starts_at timestamptz,ends_at timestamptz,provider text,provider_subscription_id text);
create unique index capture_fixture on mqc_subscriptions(provider_subscription_id) where provider='paypal-v2';
create temp table mqc_students(id uuid,class_id uuid);
create temp table mqc_classes(id uuid,teacher_id uuid);
create temp table mqc_teachers(id uuid);
create temp table mqc_school_teacher_memberships(teacher_id uuid,school_owner_id uuid);
create temp table cpea_access_settings(singleton boolean,free_pilot_enabled boolean,free_pilot_ends_at timestamptz);
do $setup$
declare fn record; body text;
begin
 for fn in select oid,proname from pg_proc where oid in (
 'public.mqc_activate_capture(uuid,text,text,integer)'::regprocedure,
 'mqc_private.cpea_is_paid(uuid)'::regprocedure,
 'mqc_private.cpea_pilot_enabled()'::regprocedure)
 loop
  body:=replace(replace(pg_get_functiondef(fn.oid),'public.mqc_', 'pg_temp.mqc_'),'mqc_private.cpea_','pg_temp.cpea_');
  body:=replace(body,'pg_temp.mqc_usd_checkout','public.mqc_usd_checkout');
  if body like '%public.mqc_subscriptions%' or body not like 'CREATE OR REPLACE FUNCTION pg_temp.%' then raise exception 'Fixture isolation failed';end if;
  execute body;
 end loop;
end $setup$;
do $tests$
declare pupil uuid:=gen_random_uuid(); teacher uuid:=gen_random_uuid(); school uuid:=gen_random_uuid(); class uuid:=gen_random_uuid();
begin
 insert into pg_temp.cpea_access_settings values(true,true,now()+interval '1 second');
 if not pg_temp.cpea_pilot_enabled() then raise exception 'pilot';end if;
 update pg_temp.cpea_access_settings set free_pilot_ends_at=now();
 if pg_temp.cpea_pilot_enabled() then raise exception 'cutoff';end if;
 if pg_temp.cpea_is_paid(pupil) then raise exception 'unpaid';end if;
 perform pg_temp.mqc_activate_capture(pupil,'student','test1',1000);
 perform pg_temp.mqc_activate_capture(pupil,'student','test1',1000);
 if not pg_temp.cpea_is_paid(pupil) or (select count(*) from pg_temp.mqc_subscriptions)<>1 or (select ends_at from pg_temp.mqc_subscriptions)<>now()+interval '9 months' then raise exception 'activation or repeat capture';end if;
 update pg_temp.mqc_subscriptions set ends_at=now();
 if pg_temp.cpea_is_paid(pupil) then raise exception 'expiry';end if;
 perform pg_temp.mqc_activate_capture(pupil,'student','test2',1000);
 if not pg_temp.cpea_is_paid(pupil) then raise exception 'renewal';end if;
 update pg_temp.mqc_subscriptions set status='revoked';
 if pg_temp.cpea_is_paid(pupil) then raise exception 'revocation';end if;
 insert into pg_temp.mqc_teachers values(teacher);
 insert into pg_temp.mqc_classes values(class,teacher);
 insert into pg_temp.mqc_students values(pupil,class);
 insert into pg_temp.mqc_students select gen_random_uuid(),class from generate_series(1,34);
 perform pg_temp.mqc_activate_capture(teacher,'teacher','test3',5600);
 if not pg_temp.cpea_is_paid(pupil) then raise exception '35';end if;
 insert into pg_temp.mqc_students values(gen_random_uuid(),class);
 if pg_temp.cpea_is_paid(pupil) then raise exception '36';end if;
 insert into pg_temp.mqc_school_teacher_memberships values(teacher,school);
 insert into pg_temp.mqc_students select gen_random_uuid(),class from generate_series(1,364);
 perform pg_temp.mqc_activate_capture(school,'school','test4',18500);
 if not pg_temp.cpea_is_paid(pupil) or not pg_temp.cpea_is_paid(teacher) then raise exception '400';end if;
 insert into pg_temp.mqc_students values(gen_random_uuid(),class);
 if pg_temp.cpea_is_paid(pupil) then raise exception '401';end if;
end $tests$;
select 'membership tests passed' as result;
rollback;
