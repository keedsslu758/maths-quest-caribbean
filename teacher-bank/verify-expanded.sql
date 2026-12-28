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
 if jsonb_array_length(public.mqc_bloom('{"op":"catalogue","grade":"K"}'))<>57 then raise exception 'Catalogue failed';end if;
 data:=public.mqc_bloom('{"op":"preview","grade":"K","standard":"MT.K.DH.DC.1"}');
 if jsonb_array_length(data) is distinct from 20 or data->0->>'slot' is distinct from '21' then raise exception 'New preview failed';end if;
 begin
 perform public.mqc_bloom('{"op":"publish","grade":"K","title":"Denied","nums":[21]}');raise exception 'No review';
 exception when others then if sqlerrm<>'Review one standard before assigning' then raise;end if;end;
 aid:=public.mqc_bloom('{"op":"publish","grade":"K","title":"Rollback test","nums":[21,25],"standard":"MT.K.DH.DC.1","reviewed":true}');
 perform set_config('request.jwt.claim.sub',other_teacher::text,true);
 begin
 perform public.mqc_bloom(jsonb_build_object('op','open','id',aid));raise exception 'cross-class access';
 exception when others then if sqlerrm<>'Assignment unavailable' then raise;end if;end;
 perform set_config('request.jwt.claim.sub',pupil::text,true);
 if not exists(select from jsonb_array_elements(public.mqc_bloom('{"op":"list"}')) v where v->'id'=aid) then raise exception 'missing task';end if;
 foreach cmd in array array['{"op":"catalogue","grade":"K"}'::jsonb,'{"op":"publish","grade":"K","title":"Denied","nums":[1]}'::jsonb,'{"op":"preview","grade":"K"}'::jsonb,jsonb_build_object('op','mark','score',2,'pupil',pupil)] loop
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
