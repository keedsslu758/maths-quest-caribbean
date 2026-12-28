-- Read-only audit. Repeated templates and multi-part prompts need human review.
with bank as (
 select grade,num,item->>'standard' standard,item->>'bloom' level,
 item->>'stem' stem,item->>'answer' answer,item->>'rubric' rubric,
 item->>'picture' picture,item->'options' choices,
 regexp_replace(lower(trim(item->>'stem')),'[0-9]+([.][0-9]+)?','#','g') template
 from mqc_private.bloom_items
), checks as (
 select *, count(*) over(partition by grade,standard,level) as level_size,
 count(*) over(partition by grade,standard,template) as repetitions,
 count(*) over(partition by grade,stem,picture,choices) as copies
 from bank
), results as (
 select grade,standard,num,array_remove(array[
 case when copies>1 then 'duplicate' end,
 case when repetitions>1 then 'similar wording' end,
 case when level_size<>4 or level is null or level not in ('Remember','Understand','Apply','Analyse','Evaluate') then 'level balance' end,
 case when stem like '%?%?%' or picture like '%?%' then 'multi-part review' end,
 case when nullif(trim(answer),'') is null or nullif(trim(rubric),'') is null or nullif(trim(stem),'') is null then 'missing content' end,
 case when jsonb_array_length(choices)>0 and (select count(*) from jsonb_array_elements_text(choices) v where v=answer or lower(trim(regexp_replace(v,'^[A-Z][.)] +','')))=lower(trim(answer)))<>1 then 'check answer format' end,
 case when jsonb_array_length(choices)<>(select count(distinct lower(trim(regexp_replace(v,'^[A-Z][.)] +','')))) from jsonb_array_elements_text(choices) v) then 'duplicate options' end
 ],null) flags from checks
)
select grade,standard,num,flags from results where cardinality(flags)>0 order by grade,standard,num;
