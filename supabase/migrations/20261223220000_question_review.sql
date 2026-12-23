-- Teacher review verdicts for Bloom-bank items. A verdict applies to the exact item
-- text reviewed; editing an item returns it to unreviewed.
create table mqc_private.bloom_reviews(
 grade text not null, num int not null,
 teacher_id uuid not null references auth.users(id) on delete cascade,
 item_hash text not null,
 status text not null check(status in ('approved','changes','rejected')),
 note text not null default '' check(length(note)<=1000),
 reviewed_at timestamptz not null default now(),
 primary key(grade,num,teacher_id),
 foreign key(grade,num) references mqc_private.bloom_items(grade,num) on delete cascade);
alter table mqc_private.bloom_reviews enable row level security;
revoke all on mqc_private.bloom_reviews from public,anon,authenticated;

create function public.mqc_bloom_review(req jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); g text:=req->>'grade'; h text;
begin
 if not exists(select from public.mqc_teachers where id=u)
    or not exists(select from mqc_private.pilot_teacher_approvals where teacher_id=u) then
  raise exception 'Approved teacher account required';
 end if;
 if req->>'op'='list' then
  return coalesce((select jsonb_agg(to_jsonb(v)) from (
    select i.num,
     case when bool_or(r.status='rejected') then 'rejected'
          when bool_or(r.status='changes') then 'changes' else 'approved' end status,
     max(r.status) filter(where r.teacher_id=u) mine,
     coalesce(max(r.note) filter(where r.teacher_id=u),'') note
    from mqc_private.bloom_items i
    join mqc_private.bloom_reviews r on r.grade=i.grade and r.num=i.num and r.item_hash=md5(i.item::text)
    where i.grade=g group by i.num) v),'[]');
 end if;
 if req->>'op'='set' then
  select md5(item::text) into h from mqc_private.bloom_items where grade=g and num=(req->>'num')::int;
  if h is null then raise exception 'Question unavailable'; end if;
  insert into mqc_private.bloom_reviews(grade,num,teacher_id,item_hash,status,note)
   values(g,(req->>'num')::int,u,h,req->>'status',coalesce(req->>'note',''))
   on conflict(grade,num,teacher_id) do update
   set item_hash=excluded.item_hash,status=excluded.status,note=excluded.note,reviewed_at=now();
  return 'true';
 end if;
 raise exception 'Action not allowed';
end $$;
revoke all on function public.mqc_bloom_review(jsonb) from public,anon,authenticated;
grant execute on function public.mqc_bloom_review(jsonb) to authenticated;

-- Questions flagged "needs changes" or "rejected" cannot be newly assigned.
create function mqc_private.check_bloom_reviews() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if exists(select from mqc_private.bloom_reviews r
   join mqc_private.bloom_items i on i.grade=r.grade and i.num=r.num and md5(i.item::text)=r.item_hash
   where r.grade=new.grade and r.num=any(new.nums) and r.status<>'approved') then
  raise exception 'A selected question is flagged in teacher review';
 end if;
 return new;
end $$;
revoke all on function mqc_private.check_bloom_reviews() from public,anon,authenticated;
create trigger require_unflagged_questions before insert on mqc_private.bloom_tasks
for each row execute function mqc_private.check_bloom_reviews();
