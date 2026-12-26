## CPEA publication hold

On 26 December 2026 the January 1 cutoff was cleared. The pilot remains enabled without an end date. Publication is separately paused pending written permission. The question and submission RPCs are closed to anonymous and authenticated users. Preserve these access restrictions when deploying older migrations. Existing results remain available. Obtain approval before restoring access. Previously downloaded copies cannot be recalled.

## Access and scoring

- Guests can explore games, Basic Math Skills, Discovery Lab and other open activities without saving scores.
- A school-verified teacher creates class nicknames. Class pupils sign in with a nickname, class code and password. Use fictional accounts until privacy and consent reviews are complete.
- Game practice has public answers. Formal form B omits solutions and uses independently ordered options. An authenticated full round returns feedback after database scoring. These are repeatable practice tasks, unsuitable for high-stakes examinations.
- Signed-in Discovery Lab, Basic Math Skills, Arcade and Advanced Challenge totals are labelled unverified. Reports show correct counts by provisional level. Lab missions vary by grade and include an EC dollar model.
- Run `node validation/core.test.cjs`, `node validation/run.cjs` and `node tests/launch.cjs` from the root. The legacy V6 builder is historical. Never use it to overwrite the deployed banks.

## Island passport

The nine stops are Saint Lucia, Dominica, Grenada, St. Vincent, Antigua, St. Kitts & Nevis, Montserrat, Anguilla and the British Virgin Islands. The seven-island banner is decorative. The passport list defines the route. The game uses original illustrated OECS scenes. The older regional map and archived photographs do not define the route.

## Automatic checkout
Student US$10 for nine months, teacher US$56 and school US$185 for one year each. Earlier XCD links and QR codes are legacy material. Keep those out of checkout.

## Pilot controls
Use fictional data. Verify each teacher independently with their school. An operator can approve the confirmed Auth UUID in Supabase with `insert into mqc_private.pilot_teacher_approvals(teacher_id) values ('<verified UUID>')`. Existing teachers need approval before adding pupils. Delete the approval row to block new enrolments. This does not remove existing records or dashboard access.

Code reference from [OECS Mathematics Learning Standards K–6, 2018](https://camdu.edu.lc/wp-content/uploads/2018/08/OECS-Learning-Standards-Mathematics.pdf). The list records identifiers found in the document, including M and UM as printed. Code presence does not establish question alignment. Review both forms, answer explanations and Bloom classifications with a teacher. Confirm redistribution rights for photographs, mock items and Antigua papers before public use. The PDFs remain in repository history and storage. Confirm a retention period and move pupil data to a separate project before real enrolment.


## Source and review scope

[OECS K–6 mathematics standards](https://camdu.edu.lc/wp-content/uploads/2018/08/OECS-Learning-Standards-Mathematics.pdf) are the authoritative descriptors. The local catalogue contains identifiers, summaries and selected constraints. A broad skill label is marked with specific=false. The assessment report distinguishes automated findings from pending educator review. See [backend setup](supabase/README.md) and [CPEA rollout](docs/CPEA-PAID-ROLLOUT.md).

## Question quality and teacher review
- `node validation/quality-audit.cjs` audits the public banks and writes `quality-audit.csv`: duplicates, format mix, provisional difficulty (1–3 within each standard), Bloom wording cues and misconception distractor ideas for simple arithmetic.
- To audit the private teacher bank, save the result of `select jsonb_agg(item || jsonb_build_object('grade',grade,'slot',num)) from mqc_private.bloom_items;` outside this repository (it contains answer keys), then run `node validation/quality-audit.cjs /path/to/export.json`. Do not commit the export or its CSV.
- Apply `supabase/migrations/20261223220000_question_review.sql` to let approved teachers mark questions Approved, Needs changes or Rejected. Flagged questions cannot be newly assigned. Unreviewed questions behave as before.
- Changing options or answers in the public banks also requires updating the matching server-side answer keys, or scoring will be wrong.

## My Learning Path
Class pupils see daily steps, a weekly round target, a starting check (one round per strand) and skill levels: below 40% Intervention, 40–59 Developing, 60–74 Progressing, 75–89 Proficient, 90+ Mastery. A level uses the last three saved rounds; Mastery needs all three, including one Formal Practice round. Missed questions are remembered only in the pupil's browser. Rules are in `learning-path.js`.
