alter table mqc_private.bloom_items drop constraint bloom_items_num_check, add constraint bloom_items_num_check check(num between 1 and 2000);
CREATE OR REPLACE FUNCTION public.mqc_bloom(req jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 u uuid:=auth.uid(); c uuid; teach boolean; op text:=req->>'op'; g text:=req->>'grade';
 a mqc_private.bloom_tasks%rowtype; ns int[]; resp jsonb:=req->'responses'; points int;
begin
 select t.id into c from public.mqc_classes t join public.mqc_teachers p on p.id=t.teacher_id where p.id=u;
 teach:=c is not null;
 if not teach then select class_id into c from public.mqc_students where id=u; end if;
 if c is null then raise exception 'Class account required'; end if;
 if op='list' then
  return coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'title',t.title,'grade',t.grade,'due',t.due,'total',cardinality(t.nums),
   'submitted',w.submitted,'score',w.score,'feedback',w.feedback,
   'count',case when teach then (select count(*) from mqc_private.bloom_work z join public.mqc_students s on s.id=z.pupil where z.task_id=t.id and z.submitted and s.class_id=c) end) order by t.created_at desc)
   from mqc_private.bloom_tasks t left join mqc_private.bloom_work w on w.task_id=t.id and w.pupil=u where t.class_id=c),'[]');
 end if;
 if teach and op='catalogue' then
  return coalesce((select jsonb_agg(jsonb_build_object('code',code,'description',description) order by first_num) from
   (select item->>'standard' code,max(item->>'description') description,min(num) first_num from mqc_private.bloom_items where grade=g group by 1 having count(*)=20) sets),'[]');
 end if;
 if teach and op='preview' then
  return (select jsonb_agg(item order by num) from mqc_private.bloom_items where grade=g and (case when req->>'standard' is null then num<=20 else item->>'standard'=req->>'standard' end));
 end if;
 if teach and op='publish' then
  select array_agg(distinct value::int order by value::int) into ns from jsonb_array_elements_text(req->'nums');
  if coalesce(cardinality(ns),0)=0 or cardinality(ns)<>(select count(*) from mqc_private.bloom_items where grade=g and num=any(ns)) then raise exception 'Select valid questions'; end if;
  if cardinality(ns)>20 or (ns[array_length(ns,1)]>20 and ((req->'reviewed') is distinct from 'true'::jsonb or exists(select from mqc_private.bloom_items where grade=g and num=any(ns) and item->>'standard' is distinct from req->>'standard'))) then raise exception 'Review one standard before assigning'; end if;
  insert into mqc_private.bloom_tasks(class_id,title,grade,nums,due) values(c,trim(req->>'title'),g,ns,(req->>'due')::date) returning * into a;
  return to_jsonb(a.id);
 end if;
 select * into a from mqc_private.bloom_tasks where class_id=c and id=(req->>'id')::uuid;
 if not found then raise exception 'Assignment unavailable'; end if;
 if op='open' then
  return jsonb_build_object('items',(select jsonb_agg(case when teach then item else item-'answer'-'rubric' end order by num)
   from mqc_private.bloom_items where grade=a.grade and num=any(a.nums)),
   'work',case when teach then (select coalesce(jsonb_agg(to_jsonb(w)||jsonb_build_object('name',s.display_name)),'[]') from mqc_private.bloom_work w join public.mqc_students s on s.id=w.pupil where w.task_id=a.id and w.submitted and s.class_id=c)
   else (select to_jsonb(w) from mqc_private.bloom_work w where w.task_id=a.id and w.pupil=u) end);
 end if;
 if not teach and op in ('save','submit') then
  if jsonb_typeof(resp) is distinct from 'array' or jsonb_array_length(resp)<>cardinality(a.nums)
    or exists(select from jsonb_array_elements(resp) v where jsonb_typeof(v)<>'string' or length(v#>>'{}')>2000 or (op='submit' and (v#>>'{}') !~ '[^[:space:]]')) then raise exception 'Complete every answer before submitting'; end if;
  insert into mqc_private.bloom_work as w(task_id,pupil,responses,submitted) values(a.id,u,resp,op='submit')
   on conflict(task_id,pupil) do update set responses=excluded.responses,submitted=excluded.submitted where not w.submitted;
  if not found then raise exception 'Already submitted'; end if;
  return 'true';
 end if;
 if teach and op='mark' then
  points:=(req->>'score')::int;
  if points is null or points not between 0 and cardinality(a.nums) or length(req->>'feedback')>2000 then raise exception 'Invalid mark'; end if;
  update mqc_private.bloom_work w set score=points,feedback=req->>'feedback' where task_id=a.id and pupil=(req->>'pupil')::uuid and submitted and exists(select from public.mqc_students s where s.id=w.pupil and s.class_id=c);
  if not found then raise exception 'Submission unavailable'; end if;
  return 'true';
 end if;
 raise exception 'Action not allowed';
end $function$
