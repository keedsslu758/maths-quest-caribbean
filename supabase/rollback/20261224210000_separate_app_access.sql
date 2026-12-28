-- Undo the access rules of 20261224210000.
alter policy "signed-in read messages" on public.messages using (true);
alter policy "signed-in send messages" on public.messages with check (author_id=auth.uid());
alter policy "signed-in read profiles" on public.profiles using (true);
create or replace function public.edu_quiz_list()
returns table(id uuid, title text, subject text, grade text, opens_at timestamptz, closes_at timestamptz, available boolean)
language sql stable security definer set search_path='' as
$$ select q.id,q.title,q.subject,q.grade,q.opens_at,q.closes_at,(q.opens_at is null or q.opens_at<=now()) and (q.closes_at is null or q.closes_at>now()) from public.edu_quizzes q where auth.uid() is not null and q.published $$;
do $do$ begin
  execute replace(pg_get_functiondef('public.edu_quiz_start(uuid)'::regprocedure),' or not public.is_edu_member()','');
end $do$;
-- To give one account access instead:
-- insert into mqc_private.edu_members values ('<user id>');
