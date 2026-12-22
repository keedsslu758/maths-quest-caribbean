create table public.mqc_activity (
 id uuid primary key, student_id uuid not null references auth.users on delete cascade,
 mode text not null check(mode in ('Arcade','Lab','Fluency','Reasoning')),
 topic text not null check(length(topic) between 1 and 80),
 grade text not null check(grade ~ '^[K1-6]$'),
 correct integer not null check(correct>=0 and correct<=total),
 total integer not null check(total between 1 and 100000),
 points integer check(points between 0 and 10000000),
 seconds integer check(seconds>=0),
 badge text check(badge in ('Problem Solving','Reasoning','Communicating','Connecting','Representing')),
 standard text check(standard in ('MT.2.GT.DS.2','MT.3.DH.DR.1','MT.6.UM.MW.5')),
 completed_at timestamptz not null default now()
);
create index mqc_activity_owner on public.mqc_activity(student_id,completed_at desc);
alter table public.mqc_activity enable row level security;
revoke all on public.mqc_activity from anon,authenticated;
grant select,insert(id,student_id,mode,topic,grade,correct,total,points,seconds,badge,standard) on public.mqc_activity to authenticated;
create policy activity_write on public.mqc_activity for insert to authenticated with check(student_id=(select auth.uid()) and (exists(select from public.mqc_students where id=(select auth.uid())) or exists(select from public.mqc_individual_students where id=(select auth.uid()))));
create policy activity_read on public.mqc_activity for select to authenticated using(student_id=(select auth.uid()) or exists(select from public.mqc_students s join public.mqc_classes c on c.id=s.class_id where s.id=student_id and c.teacher_id=(select auth.uid())));
alter table public.mqc_answer_keys add column oecs_code text,add column mapping_review boolean not null default true;
