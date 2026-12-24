create table mqc_private.diag_keys(
 prefix text primary key, answers text not null check(answers ~ '^[012]{20}$')
);
create table mqc_private.diag_history(
 id uuid primary key,pupil uuid not null references public.mqc_students(id) on delete cascade,
 classroom uuid not null references public.mqc_classes(id) on delete cascade,
 grade text not null,term text not null,stage text not null, recorded timestamptz default now(),skills jsonb not null);
create index diag_history_class on mqc_private.diag_history(classroom,term,grade,pupil,recorded desc);
alter table mqc_private.diag_keys enable row level security;
alter table mqc_private.diag_history enable row level security;
revoke all on mqc_private.diag_keys,mqc_private.diag_history from public,anon,authenticated;
insert into mqc_private.diag_keys values
('K:number:UN','02102102100120120120'),
('K:number:OS','02101201200121120120'),
('K:number:NP','02101201200121220120'),
('K:measurement:LM','02101201202011012012'),
('K:measurement:MC','02101201202011012012'),
('K:measurement:MM','02101201202011012012'),
('K:measurement:UT','02101201202001002012'),
('K:measurement:MW','02101201202011012012'),
('K:geometry:PS','02102202102012002012'),
('K:geometry:SS','02102101202011212012'),
('K:geometry:DS','02102101202011012012'),
('K:data:DC','02101201201201201201'),
('K:data:DR','02101201201201201201'),
('K:data:DI','02101201201201201201'),
('1:number:UN','21021021020120120120'),
('1:number:OS','21021021120120120120'),
('1:number:NP','21021120120122020120'),
('1:measurement:LM','21021021122012012012'),
('1:measurement:MC','21021021122012012012'),
('1:measurement:MM','21021021122012012012'),
('1:measurement:UT','21021021122012012012'),
('1:measurement:MW','21021021122012012012'),
('1:geometry:PS','21021121022012012012'),
('1:geometry:SS','21021020122012012012'),
('1:geometry:DS','21021020122012012012'),
('1:data:DC','21021021121201201201'),
('1:data:DR','21021021121201201201'),
('1:data:DI','21021021121201201201'),
('2:number:UN','10210210210120120120'),
('2:number:OS','10210210010120120120'),
('2:number:PR','10210210010120120120'),
('2:number:NP','10210012010120120120'),
('2:measurement:LM','10210210012012012012'),
('2:measurement:MC','10210210012012012012'),
('2:measurement:MM','10210210012012012012'),
('2:measurement:UT','10210210012012022012'),
('2:measurement:MW','10210210012012012012'),
('2:geometry:PS','10210010212012022012'),
('2:geometry:SS','10210212012010112012'),
('2:geometry:DS','10210212012010012012'),
('2:data:DC','10210210011201201201'),
('2:data:DR','10210210011201201201'),
('2:data:DI','10210210011201201201'),
('3:number:UN','02102102100120120120'),
('3:number:OS','02102102200120120120'),
('3:number:PR','02102102200120100120'),
('3:number:NP','02102201200121120120'),
('3:measurement:LM','02102102202012012012'),
('3:measurement:MC','02102102202012012012'),
('3:measurement:MM','02102102202012012012'),
('3:measurement:UT','02102102202012002012'),
('3:measurement:MW','02102102202012012012'),
('3:geometry:PL','02102101202012212010'),
('3:geometry:UA','02102102102012012012'),
('3:geometry:PS','02102102102012012012'),
('3:geometry:SS','02102101202011212012'),
('3:geometry:DS','02102101202011012012'),
('3:data:DC','02102102201201201201'),
('3:data:DR','02102102201201201201'),
('3:data:DI','02102102201201201201'),
('4:number:UN','21021021020120120120'),
('4:number:OS','21021021120120120120'),
('4:number:PR','21021021120120110120'),
('4:number:NP','21021120120122120120'),
('4:measurement:LM','21021021122012012012'),
('4:measurement:MA','21021021122012012021'),
('4:measurement:MC','21021021122012012012'),
('4:measurement:MM','21021021122012012012'),
('4:measurement:UT','21021021122012012012'),
('4:measurement:MW','21021021122012012012'),
('4:geometry:PL','21021020122012012011'),
('4:geometry:UA','21021021022012012012'),
('4:geometry:PS','21021021022012012012'),
('4:geometry:SS','21021020122012012012'),
('4:geometry:DS','21021020122012012012'),
('4:data:DC','21021021121201201201'),
('4:data:DR','21021021121201201201'),
('4:data:DI','21021021121201201201'),
('5:number:UN','10210210210120120120'),
('5:number:OS','10210210010120120120'),
('5:number:PR','10210210010120120120'),
('5:number:NP','10210012010120120120'),
('5:measurement:LM','10210210012012012012'),
('5:measurement:MA','10210210010012020002'),
('5:measurement:MC','10210210012012012012'),
('5:measurement:MM','10210210012012012012'),
('5:measurement:UT','10210210012012022012'),
('5:measurement:MW','10210210012012012012'),
('5:geometry:PL','10210212012012112012'),
('5:geometry:UA','10210210212012012012'),
('5:geometry:PS','10210210212012012012'),
('5:geometry:SS','10210212012010112012'),
('5:geometry:DS','10210212012010012012'),
('5:data:DC','10210210011201201201'),
('5:data:DR','10210210011201201201'),
('5:data:DI','10210210011201201201'),
('6:number:UN','02102102100120120120'),
('6:number:OS','02102102200120120120'),
('6:number:PR','02102102200120100120'),
('6:number:NP','02102201200121120120'),
('6:measurement:LM','02102102202012012012'),
('6:measurement:MA','02102102201012001020'),
('6:measurement:MC','02102102202012012012'),
('6:measurement:MM','02102102202012012012'),
('6:measurement:UT','02102102202012002012'),
('6:measurement:MW','02102102202012012012'),
('6:geometry:PL','02102101202012212010'),
('6:geometry:UA','02102102102012012012'),
('6:geometry:PS','02102102102012012012'),
('6:geometry:SS','02102101202011212012'),
('6:geometry:DS','02102101202011012012'),
('6:data:DC','02102102201201201201'),
('6:data:DR','02102102201201201201'),
('6:data:DI','02102102201201201201'),
('1:number:PR','10210210210210210210');
create function public.mqc_diagnostic(req jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); c uuid; teacher boolean; g text:=req->>'grade'; t text:=req->>'term'; stage_name text:=req->>'stage'; attempt uuid; n int; report jsonb; size int; 
begin
 if u is null or public.mqc_teacher_paused() then raise exception 'Class access required';end if;
 select id into c from public.mqc_classes where teacher_id=u;
 teacher:=c is not null;
 if not teacher then select class_id into c from public.mqc_students where id=u;end if;
 if c is null or coalesce(g,'') !~ '^[K1-6]$' or coalesce(t,'') !~ '^20[0-9]{2}-[123]$' then raise exception 'Choose a class, grade and term';end if;
 if req->>'op'='save' then
  if teacher or coalesce(stage_name,'') not in ('Beginning','Middle','End') then raise exception 'Pupil checkpoint required';end if;
  attempt:=(req->>'id')::uuid;
  n:=case when g in ('K','1','2') then 5 when g in ('3','4') then 6 else 8 end;
  if jsonb_array_length(req->'responses') is distinct from 4*n then raise exception 'Incomplete diagnostic';end if;
  with checked as (
   select v->>'id' qid,split_part(prefix,':',2) strand,split_part(prefix,':',3) skill,
    (substr(answers,1+split_part(v->>'id',':',4)::int,1)=v->>'choice')::int ok
   from jsonb_array_elements(req->'responses') v join mqc_private.diag_keys on prefix=regexp_replace(v->>'id',':[0-9]+$','')
   where split_part(prefix,':',1)=g and v->>'id' ~ '^[K1-6]:[a-z]+:[A-Z]+:([0-9]|1[0-9])$' and v->>'choice' ~ '^[012]$'
  ), by_skill as (
   select strand,skill,count(distinct qid) total,sum(ok) correct from checked group by strand,skill
  ), by_strand as (
   select strand,sum(total) total,jsonb_object_agg(skill,jsonb_build_array(correct,total)) details from by_skill group by strand having sum(total)=n
  ) select count(*),jsonb_object_agg(strand,details) into size,report from by_strand;
  if size<>4 then raise exception 'Invalid diagnostic responses';end if;
  insert into mqc_private.diag_history(id,pupil,classroom,grade,term,stage,skills)
   values(attempt,u,c,g,t,stage_name,report) on conflict(id) do nothing;
  if not exists(select from mqc_private.diag_history h where h.id=attempt and h.pupil=u and h.classroom=c and h.grade=g and h.term=t and h.stage=stage_name and h.skills=report) then raise exception 'Attempt conflict';end if;
 elsif req->>'op' is distinct from 'list' then raise exception 'Unknown operation';end if;
 return coalesce((select jsonb_agg(x order by x.recorded desc) from (
  select distinct on(h.pupil,h.stage) h.pupil,s.display_name as name,h.stage,h.recorded,h.skills
  from mqc_private.diag_history h join public.mqc_students s on s.id=h.pupil and s.class_id=c
  where h.classroom=c and (teacher or h.pupil=u) and h.grade=g and h.term=t
  order by h.pupil,h.stage,h.recorded desc,h.id desc
 ) x),'[]'::jsonb);
end $$;
revoke all on function public.mqc_diagnostic(jsonb) from public,anon;
grant execute on function public.mqc_diagnostic(jsonb) to authenticated;
