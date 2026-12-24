alter table public.mqc_cpea_results add column practice_mode text default 'Practice', add column revision_topics text[] default '{}';
CREATE OR REPLACE FUNCTION public.mqc_cpea_submit(p_strand text, p_answers jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_uid uuid:=auth.uid();v_total int;v_unique int;v_matches int;v_correct int;v_class uuid;v_id uuid;
begin
 if v_uid is null then raise exception 'Please sign in to save CPEA Practice results';end if;
 if not (mqc_private.cpea_pilot_enabled() or mqc_private.cpea_is_paid(v_uid)) then
  raise exception 'Active paid membership required';
 end if;
 if p_strand not in ('number','measurement','geometry','data','all') then raise exception 'Invalid strand';end if;
 if jsonb_typeof(p_answers) is distinct from 'array' then raise exception 'Invalid answer list';end if;
 v_total:=jsonb_array_length(p_answers);
 if v_total not between 1 and 500 then raise exception 'Invalid number of answers';end if;
 if exists(select 1 from jsonb_array_elements(p_answers) a
    where jsonb_typeof(a->'id') is distinct from 'string'
      or jsonb_typeof(a->'choice') is distinct from 'number'
      or (a->>'choice') not in ('-1','0','1','2','3')) then raise exception 'Invalid answer format';end if;
 select count(distinct a->>'id') into v_unique from jsonb_array_elements(p_answers) a;
 if v_unique<>v_total then raise exception 'Duplicate question IDs';end if;
 select count(*),coalesce(sum(case when (a->>'choice')::int=q.answer then 1 else 0 end),0)
 into v_matches,v_correct
 from jsonb_array_elements(p_answers) a
 join mqc_private.cpea_questions q on q.id=a->>'id'
 where (p_strand='all' or q.strand=p_strand) and (a->>'choice')::int < jsonb_array_length(q.options::jsonb);
 if v_matches<>v_total then raise exception 'Question list is not valid for this strand';end if;
 select class_id into v_class from public.mqc_students where id=v_uid;
 insert into public.mqc_cpea_results(student_id,class_id,strand,correct,total,practice_mode,revision_topics)
 values(v_uid,v_class,p_strand,v_correct,v_total,
 case p_answers->0->>'mode' when 'mock' then 'Mock' when 'timed' then 'Timed' else 'Practice' end,
 array(select distinct q.topic from jsonb_array_elements(p_answers) a
 join mqc_private.cpea_questions q on q.id=a->>'id'
 where (a->>'choice')::int<>q.answer order by q.topic)) returning id into v_id;
 return jsonb_build_object('id',v_id,'correct',v_correct,'total',v_total,'percent',round(v_correct*100.0/v_total));
end $function$
;

