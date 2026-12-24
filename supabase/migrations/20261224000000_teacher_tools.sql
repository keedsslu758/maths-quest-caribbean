-- Teacher tools: scheduling, groups, time and attempt limits, custom questions,
-- automatic and per-question marking, question analysis and class reports.
alter table mqc_private.bloom_tasks
 add column items jsonb,
 add column opens_at timestamptz,
 add column time_limit int check(time_limit between 1 and 180),
 add column attempts int not null default 1 check(attempts between 1 and 5),
 add column pupils uuid[];
alter table mqc_private.bloom_work
 add column marks jsonb,
 add column attempt int not null default 1,
 add column started_at timestamptz,
 add column history jsonb not null default '[]';

create table mqc_private.groups(
 id uuid primary key default gen_random_uuid(),
 class_id uuid not null references public.mqc_classes(id) on delete cascade,
 name text not null check(length(trim(name)) between 1 and 40),
 pupils uuid[] not null,
 unique(class_id,name));
alter table mqc_private.groups enable row level security;
revoke all on mqc_private.groups from public,anon,authenticated;

-- A number, fraction, mixed number, percentage or EC amount. Null when the text is not one.
create function mqc_private.parse_answer(raw text, out value numeric, out unit text)
language plpgsql immutable set search_path='' as $$
declare s text:=lower(btrim(coalesce(raw,''))); m text[];
begin
 s:=regexp_replace(s,'\.$','');
 s:=regexp_replace(s,'(\d)[ ,](?=\d{3}(\D|$))','\1','g');
 if s ~ '^(ec)?\s*\$' then unit:='$'; s:=regexp_replace(s,'^(ec)?\s*\$\s*',''); end if;
 m:=regexp_match(s,'^(.*\d)\s*(¢|%|°|cm|mm|km|kg|ml|m|g|l)$');
 if m is not null then
  if unit is not null then unit:=null; return; end if;
  s:=m[1]; unit:=m[2];
 end if;
 if s ~ '^-?\d{1,12}(\.\d{1,8})?$' then value:=s::numeric;
 elsif s ~ '^\d{1,9}/\d{1,9}$' then
  m:=regexp_match(s,'^(\d+)/(\d+)$');
  if m[2]::numeric<>0 then value:=m[1]::numeric/m[2]::numeric; end if;
 elsif s ~ '^\d{1,9}\s+\d{1,9}/\d{1,9}$' then
  m:=regexp_match(s,'^(\d+)\s+(\d+)/(\d+)$');
  if m[3]::numeric<>0 then value:=m[1]::numeric+m[2]::numeric/m[3]::numeric; end if;
 end if;
end $$;

create function mqc_private.answer_matches(given text, expected text, exact boolean)
returns boolean language plpgsql immutable set search_path='' as $$
declare g record; e record; a numeric; b numeric;
 tidy text:=lower(regexp_replace(btrim(coalesce(given,'')),'\s+',' ','g'));
 want text:=lower(regexp_replace(btrim(coalesce(expected,'')),'\s+',' ','g'));
begin
 if tidy='' then return false; end if;
 if tidy=want then return true; end if;
 if exact then return false; end if;
 select * into g from mqc_private.parse_answer(given);
 select * into e from mqc_private.parse_answer(expected);
 if g.value is null or e.value is null then return false; end if;
 a:=g.value; b:=e.value;
 if g.unit is not null and g.unit is distinct from e.unit then
  -- Allow 100¢ for $1, and 50% for one half.
  if g.unit='¢' and e.unit='$' then a:=a/100;
  elsif g.unit='$' and e.unit='¢' then a:=a*100;
  elsif g.unit='%' and e.unit is null then a:=a/100;
  else return false; end if;
 end if;
 return round(a,8)=round(b,8);
end $$;

