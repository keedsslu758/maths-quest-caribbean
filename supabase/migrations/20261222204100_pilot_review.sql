alter table public.mqc_activity drop constraint mqc_activity_mode_check,
 add constraint mqc_activity_mode_check check(mode in ('Arcade','Lab','Fluency','Reasoning','Advanced'));
create table mqc_private.pilot_teacher_approvals(
 teacher_id uuid primary key references auth.users(id) on delete cascade,
 approved_at timestamptz not null default now()
);
alter table mqc_private.pilot_teacher_approvals enable row level security;
revoke all on mqc_private.pilot_teacher_approvals from public, anon, authenticated;
create function mqc_private.check_pilot_teacher() returns trigger
language plpgsql security definer set search_path='' as $$
declare teacher uuid;
begin
 if tg_table_name='mqc_teachers' then
   teacher:=new.id;
 else
   select teacher_id into teacher from public.mqc_classes where id=new.class_id;
 end if;
 if not exists(select 1 from mqc_private.pilot_teacher_approvals where teacher_id=teacher) then
   raise exception 'Teacher approval required. Contact keedsslu@gmail.com using your registered email.';
 end if;
 return new;
end $$;
revoke all on function mqc_private.check_pilot_teacher() from public, anon, authenticated;
create trigger require_pilot_approval before insert on public.mqc_teachers
for each row execute function mqc_private.check_pilot_teacher();
create trigger require_approved_class before insert or update of class_id on public.mqc_students
for each row execute function mqc_private.check_pilot_teacher();
