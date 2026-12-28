-- Math Quest shares this database with another app. Only that app's members may
-- read its profiles and messages or take its quizzes.
-- Interim control: a separate project is the full fix.
create table if not exists mqc_private.edu_members(id uuid primary key references auth.users(id) on delete cascade);
alter table mqc_private.edu_members enable row level security;
revoke all on mqc_private.edu_members from public, anon, authenticated;

insert into mqc_private.edu_members
select a.id from auth.users a join public.profiles p on p.id=a.id
where (p.role='teacher' or a.raw_user_meta_data ? 'display_name')
  and coalesce(a.email,'') not like '%@students.example.invalid'
on conflict do nothing;

create or replace function public.is_edu_member() returns boolean
language sql stable security definer set search_path='' as
$$ select exists(select 1 from mqc_private.edu_members where id=auth.uid()) or public.is_teacher() $$;
revoke all on function public.is_edu_member() from public, anon;
grant execute on function public.is_edu_member() to authenticated;

-- The other app sends display_name at sign-up; Math Quest does not.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path='public' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(left(trim(new.raw_user_meta_data ->> 'display_name'), 40), ''), 'Student'));
  if new.raw_user_meta_data ? 'display_name' and coalesce(new.email,'') not like '%@students.example.invalid' then
    insert into mqc_private.edu_members(id) values (new.id) on conflict do nothing;
  end if;
  return new;
end $$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.is_teacher() from public, anon;
grant execute on function public.is_teacher() to authenticated;

alter policy "signed-in read messages" on public.messages using (public.is_edu_member());
alter policy "signed-in send messages" on public.messages with check (author_id=auth.uid() and public.is_edu_member());
alter policy "signed-in read profiles" on public.profiles using (id=auth.uid() or public.is_edu_member());

create or replace function public.edu_quiz_list()
returns table(id uuid, title text, subject text, grade text, opens_at timestamptz, closes_at timestamptz, available boolean)
language sql stable security definer set search_path='' as
$$ select q.id,q.title,q.subject,q.grade,q.opens_at,q.closes_at,(q.opens_at is null or q.opens_at<=now()) and (q.closes_at is null or q.closes_at>now()) from public.edu_quizzes q where public.is_edu_member() and q.published $$;

do $do$ declare d text; begin
  d:=pg_get_functiondef('public.edu_quiz_start(uuid)'::regprocedure);
  if position('is_edu_member' in d)=0 then
    if position('if auth.uid() is null then' in d)=0 then raise exception 'edu_quiz_start changed; review by hand'; end if;
    execute replace(d,'if auth.uid() is null then','if auth.uid() is null or not public.is_edu_member() then');
  end if;
end $do$;
