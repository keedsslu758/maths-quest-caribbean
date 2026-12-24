\set ON_ERROR_STOP on
-- Run on an empty scratch database: psql -f tests/teacher-tools.sql (from the repository root).
create role anon; create role authenticated;
create schema auth; create schema mqc_private;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$select nullif(current_setting('t.uid',true),'')::uuid$$;
create table public.mqc_teachers(id uuid primary key,display_name text);
create table public.mqc_classes(id uuid primary key,teacher_id uuid);
create table public.mqc_students(id uuid primary key,display_name text,class_id uuid);
create table mqc_private.pilot_teacher_approvals(teacher_id uuid primary key);
create table mqc_private.bloom_items(grade text,num int,item jsonb,primary key(grade,num));
create table mqc_private.bloom_tasks(id uuid primary key default gen_random_uuid(),class_id uuid,title text not null check(length(trim(title)) between 1 and 80),grade text not null,nums int[] not null,due date,created_at timestamptz default now());
create table mqc_private.bloom_work(task_id uuid references mqc_private.bloom_tasks on delete cascade,pupil uuid,responses jsonb not null,submitted boolean not null,score int,feedback text,primary key(task_id,pupil));
\i supabase/migrations/20261223220000_question_review.sql
\i supabase/migrations/20261224000000_teacher_tools.sql
insert into mqc_teachers values('00000000-0000-0000-0000-0000000000a1','T1'),('00000000-0000-0000-0000-0000000000a2','T2');
insert into mqc_classes values('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000a1'),('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-0000000000a2');
insert into mqc_students values('00000000-0000-0000-0000-0000000000b1','P1','00000000-0000-0000-0000-0000000000c1'),('00000000-0000-0000-0000-0000000000b2','P2','00000000-0000-0000-0000-0000000000c1'),('00000000-0000-0000-0000-0000000000b3','Other','00000000-0000-0000-0000-0000000000c2');
insert into mqc_private.bloom_items values
 ('3',1,'{"num":1,"stem":"Add the cards.","answer":"12","rubric":"r","options":[],"standard":"MT.3.NS.OS.1","bloom":"Apply","picture":""}'),
 ('3',2,'{"num":2,"stem":"Explain why.","answer":"Because","rubric":"r","options":[],"standard":"MT.3.NS.OS.1","bloom":"Evaluate","picture":""}');
