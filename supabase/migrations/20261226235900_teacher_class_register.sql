alter table public.mqc_students alter column class_id drop not null,
 add column former_class uuid, add column enrolled_at timestamptz;
alter table public.mqc_students alter column enrolled_at set default now();

CREATE OR REPLACE FUNCTION mqc_private.join_student(p_name text, p_code text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 v_id uuid:=auth.uid();v_name text:=trim(p_name);v_code text:=upper(trim(p_code));
 v_class uuid;v_teacher uuid;v_school uuid;v_students int;
begin
 if v_id is null then raise exception 'Sign in first';end if;
 if v_name is null or char_length(v_name) not between 1 and 80 then raise exception 'Enter a name of 1-80 characters';end if;
 if v_code !~ '^[A-Z0-9]{6}$' then raise exception 'Enter a valid class code';end if;
 if exists(select 1 from public.mqc_teachers where id=v_id) then raise exception 'Teacher accounts cannot join as students';end if;
 select id,teacher_id into v_class,v_teacher from public.mqc_classes where code=v_code;
 if v_class is null then raise exception 'Class code not found';end if;

 if not exists(select 1 from public.mqc_students where id=v_id and class_id is not null) then
  -- Every teacher has at most 35 students during the free pilot and after it.
  -- Lock on teacher identity so simultaneous registrations cannot exceed the cap.
  perform pg_advisory_xact_lock(hashtext(v_teacher::text)::bigint);
  select count(*) into v_students from public.mqc_students st
  join public.mqc_classes cl on cl.id=st.class_id
  where cl.teacher_id=v_teacher;
  if v_students>=35 then
   raise exception 'This teacher account has reached its limit of 35 students';
  end if;

  -- Keep the 400-student institutional cap for active school subscriptions.
  select sm.school_owner_id into v_school
  from public.mqc_school_teacher_memberships sm
  join public.mqc_subscriptions sub on sub.account_id=sm.school_owner_id
  where sm.teacher_id=v_teacher and sub.plan_code='school' and sub.status='active'
    and now()>=sub.starts_at and now()<sub.ends_at
  limit 1;
  if v_school is not null then
    perform pg_advisory_xact_lock(hashtext(v_school::text)::bigint);
    select count(*) into v_students
    from public.mqc_students st
    join public.mqc_classes cl on cl.id=st.class_id
    join public.mqc_school_teacher_memberships mem on mem.teacher_id=cl.teacher_id
    where mem.school_owner_id=v_school;
    if v_students>=400 then raise exception 'School subscription has reached its limit of 400 students';end if;
  end if;
 end if;

 insert into public.mqc_students(id,display_name,class_id) values(v_id,v_name,v_class)
 on conflict(id) do update set display_name=excluded.display_name,
 class_id=excluded.class_id,former_class=null,
 enrolled_at=case when public.mqc_students.class_id is null then now() else public.mqc_students.enrolled_at end
 where public.mqc_students.class_id=excluded.class_id
 or (public.mqc_students.class_id is null and public.mqc_students.former_class=excluded.class_id);
 if not found then raise exception 'Student account belongs to a different class';end if;
 return v_class;
end $function$
 ;

create function public.mqc_register_view(cid uuid, search_text text default '', reveal uuid default null, detach uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare answer jsonb;
begin
 if not public.mqc_teacher_approved() or public.mqc_teacher_paused()
 or not exists(select from public.mqc_classes where id=cid and teacher_id=auth.uid())
 then raise exception 'Approved class teacher required'; end if;
 if detach is not null then
  update public.mqc_students set former_class=cid,class_id=null,enrolled_at=null where id=detach and class_id=cid;
  if not found then raise exception 'Student is no longer enrolled';end if;
  return 'true';
 end if;
 select jsonb_build_object('total',count(*),'students',coalesce(jsonb_agg(jsonb_build_object(
 'id',s.id,'name',s.display_name,'email',case when reveal=s.id then u.email end,'joined',s.enrolled_at,
 'active',greatest((select max(completed_at) from public.mqc_results where student_id=s.id),
 (select max(completed_at) from public.mqc_activity where student_id=s.id),
 (select max(completed_at) from public.mqc_cpea_results where student_id=s.id)),
 'scores',(select jsonb_agg(jsonb_build_array(topic,correct,total,completed_at) order by completed_at desc)
 from public.mqc_results where student_id=s.id),
 'pending',array(
 select a.title from public.mqc_assignments a where a.class_id=cid and not exists(
 select from public.mqc_results r where r.student_id=s.id and r.completed_at>=a.created_at
 and r.grade=a.grade and r.strand=a.strand and r.mode=a.mode and r.substrand is not distinct from a.substrand)
 union all select t.title from mqc_private.bloom_tasks t where t.class_id=cid and not exists(
 select from mqc_private.bloom_work w where w.task_id=t.id and w.pupil=s.id and w.submitted))
 ) order by s.display_name,s.id) filter(where strpos(lower(s.display_name),lower(search_text))>0 or strpos(lower(u.email),lower(search_text))>0),'[]'))
 into answer from public.mqc_students s join auth.users u on u.id=s.id where s.class_id=cid;
 return answer;
end $$;
revoke all on function public.mqc_register_view(uuid,text,uuid,uuid) from public,anon;
grant execute on function public.mqc_register_view(uuid,text,uuid,uuid) to authenticated;