-- Auto: multiple choice, or a single numeric answer to a question that asks for nothing open.
create function mqc_private.prepare_item(item jsonb) returns jsonb
language plpgsql immutable set search_path='' as $$
declare stem text:=lower(coalesce(item->>'stem','')); mode text:=item->>'marking'; v record;
begin
 select * into v from mqc_private.parse_answer(item->>'answer');
 if mode is null then
  mode:=case
   when item ? 'parts' then 'auto'
   when stem ~ '\m(draw|show|explain|why|how do you know|possible|estimate|measure|make|another|second way|model|act|say|point)\M' then 'manual'
   when jsonb_array_length(coalesce(item->'options','[]'))>0 and exists(select from jsonb_array_elements_text(item->'options') o where o=item->>'answer') then 'auto'
   when v.value is not null then 'auto'
   else 'manual' end;
 end if;
 return item || jsonb_build_object('marking',mode,
  'marks',coalesce((item->>'marks')::int,1),
  'exact',coalesce((item->>'exact')::boolean, stem ~ '(simplest|lowest terms|as a (decimal|fraction|percent))'));
end $$;

-- Marks per question: a number when marked automatically, null when the teacher must mark it.
create function mqc_private.auto_marks(items jsonb, responses jsonb) returns jsonb
language plpgsql immutable set search_path='' as $$
declare out jsonb:='[]'; item jsonb; part jsonb; r jsonb; i int; j int; got int;
begin
 for i in 0..jsonb_array_length(items)-1 loop
  item:=items->i; r:=responses->i;
  if item->>'marking'<>'auto' then
   out:=out||'null'::jsonb;
  elsif item ? 'parts' then
   got:=0; j:=0;
   for part in select * from jsonb_array_elements(item->'parts') loop
    if jsonb_typeof(r)='array' and mqc_private.answer_matches(r->>j,part->>'answer',false) then got:=got+(part->>'marks')::int; end if;
    j:=j+1;
   end loop;
   out:=out||to_jsonb(got);
  else
   got:=case when mqc_private.answer_matches(r#>>'{}',item->>'answer',(item->>'exact')::boolean)
     or exists(select from jsonb_array_elements_text(coalesce(item->'accept','[]')) x where mqc_private.answer_matches(r#>>'{}',x,(item->>'exact')::boolean))
     then (item->>'marks')::int else 0 end;
   out:=out||to_jsonb(got);
  end if;
 end loop;
 return out;
end $$;

create function mqc_private.task_items(t mqc_private.bloom_tasks) returns jsonb
language sql stable set search_path='' as $$
 select coalesce(t.items,(select jsonb_agg(mqc_private.prepare_item(item) order by num)
  from mqc_private.bloom_items where grade=t.grade and num=any(t.nums)))
$$;

-- What a pupil may see: never answers, accepted answers or rubrics.
create function mqc_private.pupil_items(items jsonb) returns jsonb
language sql immutable set search_path='' as $$
 select coalesce(jsonb_agg((v - array['answer','rubric','accept','exact','parts']) ||
   case when v ? 'parts' then jsonb_build_object('parts',(select jsonb_agg(p-'answer' order by n) from jsonb_array_elements(v->'parts') with ordinality x(p,n))) else '{}' end
   order by ord),'[]')
 from jsonb_array_elements(items) with ordinality a(v,ord)
$$;

create function mqc_private.custom_item(q jsonb, num int) returns jsonb
language plpgsql immutable set search_path='' as $$
declare stem text:=btrim(coalesce(q->>'stem','')); opts jsonb:=coalesce(q->'options','[]'); parts jsonb:=q->'parts';
 mode text:=coalesce(q->>'marking','auto'); marks int:=coalesce((q->>'marks')::int,1); item jsonb;
begin
 if length(stem) not between 1 and 500 or mode not in ('auto','manual') or marks not between 1 and 10
   or jsonb_typeof(opts)<>'array' or jsonb_array_length(opts)>6 or length(q::text)>4000 then
  raise exception 'Check question %: text and 1 to 10 marks are required',num;
 end if;
 if parts is not null then
  if jsonb_typeof(parts)<>'array' or jsonb_array_length(parts) not between 2 and 5 or exists(select from jsonb_array_elements(parts) p
     where btrim(coalesce(p->>'prompt',''))='' or btrim(coalesce(p->>'answer',''))='' or coalesce((p->>'marks')::int,0) not between 1 and 10) then
   raise exception 'Check question %: each step needs a prompt, answer and marks',num;
  end if;
  mode:='auto'; marks:=(select sum((p->>'marks')::int) from jsonb_array_elements(parts) p);
 elsif mode='auto' and btrim(coalesce(q->>'answer',''))='' then
  raise exception 'Check question %: add the answer',num;
 elsif mode='manual' and btrim(coalesce(q->>'rubric',''))='' then
  raise exception 'Check question %: add a marking guide',num;
 end if;
 item:=jsonb_build_object('num',num,'stem',stem,'picture','','options',opts,'answer',coalesce(q->>'answer',''),
  'rubric',coalesce(q->>'rubric',''),'accept',coalesce(q->'accept','[]'),'bloom',coalesce(q->>'bloom',''),
  'standard',coalesce(q->>'standard',''),'marking',mode,'marks',marks,'exact',false,'custom',true);
 if parts is not null then item:=item||jsonb_build_object('parts',parts); end if;
 return item;
end $$;

revoke all on function mqc_private.parse_answer(text), mqc_private.answer_matches(text,text,boolean), mqc_private.prepare_item(jsonb),
 mqc_private.auto_marks(jsonb,jsonb), mqc_private.task_items(mqc_private.bloom_tasks), mqc_private.pupil_items(jsonb), mqc_private.custom_item(jsonb,int)
 from public,anon,authenticated;

create or replace function public.mqc_bloom(req jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); c uuid; teach boolean; op text:=req->>'op'; g text:=req->>'grade';
 a mqc_private.bloom_tasks%rowtype; w mqc_private.bloom_work%rowtype;
 ns int[]; resp jsonb:=req->'responses'; its jsonb; mk jsonb; q jsonb; points int; n int; i int;
 targets uuid[]; late boolean:=false; timed_out boolean:=false;
begin
 select t.id into c from public.mqc_classes t join public.mqc_teachers p on p.id=t.teacher_id where p.id=u;
 teach:=c is not null;
 if not teach then select class_id into c from public.mqc_students where id=u; end if;
 if c is null then raise exception 'Class account required'; end if;

 if op='list' then
  return coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'title',t.title,'grade',t.grade,'due',t.due,
   'total',jsonb_array_length(mqc_private.task_items(t)),
   'marks',(select sum((x->>'marks')::int) from jsonb_array_elements(mqc_private.task_items(t)) x),
   'opens_at',t.opens_at,'time_limit',t.time_limit,'attempts',t.attempts,
   'group_size',cardinality(t.pupils),'attempt',k.attempt,
   'submitted',k.submitted,'score',k.score,'feedback',k.feedback,
   'count',case when teach then (select count(*) from mqc_private.bloom_work z join public.mqc_students s on s.id=z.pupil where z.task_id=t.id and z.submitted and s.class_id=c) end) order by t.created_at desc)
   from mqc_private.bloom_tasks t left join mqc_private.bloom_work k on k.task_id=t.id and k.pupil=u
   where t.class_id=c and (teach or ((t.pupils is null or u=any(t.pupils)) and (t.opens_at is null or t.opens_at<=now())))),'[]');
 end if;

 if teach and op='catalogue' then
  return coalesce((select jsonb_agg(jsonb_build_object('code',code,'description',description) order by first_num) from
   (select item->>'standard' code,max(item->>'description') description,min(num) first_num from mqc_private.bloom_items where grade=g group by 1 having count(*)=20) sets),'[]');
 end if;
 if teach and op='preview' then
  return (select jsonb_agg(mqc_private.prepare_item(item) order by num) from mqc_private.bloom_items where grade=g and (case when req->>'standard' is null then num<=20 else item->>'standard'=req->>'standard' end));
 end if;

 if teach and op='groups' then
  return coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name,'pupils',pupils) order by name) from mqc_private.groups where class_id=c),'[]');
 end if;
 if teach and op='group_save' then
  select array_agg(s.id) into targets from public.mqc_students s where s.class_id=c and s.id::text in (select jsonb_array_elements_text(req->'pupils'));
  if targets is null then raise exception 'Choose at least one pupil'; end if;
  insert into mqc_private.groups(class_id,name,pupils) values(c,btrim(req->>'name'),targets)
   on conflict(class_id,name) do update set pupils=excluded.pupils;
  return 'true';
 end if;
 if teach and op='group_delete' then
  delete from mqc_private.groups where class_id=c and id=(req->>'id')::uuid;
  return 'true';
 end if;

 if teach and op in ('publish','duplicate') then
  if nullif(req->>'group','') is not null then
   select pupils into targets from mqc_private.groups where class_id=c and id=(req->>'group')::uuid;
   if targets is null then raise exception 'Group unavailable'; end if;
  end if;
  if op='duplicate' then
   select * into a from mqc_private.bloom_tasks where class_id=c and id=(req->>'id')::uuid;
   if not found then raise exception 'Assignment unavailable'; end if;
   insert into mqc_private.bloom_tasks(class_id,title,grade,nums,items,due,opens_at,time_limit,attempts,pupils)
    values(c,btrim(coalesce(nullif(req->>'title',''),left(a.title,73)||' (copy)')),a.grade,a.nums,mqc_private.task_items(a),
     (req->>'due')::date,(req->>'opens_at')::timestamptz,a.time_limit,a.attempts,targets) returning id into a.id;
   return to_jsonb(a.id);
  end if;
  select array_agg(distinct value::int order by value::int) into ns from jsonb_array_elements_text(coalesce(req->'nums','[]'));
  ns:=coalesce(ns,'{}');
  n:=jsonb_array_length(coalesce(req->'custom','[]'));
  if cardinality(ns)+n=0 or cardinality(ns)<>(select count(*) from mqc_private.bloom_items where grade=g and num=any(ns))
    or g is null or g not in ('K','1','2','3','4','5','6') then raise exception 'Select valid questions'; end if;
  if cardinality(ns)+n>40 then raise exception 'Use at most 40 questions'; end if;
  if cardinality(ns)>20 or (cardinality(ns)>0 and ns[cardinality(ns)]>20 and ((req->'reviewed') is distinct from 'true'::jsonb or exists(select from mqc_private.bloom_items where grade=g and num=any(ns) and item->>'standard' is distinct from req->>'standard'))) then raise exception 'Review one standard before assigning'; end if;
  -- Teachers may change how each bank question is marked and how much it is worth.
  select coalesce(jsonb_agg(mqc_private.prepare_item(item ||
     case when (req->'settings'->(num::text))->>'marking' in ('auto','manual') then jsonb_build_object('marking',req->'settings'->(num::text)->>'marking') else '{}' end ||
     case when ((req->'settings'->(num::text))->>'marks')::int between 1 and 10 then jsonb_build_object('marks',(req->'settings'->(num::text)->>'marks')::int) else '{}' end)
    order by num),'[]') into its from mqc_private.bloom_items where grade=g and num=any(ns);
  i:=0;
  for q in select * from jsonb_array_elements(coalesce(req->'custom','[]')) loop
   i:=i+1;
   its:=its||jsonb_build_array(mqc_private.custom_item(q,jsonb_array_length(its)+1));
  end loop;
  -- Number questions 1..n so pupils and teachers see the same order.
  select jsonb_agg(v||jsonb_build_object('num',ord) order by ord) into its from jsonb_array_elements(its) with ordinality x(v,ord);
  insert into mqc_private.bloom_tasks(class_id,title,grade,nums,items,due,opens_at,time_limit,attempts,pupils)
   values(c,btrim(req->>'title'),g,ns,its,(req->>'due')::date,(req->>'opens_at')::timestamptz,
    nullif(req->>'time_limit','')::int,coalesce(nullif(req->>'attempts','')::int,1),targets) returning id into a.id;
  return to_jsonb(a.id);
 end if;

 if teach and op='report' then
  -- One row per pupil, assignment and question that has a mark.
  return coalesce((select jsonb_agg(jsonb_build_object('pupil',k.pupil,'task',t.id,'title',t.title,'grade',t.grade,
     'standard',x.item->>'standard','stem',x.item->>'stem','answer',x.item->>'answer','response',k.responses->((x.ord-1)::int),
     'mark',(k.marks->>((x.ord-1)::int))::int,'marks',(x.item->>'marks')::int) order by t.created_at,x.ord)
   from mqc_private.bloom_tasks t join mqc_private.bloom_work k on k.task_id=t.id and k.submitted
   join public.mqc_students s on s.id=k.pupil and s.class_id=c
   cross join lateral jsonb_array_elements(mqc_private.task_items(t)) with ordinality x(item,ord)
   where t.class_id=c),'[]');
 end if;
 if teach and op='coverage' then
  return coalesce((select jsonb_agg(to_jsonb(v)) from (
    select t.grade, x->>'standard' standard, count(distinct t.id) assignments, count(*) questions,
     count(distinct t.id) filter(where exists(select from mqc_private.bloom_work k where k.task_id=t.id and k.submitted)) assessed
    from mqc_private.bloom_tasks t cross join lateral jsonb_array_elements(mqc_private.task_items(t)) x
    where t.class_id=c and coalesce(x->>'standard','')<>'' group by 1,2 order by 1,2) v),'[]');
 end if;

 select * into a from mqc_private.bloom_tasks where class_id=c and id=(req->>'id')::uuid;
 if not found or (not teach and ((a.pupils is not null and not u=any(a.pupils)) or a.opens_at>now())) then
  raise exception 'Assignment unavailable';
 end if;
 its:=mqc_private.task_items(a);
 if not teach then
  select * into w from mqc_private.bloom_work where task_id=a.id and pupil=u for update;
 end if;

 if op='open' then
  if teach then
   return jsonb_build_object('items',its,'work',(select coalesce(jsonb_agg((to_jsonb(k)-'history')||jsonb_build_object('name',s.display_name)),'[]')
     from mqc_private.bloom_work k join public.mqc_students s on s.id=k.pupil where k.task_id=a.id and k.submitted and s.class_id=c));
  end if;
  -- Timed questions stay hidden until the pupil starts the clock.
  if a.time_limit is not null and w.started_at is null and not coalesce(w.submitted,false) then
   return jsonb_build_object('items','[]'::jsonb,'needs_start',true,'time_limit',a.time_limit,'total',jsonb_array_length(its));
  end if;
  return jsonb_build_object('items',mqc_private.pupil_items(its),
   'work',case when w.pupil is null then null else to_jsonb(w)-'history'-'marks' end,
   'attempts',a.attempts,
   'seconds_left',case when a.time_limit is not null and not coalesce(w.submitted,false) then greatest(0,ceil(extract(epoch from w.started_at+make_interval(mins=>a.time_limit)-now())))::int end);
 end if;

 if not teach and op='start' then
  insert into mqc_private.bloom_work as k(task_id,pupil,responses,submitted,started_at)
   values(a.id,u,(select jsonb_agg(''::text) from jsonb_array_elements(its)),false,now())
   on conflict(task_id,pupil) do update set started_at=coalesce(k.started_at,now()) where not k.submitted;
  return 'true';
 end if;

 if not teach and op in ('save','submit') then
  if w.submitted then raise exception 'Already submitted'; end if;
  if a.time_limit is not null then
   if w.started_at is null then raise exception 'Start the timed assignment first'; end if;
   timed_out:=now()>=w.started_at+make_interval(mins=>a.time_limit)-interval '10 seconds';
   late:=now()>w.started_at+make_interval(mins=>a.time_limit)+interval '60 seconds';
  end if;
  if late then
   if op='save' then raise exception 'Time is up'; end if;
   resp:=w.responses; -- keep what was saved before time ran out
  elsif jsonb_typeof(resp) is distinct from 'array' or jsonb_array_length(resp)<>jsonb_array_length(its) or length(resp::text)>100000
    or exists(select from jsonb_array_elements(resp) v where jsonb_typeof(v) not in ('string','array') or length(v::text)>2100) then
   raise exception 'Complete every answer before submitting';
  elsif op='submit' and not timed_out and exists(select from jsonb_array_elements(resp) v
     where (jsonb_typeof(v)='string' and (v#>>'{}') !~ '[^[:space:]]')
        or (jsonb_typeof(v)='array' and (jsonb_array_length(v)=0 or exists(select from jsonb_array_elements_text(v) p where p !~ '[^[:space:]]')))) then
   raise exception 'Complete every answer before submitting';
  end if;
  mk:=null; points:=null;
  if op='submit' then
   mk:=mqc_private.auto_marks(its,resp);
   if not exists(select from jsonb_array_elements(mk) v where v='null'::jsonb) then
    select sum(v::text::int) into points from jsonb_array_elements(mk) v;
   end if;
  end if;
  insert into mqc_private.bloom_work as k(task_id,pupil,responses,submitted,marks,score)
   values(a.id,u,resp,op='submit',mk,points)
   on conflict(task_id,pupil) do update set responses=excluded.responses,submitted=excluded.submitted,marks=excluded.marks,score=excluded.score,feedback=null
   where not k.submitted;
  if not found then raise exception 'Already submitted'; end if;
  return jsonb_build_object('score',points,'submitted',op='submit');
 end if;

 if not teach and op='retry' then
  if w.pupil is null or not w.submitted or w.attempt>=a.attempts then raise exception 'No attempts left'; end if;
  update mqc_private.bloom_work set history=history||jsonb_build_array(jsonb_build_object('attempt',w.attempt,'responses',w.responses,'score',w.score,'feedback',w.feedback)),
   attempt=attempt+1,submitted=false,started_at=null,marks=null,score=null,feedback=null,
   responses=(select jsonb_agg(''::text) from jsonb_array_elements(its)) where task_id=a.id and pupil=u;
  return 'true';
 end if;

 if teach and op='mark' then
  select * into w from mqc_private.bloom_work k where task_id=a.id and pupil=(req->>'pupil')::uuid and submitted
   and exists(select from public.mqc_students s where s.id=k.pupil and s.class_id=c) for update;
  if not found then raise exception 'Submission unavailable'; end if;
  if length(req->>'feedback')>2000 then raise exception 'Invalid mark'; end if;
  select sum((x->>'marks')::int) into n from jsonb_array_elements(its) x;
  mk:=req->'marks';
  if mk is not null then
   if jsonb_typeof(mk) is distinct from 'array' or jsonb_array_length(mk)<>jsonb_array_length(its)
     or exists(select from jsonb_array_elements(mk) with ordinality m(v,ord) join jsonb_array_elements(its) with ordinality q2(item,ord2) on ord=ord2
       where jsonb_typeof(v)<>'number' or (v::text)::numeric<>floor((v::text)::numeric) or (v::text)::numeric<0 or (v::text)::numeric>(item->>'marks')::int) then
    raise exception 'Invalid mark';
   end if;
   select sum(v::text::numeric)::int into points from jsonb_array_elements(mk) v;
  else
   points:=(req->>'score')::int;
   if points is null or points not between 0 and n then raise exception 'Invalid mark'; end if;
  end if;
  update mqc_private.bloom_work set score=points,marks=coalesce(mk,marks),feedback=req->>'feedback' where task_id=a.id and pupil=w.pupil;
  return 'true';
 end if;
 raise exception 'Action not allowed';
end $$;
revoke all on function public.mqc_bloom(jsonb) from public,anon,authenticated;
grant execute on function public.mqc_bloom(jsonb) to authenticated;