create function public.as_user(x text) returns void language sql as $$select set_config('t.uid','00000000-0000-0000-0000-0000000000'||x,false)$$;
create function public.fails(req jsonb, expected text) returns void language plpgsql as $$
begin perform public.mqc_bloom(req); raise exception 'ALLOWED %',req;
exception when others then if sqlerrm not like expected||'%' then raise exception 'expected % got % for %',expected,sqlerrm,req; end if; end$$;
do $$
declare t uuid; t2 uuid; g uuid; r jsonb; ok boolean;
begin
 -- equivalent answers
 foreach r in array array['["1/2","0.5",true]','["2/4","1/2",true]','["50%","1/2",true]','["1 1/2","1.5",true]','["2,000","2 000",true]','["$5.00","EC$5",true]','["100¢","$1",true]',
   '["5","5¢",true]','["12 cm","12",false]','["12 m","12 cm",false]','["0.33","1/3",false]','["","0",false]','["1/0","1",false]','["12.","12",true]','["13","12",false]','["2","10 / 5",false]','["10 / 5","10 / 5",true]']::jsonb[] loop
  if mqc_private.answer_matches(r->>0,r->>1,false) is distinct from (r->>2)::boolean then raise exception 'match %',r; end if;
 end loop;
 if mqc_private.answer_matches('2/4','1/2',true) then raise exception 'exact ignored'; end if;

 perform as_user('a1');
 perform mqc_bloom('{"op":"group_save","name":"Red","pupils":["00000000-0000-0000-0000-0000000000b1","00000000-0000-0000-0000-0000000000b3"]}');
 r:=mqc_bloom('{"op":"groups"}'); g:=(r->0->>'id')::uuid;
 if jsonb_array_length(r->0->'pupils')<>1 then raise exception 'other class pupil in group'; end if;

 t:=(mqc_bloom(jsonb_build_object('op','publish','grade','3','title','Mixed','nums',array[1,2],'attempts',2,
   'custom',jsonb_build_array(jsonb_build_object('stem','Half of 1?','answer','1/2','marks',2),
     jsonb_build_object('stem','Two steps','parts',jsonb_build_array(jsonb_build_object('prompt','3×4','answer','12','marks',1),jsonb_build_object('prompt','+1','answer','13','marks',2))))))#>>'{}')::uuid;
 perform fails('{"op":"publish","grade":"3","title":"x","custom":[{"stem":"q","marking":"manual"}]}','Check question');
 perform fails('{"op":"publish","grade":"3","title":"x","nums":[]}','Select valid');

 perform as_user('b1');
 r:=mqc_bloom(jsonb_build_object('op','open','id',t));
 if r->'items' @? '$[*].answer' or r->'items' @? '$[*].rubric' or r->'items' @? '$[*].parts[*].answer' or r->'items' @? '$[*].accept' then raise exception 'answer leak %',r; end if;
 perform fails(jsonb_build_object('op','report'),'Assignment unavailable');
 perform fails(jsonb_build_object('op','mark','id',t,'pupil','00000000-0000-0000-0000-0000000000b1','score',5),'Action not allowed');
 perform fails(jsonb_build_object('op','submit','id',t,'responses','["12","","0.5",["12","13"]]'::jsonb),'Complete every');
 r:=mqc_bloom(jsonb_build_object('op','submit','id',t,'responses','["12","it is","0.5",["12","99"]]'::jsonb));
 if r->'score'<>'null' then raise exception 'manual item auto-scored %',r; end if;
 perform as_user('a1');
 perform fails(jsonb_build_object('op','mark','id',t,'pupil','00000000-0000-0000-0000-0000000000b1','marks','[1,2,2,1]'::jsonb),'Invalid mark');
 perform mqc_bloom(jsonb_build_object('op','mark','id',t,'pupil','00000000-0000-0000-0000-0000000000b1','marks','[1,0,2,1]'::jsonb,'feedback','ok'));
 r:=mqc_bloom('{"op":"report"}');
 if jsonb_array_length(r)<>4 or (r->3->>'mark')<>'1' then raise exception 'report %',r; end if;
 if jsonb_array_length(mqc_bloom('{"op":"coverage"}'))<>1 then raise exception 'coverage'; end if;
 perform as_user('b1');
 r:=mqc_bloom('{"op":"list"}'); if r->0->>'score'<>'4' or r->0->>'marks'<>'7' then raise exception 'list %',r; end if;
 perform mqc_bloom(jsonb_build_object('op','retry','id',t));
 perform mqc_bloom(jsonb_build_object('op','submit','id',t,'responses','["12","a","1/2",["12","13"]]'::jsonb));
 perform fails(jsonb_build_object('op','retry','id',t),'No attempts left');

 -- groups, schedule, other classes
 perform as_user('a1');
 t2:=(mqc_bloom(jsonb_build_object('op','duplicate','id',t,'group',g))#>>'{}')::uuid;
 perform as_user('b2'); perform fails(jsonb_build_object('op','open','id',t2),'Assignment unavailable');
 if jsonb_array_length(mqc_bloom('{"op":"list"}'))<>1 then raise exception 'group leak'; end if;
 perform as_user('b3'); perform fails(jsonb_build_object('op','open','id',t),'Assignment unavailable');
 perform as_user('a2'); perform fails(jsonb_build_object('op','duplicate','id',t),'Assignment unavailable');
 perform fails(jsonb_build_object('op','publish','grade','3','title','x','nums',array[1],'group',g),'Group unavailable');
 if mqc_bloom('{"op":"report"}')<>'[]' then raise exception 'cross-class report'; end if;
 perform as_user('a1');
 t2:=(mqc_bloom(jsonb_build_object('op','duplicate','id',t,'opens_at',now()+interval '1 day'))#>>'{}')::uuid;
 perform as_user('b1'); perform fails(jsonb_build_object('op','open','id',t2),'Assignment unavailable');

 -- time limit
 perform as_user('a1');
 t2:=(mqc_bloom('{"op":"publish","grade":"3","title":"Timed","nums":[1],"time_limit":10}')#>>'{}')::uuid;
 perform as_user('b2');
 r:=mqc_bloom(jsonb_build_object('op','open','id',t2)); if r->>'needs_start'<>'true' or r->'items'<>'[]' then raise exception 'shown before start %',r; end if;
 perform fails(jsonb_build_object('op','submit','id',t2,'responses','["12"]'::jsonb),'Start the timed');
 perform mqc_bloom(jsonb_build_object('op','start','id',t2));
 perform mqc_bloom(jsonb_build_object('op','save','id',t2,'responses','["7"]'::jsonb));
 update mqc_private.bloom_work set started_at=now()-interval '1 hour' where task_id=t2;
 perform mqc_bloom(jsonb_build_object('op','start','id',t2));
 perform fails(jsonb_build_object('op','save','id',t2,'responses','["12"]'::jsonb),'Time is up');
 r:=mqc_bloom(jsonb_build_object('op','submit','id',t2,'responses','["12"]'::jsonb));
 if r->>'score'<>'0' then raise exception 'late answer accepted %',r; end if;

 -- anonymous
 perform set_config('t.uid','',false); perform fails('{"op":"list"}','Class account');
 if has_function_privilege('anon','public.mqc_bloom(jsonb)','execute') then raise exception 'anon can execute'; end if;
end $$;
select 'Teacher tools database checks passed';
