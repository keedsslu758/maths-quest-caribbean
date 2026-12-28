create table mqc_private.coach_settings (
 class_id uuid primary key references public.mqc_classes(id) on delete cascade,
 reminders boolean not null default false
);
alter table mqc_private.coach_settings enable row level security;
revoke all on mqc_private.coach_settings from public,anon,authenticated;
create function public.mqc_coach_settings(enabled boolean default null) returns boolean
language plpgsql security definer set search_path='' as $$
declare c uuid;
begin
 if auth.uid() is null or public.mqc_teacher_paused() then raise exception 'Class access required';end if;
 select id into c from public.mqc_classes where teacher_id=auth.uid();
 if enabled is not null then
  if c is null then raise exception 'Teacher required' using errcode='42501';end if;
  insert into mqc_private.coach_settings values(c,enabled)
  on conflict(class_id) do update set reminders=excluded.reminders;
 elsif c is null then
  select class_id into c from public.mqc_students where id=auth.uid();
 end if;
 return coalesce((select reminders from mqc_private.coach_settings where class_id=c),false);
end $$;
revoke all on function public.mqc_coach_settings(boolean) from public,anon;
grant execute on function public.mqc_coach_settings(boolean) to authenticated;
