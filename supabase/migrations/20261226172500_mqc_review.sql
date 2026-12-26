revoke execute on function public.mqc_cpea_questions() from public, anon, authenticated;
revoke execute on function public.mqc_cpea_submit(text,jsonb) from public, anon, authenticated;
update mqc_private.cpea_access_settings set free_pilot_ends_at=null,updated_at=now() where singleton;
update mqc_private.cpea_questions set
prompt='Which solid has 8 vertices, 12 edges and six rectangular faces of which none are squares?',
explanation='A cuboid can have three different edge lengths. A cube has only square faces, and a cylinder has no vertices.'
where id='D1-2026-MATH-Q45';
update mqc_private.cpea_questions set options='["Cube","Triangular prism","Sphere","Cylinder"]',
explanation='A cube has 6 faces, 8 vertices and 12 edges. A triangular prism has 5 faces, 6 vertices and 9 edges.'
where id='G17-22';
update mqc_private.cpea_questions set illustration=null,
explanation='Two widths and two lengths make six widths because each length is twice the width. Divide 72 by 6 to get 12 m. The length is 24 m, so the area is 24 × 12 = 288 m².'
where id='D8-2026-Q49';
update mqc_private.cpea_questions set illustration='{"kind":"coordinateGrid","points":[]}',
explanation='The segment from (2,2) to (2,6) is vertical. From (2,6) to (6,6) it is horizontal. They meet at a right angle.'
where id='D8-2026-Q39';
update mqc_private.cpea_questions set illustration='{"kind":"rhombus","ac":10,"bd":15}' where id='G08-2d';
update mqc_private.cpea_questions set prompt='A 500 L tank is 3/5 full of oil. After 80 L are used, how much oil remains?' where id='D8-2026-Q26';
update mqc_private.cpea_questions set strand='number',topic='Number patterns' where id in ('G18B-1a','G19B-1a','G19B-1b');
