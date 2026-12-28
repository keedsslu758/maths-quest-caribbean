-- A class sees only its combined progress for the current Saint Lucia week.
create or replace function public.mqc_weekly_journey() returns jsonb
language sql stable security definer set search_path='' as $$
 with period as (
   select date_trunc('week',now() at time zone 'America/St_Lucia') at time zone 'America/St_Lucia' as begins
 ), mine as (
   select class_id from public.mqc_students where id=auth.uid()
 ), members as (
   select s.id,s.enrolled_at from public.mqc_students s join mine m on s.class_id=m.class_id
 ), plays as (
   select a.student_id from public.mqc_activity a, period p
   where exists(select from members m where m.id=a.student_id and a.completed_at>=m.enrolled_at) and a.total>0 and a.completed_at between p.begins and now()
   union all
   select r.student_id from public.mqc_results r, period p
   where exists(select from members m where m.id=r.student_id and r.completed_at>=m.enrolled_at) and r.total>0 and r.completed_at between p.begins and now()
 ), counts as (select count(*) as size from members)
 select case when size>=2 then jsonb_build_object(
   'goal',2*size,'rounds',(select count(*) from plays),'begins',(select begins from period)
 ) else null end from counts;
$$;
revoke all on function public.mqc_weekly_journey() from public,anon;
grant execute on function public.mqc_weekly_journey() to authenticated;
