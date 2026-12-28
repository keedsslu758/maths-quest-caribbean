CREATE OR REPLACE FUNCTION mqc_private.check_pilot_teacher()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare teacher uuid;
begin
 if tg_table_name='mqc_teachers' then
   teacher:=new.id;
 else
   select teacher_id into teacher from public.mqc_classes where id=coalesce(new.class_id,new.former_class);
 end if;
 if not exists(select 1 from mqc_private.pilot_teacher_approvals where teacher_id=teacher) then
   raise exception 'Teacher approval required. Contact keedsslu@gmail.com using your registered email.';
 end if;
 return new;
end $function$
;