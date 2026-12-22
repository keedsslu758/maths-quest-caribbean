CREATE OR REPLACE FUNCTION mqc_private.grade_round(p_grade text, p_strand text, p_substrand text, p_mode text, p_answers jsonb)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_uid uuid:=auth.uid(); v_matches int; v_unique int; v_correct int;
v_expected int;v_sub text:=coalesce(p_substrand,''); v_topic text;
v_total constant int:=20;v_bloom jsonb;
begin
 if v_uid is null or not exists(select 1 from public.mqc_students where id=v_uid) then raise exception 'Student account required'; end if;
 if p_grade is null or p_strand is null or p_mode is null or v_sub='all' or p_grade not in ('K','1','2','3','4','5','6') or p_strand not in ('number','measurement','geometry','data') or p_mode not in ('game','test') then raise exception 'Invalid assessment metadata'; end if;
 if jsonb_typeof(p_answers) is distinct from 'array' then raise exception 'Answers must be a list'; end if;
 if jsonb_array_length(p_answers)<>v_total then raise exception 'Twenty answers required'; end if;
 if exists(select 1 from jsonb_array_elements(p_answers) a where jsonb_typeof(a->'id') is distinct from 'string' or jsonb_typeof(a->'choice') is distinct from 'number' or (a->>'choice') not in ('0','1','2')) then raise exception 'Invalid answer data'; end if;
 select count(*),count(distinct a->>'id') into v_matches,v_unique from jsonb_array_elements(p_answers) a;
 if v_matches<>v_total or v_unique<>v_total then raise exception 'Duplicate or missing answers'; end if;
 select count(*) into v_expected from mqc_private.review_keys
 where split_part(question_id,':',1)=p_grade and split_part(question_id,':',2)=p_strand and split_part(question_id,':',3)=coalesce(nullif(v_sub,''),'all') and form=case when p_mode='test' then 1 else 0 end;
 if v_expected<>v_total then raise exception 'Assessment is not configured for twenty questions'; end if;
 select count(*),coalesce(sum((k.answer=(a->>'choice')::int)::int),0)
 into v_matches,v_correct
 from jsonb_array_elements(p_answers) a
 join mqc_private.review_keys k on k.question_id=a->>'id'
 where split_part(k.question_id,':',1)=p_grade and split_part(k.question_id,':',2)=p_strand and split_part(k.question_id,':',3)=coalesce(nullif(v_sub,''),'all') and k.form=case when p_mode='test' then 1 else 0 end;
 if v_matches<>v_total then raise exception 'Question set does not match selected assessment'; end if;
 select coalesce(jsonb_object_agg(bloom_level,number_correct),'{}'::jsonb) into v_bloom from(
 select k.bloom_level,coalesce(sum((k.answer=(a->>'choice')::int)::int),0)::int number_correct
 from jsonb_array_elements(p_answers) a join mqc_private.review_keys k on k.question_id=a->>'id'
 where split_part(k.question_id,':',1)=p_grade and split_part(k.question_id,':',2)=p_strand and split_part(k.question_id,':',3)=coalesce(nullif(v_sub,''),'all') and k.form=case when p_mode='test' then 1 else 0 end
 group by k.bloom_level
 ) levels;
 v_topic:=case p_strand when 'number' then 'Number Sense' when 'measurement' then 'Understanding Measurement' when 'geometry' then 'Geometric Thinking' else 'Data Handling' end;
 if v_sub<>'' then v_topic:=v_topic||' / '||v_sub; end if;
 insert into public.mqc_results(student_id,grade,strand,substrand,topic,mode,correct,total,bloom_scores)
 values(v_uid,p_grade,p_strand,v_sub,v_topic,p_mode,v_correct,v_total,v_bloom);
 return v_correct;
end $function$
;
create or replace function public.mqc_submit_formal(p_grade text,p_strand text,p_substrand text,p_answers jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare score int; feedback jsonb;
begin
 score:=mqc_private.grade_round(p_grade,p_strand,p_substrand,'test',p_answers);
 select jsonb_agg(jsonb_build_object('right',k.answer=(a->>'choice')::int,'why',k.explanation) order by ord)
 into feedback from jsonb_array_elements(p_answers) with ordinality arr(a,ord)
 join mqc_private.review_keys k on k.question_id=a->>'id' and k.form=1;
 return jsonb_build_object('correct',score,'feedback',feedback);
end $$;
revoke all on function public.mqc_submit_formal(text,text,text,jsonb) from public,anon;
grant execute on function public.mqc_submit_formal(text,text,text,jsonb) to authenticated;
create or replace function public.mqc_teacher_approved() returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from mqc_private.pilot_teacher_approvals where teacher_id=auth.uid())
$$;
revoke all on function public.mqc_teacher_approved() from public,anon;
grant execute on function public.mqc_teacher_approved() to authenticated;
