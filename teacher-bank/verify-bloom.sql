begin;
do $test$
declare
 teacher uuid; pupil uuid; other_teacher uuid; aid jsonb; data jsonb; cmd jsonb;
begin
 select c.teacher_id,s.id into strict teacher,pupil from public.mqc_classes c join public.mqc_students s on s.class_id=c.id limit 1;
 select teacher_id into strict other_teacher from public.mqc_classes where teacher_id<>teacher limit 1;
 perform set_config('request.jwt.claim.sub',teacher::text,true);
 data:=public.mqc_bloom('{"op":"preview","grade":"K"}');
 if jsonb_array_length(data)<>20 or not (data->0?'answer') then raise exception 'Preview failed';end if;
 aid:=public.mqc_bloom('{"op":"publish","grade":"K","title":"Rollback test","nums":[2,5]}');
 perform set_config('request.jwt.claim.sub',other_teacher::text,true);
 begin
 perform public.mqc_bloom(jsonb_build_object('op','open','id',aid));raise exception 'cross-class access';
 exception when others then if sqlerrm<>'Assignment unavailable' then raise;end if;end;
 perform set_config('request.jwt.claim.sub',pupil::text,true);
 if not exists(select from jsonb_array_elements(public.mqc_bloom('{"op":"list"}')) v where v->'id'=aid) then raise exception 'missing task';end if;
 foreach cmd in array array['{"op":"publish","grade":"K","title":"Denied","nums":[1]}'::jsonb,'{"op":"preview","grade":"K"}'::jsonb,jsonb_build_object('op','mark','score',2,'pupil',pupil)] loop
 begin
 perform public.mqc_bloom(cmd||jsonb_build_object('id',aid));raise exception 'Student privilege';
 exception when others then if sqlerrm<>'Action not allowed' then raise;end if;end;
 end loop;
 data:=public.mqc_bloom(jsonb_build_object('op','open','id',aid));
 if jsonb_array_length(data->'items')<>2 or exists(select from jsonb_array_elements(data->'items') q where q ?| array['answer','rubric']) then raise exception 'Wrong projection';end if;
 perform public.mqc_bloom(jsonb_build_object('op','save','id',aid,'responses',array['B. 5','']));
 perform public.mqc_bloom(jsonb_build_object('op','submit','id',aid,'responses',array['B. 5','Done']));
 begin
 perform public.mqc_bloom(jsonb_build_object('op','save','id',aid,'responses',array['','']));raise exception 'Unlocked submission';
 exception when others then if sqlerrm<>'Already submitted' then raise;end if;end;
 perform set_config('request.jwt.claim.sub',teacher::text,true);
 data:=public.mqc_bloom(jsonb_build_object('op','open','id',aid));
 if data->'work'->0->'responses'->>1 is distinct from 'Done' then raise exception 'Missing work';end if;
 perform public.mqc_bloom(jsonb_build_object('op','mark','id',aid,'pupil',pupil,'score',2,'feedback','Good'));
 perform set_config('request.jwt.claim.sub',pupil::text,true);
 if not exists(select from jsonb_array_elements(public.mqc_bloom('{"op":"list"}')) v where v->'id'=aid and v->>'score'='2' and v->>'feedback'='Good') then raise exception 'Missing feedback';end if;
end $test$;
rollback;
