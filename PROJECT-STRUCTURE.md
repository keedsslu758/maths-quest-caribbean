# Project structure

A static site served by GitHub Pages with a Supabase back end. There is no build step.

- `index.html`, `admin.html`: pupil/teacher site and owner console
- `*.js`, `*.css` (root): one file per feature
- `data/`: public question banks
- `assets/`, `ec/`: artwork and EC currency images
- `supabase/`: schema, migrations, rollback scripts and edge functions
- `tests/`, `validation/`: run with `node <file>`
- `docs/`, `teacher-bank/`: curriculum notes and teacher question tools
