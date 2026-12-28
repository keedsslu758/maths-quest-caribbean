create table mqc_private.picture_rooms(
 cid uuid primary key references public.mqc_classes on delete cascade,
 closes timestamptz not null);
create table mqc_private.picture_cards(
 pupil uuid primary key references public.mqc_students on delete cascade,
 cid uuid not null references public.mqc_classes on delete cascade,
 tag uuid unique default gen_random_uuid(), avatar int check(avatar between 0 and 35),
 secret text not null, misses int default 0, locked_until timestamptz);
create table mqc_private.picture_limits(bucket text primary key, since timestamptz, hits int);
revoke all on mqc_private.picture_rooms,mqc_private.picture_cards,mqc_private.picture_limits from public,anon,authenticated;

create function public.mqc_picture_manage(req jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare c public.mqc_classes; p uuid; pin text; a text:=req->>'action';
begin
 select * into strict c from public.mqc_classes where teacher_id=auth.uid() and code=req->>'code';
 if not public.mqc_teacher_approved() or public.mqc_teacher_paused() then raise exception 'Teacher approval required'; end if;
 if a in ('open','close') then
  insert into mqc_private.picture_rooms values(c.id,now()+case when a='open' then interval '60 min' else interval '0' end)
  on conflict(cid) do update set closes=excluded.closes;
 elsif a in ('issue','remove') then
  select s.id into strict p from public.mqc_students s join auth.users u on u.id=s.id
  where s.class_id=c.id and s.id=(req->>'id')::uuid and u.email=lower('mq.'||c.code||'.'||s.display_name||'@students.example.invalid');
  delete from mqc_private.picture_cards where pupil=p and cid=c.id;
  if a='issue' then
   select string_agg(to_hex(get_byte(extensions.gen_random_bytes(1),0)%16),'') into pin from generate_series(1,3);
   insert into mqc_private.picture_cards(pupil,cid,avatar,secret)
   values(p,c.id,(req->>'avatar')::int,extensions.crypt(pin,extensions.gen_salt('bf',9)));
  end if;
 end if;
 return jsonb_build_object('pin',pin,'closes',(select closes from mqc_private.picture_rooms where cid=c.id),
 'rows',coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'name',s.display_name,'avatar',k.avatar,
 'eligible',u.email=lower('mq.'||c.code||'.'||s.display_name||'@students.example.invalid')) order by s.display_name)
 from public.mqc_students s join auth.users u on u.id=s.id left join mqc_private.picture_cards k on k.pupil=s.id and k.cid=s.class_id where s.class_id=c.id),'[]'));
end $$;
revoke all on function public.mqc_picture_manage(jsonb) from public,anon;
grant execute on function public.mqc_picture_manage(jsonb) to authenticated;

create function public.mqc_picture_gate(req jsonb, source_key text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare c public.mqc_classes; k mqc_private.picture_cards; n int; mail text; rows_out jsonb;
begin
 delete from mqc_private.picture_limits where since<now()-interval '1 minute';
 insert into mqc_private.picture_limits as l values(source_key,now(),1)
 on conflict(bucket) do update set hits=l.hits+1 returning hits into n;
 if n>120 then return null; end if;
 select x.* into c from public.mqc_classes x join mqc_private.picture_rooms r on r.cid=x.id
 join mqc_private.pilot_teacher_approvals t on t.teacher_id=x.teacher_id
 where x.code=req->>'code' and r.closes>now() and not exists
 (select from mqc_private.teacher_decisions d where d.account=x.teacher_id and d.state='suspended');
 if c.id is null then return null; end if;
 if req->>'action'='list' then
  select jsonb_agg(jsonb_build_object('tag',b.tag,'avatar',b.avatar,'name',s.display_name) order by s.display_name)
  into rows_out from mqc_private.picture_cards b join public.mqc_students s on s.id=b.pupil and s.class_id=b.cid
  join auth.users u on u.id=s.id where b.cid=c.id and u.email=lower('mq.'||c.code||'.'||s.display_name||'@students.example.invalid');
  return rows_out;
 end if;
 select * into k from mqc_private.picture_cards where cid=c.id and tag::text=req->>'tag' for update;
 if k.pupil is null or k.locked_until>now() then return null; end if;
 if coalesce(req->>'pin','')!~'^[0-9a-f]{3}$' or extensions.crypt(req->>'pin',k.secret) is distinct from k.secret then
  update mqc_private.picture_cards set misses=(misses+1)%5,locked_until=case when misses=4 then now()+interval '15 minutes' end where pupil=k.pupil;
  return null;
 end if;
 select u.email into mail from auth.users u join public.mqc_students s on s.id=u.id
 where s.id=k.pupil and s.class_id=c.id and u.email=lower('mq.'||c.code||'.'||s.display_name||'@students.example.invalid')
 and not exists(select from public.mqc_teachers where id=s.id);
 update mqc_private.picture_cards set misses=0 where pupil=k.pupil;
 return jsonb_build_object('email',mail,'id',k.pupil);
end $$;
revoke all on function public.mqc_picture_gate(jsonb,text) from public,anon,authenticated;
grant execute on function public.mqc_picture_gate(jsonb,text) to service_role;
