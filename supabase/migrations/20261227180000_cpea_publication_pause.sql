-- Keep the pilot schedule separate from publication permission.
revoke execute on function public.mqc_cpea_questions(), public.mqc_cpea_submit(text,jsonb) from public,anon,authenticated;
create or replace function public.mqc_cpea_entitled() returns boolean
language sql stable security definer set search_path='' as $$
 select has_function_privilege(case when auth.uid() is null then 'anon' else 'authenticated' end,
    'public.mqc_cpea_questions()', 'execute')
 and (mqc_private.cpea_pilot_enabled() or mqc_private.cpea_is_paid(auth.uid()));
$$;

