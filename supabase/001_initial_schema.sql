-- Maths Quest Caribbean: proposed online backend, apply to a new Supabase project.
-- Teacher accounts must be provisioned by an administrator; never grant teacher role from user metadata.
begin;
create table public.teachers (id uuid primary key references auth.users(id) on delete cascade, display_name text not null check(char_length(display_name) between 1 and 80));
create table public.classes (id uuid primary key default gen_random_uuid(), teacher_id uuid not null references public.teachers(id) on delete cascade, code text not null unique check(code ~ '^[A-Z0-9]{6}$'), created_at timestamptz not null default now());
create table public.students (id uuid primary key references auth.users(id) on delete cascade, display_name text not null check(char_length(display_name) between 1 and 80), class_id uuid not null references public.classes(id) on delete cascade);
create table public.assessment_results (id uuid primary key default gen_random_uuid(), student_id uuid not null references public.students(id) on delete cascade, grade text not null check(grade in ('K','1','2','3','4','5','6')), strand text not null check(strand in ('number','measurement','geometry','data')), topic text not null check(char_length(topic) between 1 and 150), mode text not null check(mode in ('game','test')), correct integer not null check(correct between 0 and 10), total integer not null default 10 check(total=10), completed_at timestamptz not null default now());
create index students_class_idx on public.students(class_id);
create index results_student_idx on public.assessment_results(student_id);
alter table public.teachers enable row level security;
alter table public.classes enable row level security;
alter table public.students enable row level security;
alter table public.assessment_results enable row level security;
revoke all on public.teachers,public.classes,public.students,public.assessment_results from anon,authenticated;
grant select on public.teachers,public.classes,public.students,public.assessment_results to authenticated;
create policy teacher_self on public.teachers for select to authenticated using(id=(select auth.uid()));
create policy class_owner on public.classes for select to authenticated using(teacher_id=(select auth.uid()));
create policy student_self_or_teacher on public.students for select to authenticated using(id=(select auth.uid()) or exists(select 1 from public.classes c where c.id=class_id and c.teacher_id=(select auth.uid())));
create policy result_self_or_teacher on public.assessment_results for select to authenticated using(exists(select 1 from public.students s where s.id=student_id));
-- A teacher can create a class only if an administrator provisioned their teacher row.
create function public.create_class() returns text language plpgsql security definer set search_path='' as $$
declare v_code text; v_id uuid:=auth.uid();
begin
 if not exists(select 1 from public.teachers where id=v_id) then raise exception 'Teacher access required'; end if;
 loop
 v_code:=upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));
 if v_code !~ '[A-F]' or v_code !~ '[0-9]' then continue; end if;
 insert into public.classes(teacher_id,code) values(v_id,v_code) on conflict(code) do nothing;
 if found then return v_code; end if;
 end loop;
end; $$;
revoke all on function public.create_class() from public,anon;
grant execute on function public.create_class() to authenticated;
-- Class code is a join invitation, never a teacher password.
create function public.join_class(p_code text,p_name text) returns uuid language plpgsql security definer set search_path='' as $$
declare v_class uuid; v_id uuid:=auth.uid();
begin
 if v_id is null or exists(select 1 from public.teachers where id=v_id) then raise exception 'Student account required'; end if;
 select id into v_class from public.classes where code=upper(trim(p_code));
 if v_class is null then raise exception 'Invalid class code'; end if;
 insert into public.students(id,display_name,class_id) values(v_id,trim(p_name),v_class) on conflict(id) do nothing;
 if not exists(select 1 from public.students where id=v_id and class_id=v_class) then raise exception 'Account already belongs to another class'; end if;
 return v_class;
end; $$;
revoke all on function public.join_class(text,text) from public,anon;
grant execute on function public.join_class(text,text) to authenticated;
-- No client result INSERT grant: trusted grading endpoint is required before online submissions.
commit;
