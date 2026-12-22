create table public.mqc_assignments(
 id uuid primary key default gen_random_uuid(),class_id uuid not null references public.mqc_classes on delete cascade,
 title text not null check(length(trim(title)) between 1 and 80),grade text not null,strand text not null,substrand text not null default '',
 mode text not null check(mode in ('game','test')),due date,created_at timestamptz not null default now());
create index on public.mqc_assignments(class_id,created_at);
alter table public.mqc_assignments enable row level security;
revoke all on public.mqc_assignments from anon,authenticated,public;

create function public.mqc_classwork(task jsonb default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();cid uuid;teacher boolean;
begin
 select id into cid from public.mqc_classes where teacher_id=uid;
 teacher:=cid is not null;
 if not teacher then select class_id into cid from public.mqc_students where id=uid;end if;
 if cid is null then return '[]';end if;
 if task is not null then
 if not teacher or task->>'substrand'='all' or not exists(select 1 from mqc_private.review_keys where
 split_part(question_id,':',1)=task->>'grade' and split_part(question_id,':',2)=task->>'strand' and
 split_part(question_id,':',3)=coalesce(nullif(task->>'substrand',''),'all')) then raise exception 'Invalid assignment';end if;
 insert into public.mqc_assignments(class_id,title,grade,strand,substrand,mode,due)
 values(cid,task->>'title',task->>'grade',task->>'strand',task->>'substrand',task->>'mode',(task->>'due')::date);
 end if;
 return coalesce((select jsonb_agg(to_jsonb(a)||jsonb_build_object('completed',(
 select count(distinct r.student_id) from public.mqc_results r join public.mqc_students s on s.id=r.student_id
 where s.class_id=cid and (teacher or s.id=uid) and r.completed_at>=a.created_at and r.grade=a.grade and r.strand=a.strand and r.mode=a.mode and r.substrand=a.substrand
 )) order by a.created_at desc) from public.mqc_assignments a where a.class_id=cid),'[]');
end$$;

create function public.mqc_school_panel(change text default '', member uuid default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();seats integer;
begin
 if not exists(select 1 from public.mqc_subscriptions where account_id=uid and plan_code='school' and status='active' and now() between starts_at and ends_at) then return null;end if;
 if change in ('link','unlink') then
 lock table public.mqc_school_teacher_memberships in share row exclusive mode;
 if change='link' then
 if member=uid or not exists(select 1 from public.mqc_teachers where id=member) or exists(select 1 from public.mqc_school_teacher_memberships where teacher_id=member) then raise exception 'Teacher unavailable';end if;
 insert into public.mqc_school_teacher_memberships(school_owner_id,teacher_id) values(uid,member);
 else delete from public.mqc_school_teacher_memberships where school_owner_id=uid and teacher_id=member; end if;
 end if;
 select count(*) into seats from public.mqc_students s join public.mqc_classes c on c.id=s.class_id where c.teacher_id=uid or c.teacher_id in(select teacher_id from public.mqc_school_teacher_memberships where school_owner_id=uid);
 if seats>400 and change='link' then raise exception 'School seat limit exceeded';end if;
 return jsonb_build_object('seats',seats,'teachers',(select jsonb_agg(teacher_id) from public.mqc_school_teacher_memberships where school_owner_id=uid));
end$$;

create function public.mqc_retention(confirmation text default '') returns jsonb language plpgsql security definer set search_path='' as $$
declare cutoff timestamptz:=now()-interval '12 months';n bigint;
begin
 if mqc_private.console_allowed() is not true then raise exception 'Administrator required';end if;
 select (select count(*) from public.mqc_activity where completed_at<cutoff)+(select count(*) from public.mqc_results where completed_at<cutoff)+(select count(*) from public.mqc_cpea_results where completed_at<cutoff) into n;
 if confirmation='PURGE '||n then
 delete from public.mqc_activity where completed_at<cutoff;
 delete from public.mqc_results where completed_at<cutoff;
 delete from public.mqc_cpea_results where completed_at<cutoff;
 elsif confirmation<>'' then raise exception 'Count changed. Preview again.';end if;
 return jsonb_build_object('count',n,'cutoff',cutoff);
end$$;
revoke execute on function public.mqc_retention(text),public.mqc_classwork(jsonb),public.mqc_school_panel(text,uuid) from public,anon;
grant execute on function public.mqc_retention(text),public.mqc_classwork(jsonb),public.mqc_school_panel(text,uuid) to authenticated;
create function public.mqc_clear_activity(confirmation text) returns void language plpgsql security definer set search_path='' as $$
begin
 if confirmation is distinct from 'CLEAR MY PRACTICE' or auth.uid() is null then raise exception 'Confirmation required';end if;
 delete from public.mqc_activity where student_id=auth.uid();
end$$;
revoke execute on function public.mqc_clear_activity(text) from public,anon;
grant execute on function public.mqc_clear_activity(text) to authenticated;
