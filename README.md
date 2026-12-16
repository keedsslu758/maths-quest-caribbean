## Free CPEA pilot access (enabled 15 December 2026)
**CPEA Practice is free to everyone during the pilot.** Guests can view questions, click choices and see a local round score without creating an account. Signed-in users can submit completed rounds to Supabase; classroom students' records remain visible to their teacher. No PayPal payment is needed for practice during the pilot. The subscription plans, payment URLs and verification workflow are retained but hidden from the public pricing section while pilot mode is active.

Pilot access is controlled in the **private** database table `mqc_private.cpea_access_settings` (`singleton=true`). The public, read-only `mqc_cpea_pilot_enabled()` RPC lets the site show the correct free/paid message. `mqc_cpea_questions()` and `mqc_cpea_entitled()` allow anonymous question access **only while free pilot is enabled**. Anonymous users cannot call the authenticated scoring RPC or directly read private question tables; no user data is exposed through the guest feature.

**All teachers are capped at 35 enrolled students, with or without a paid subscription.** The `mqc_private.join_student` function now checks the total enrollment associated with the teacher and uses a transaction lock to prevent concurrent sign-ups bypassing that cap. Existing student accounts can update their own display name without taking an additional seat. The paid school 400-seat ceiling remains in the existing active-school path; it does not override the per-teacher cap.

To reinforce the paid restriction **after the pilot**, a trusted operator can run the following in the Supabase SQL editor:

```sql
update mqc_private.cpea_access_settings
set free_pilot_enabled = false, updated_at = now()
where singleton = true;
```

After a page refresh, unauthenticated/unpaid users will no longer receive questions and the pricing/payment section will reappear. Existing active verified memberships will still work. No pilot end date or automated cutover is scheduled. The previous private question bank and subscription records remain intact. Because pilot questions are intentionally shared with guests, copies may remain in users' browser caches or prior session data even after pilot mode ends; this is practice, not a secure exam.

# Maths Quest Caribbean — V6.0 Twenty-Question Bloom Assessment Edition

A Caribbean-themed mathematics practice app for Kindergarten through Grade 6, with four OECS content strands and teacher-specific online classrooms.

## Lesser Antilles map asset
The user's supplied **Lesser Antilles map** is now stored directly at the repository root as `caribbean map.jpg`. The site references this actual JPG in the header, four strand cards, student progress journey and teacher-area decoration. No separate ZIP import is required. The former SVG map is kept as a fallback.

The historic-site photographs shown in Game Practice are **separate and unchanged**.

## Caribbean visual experience
- Illustrated regional Caribbean map with highlighted Saint Lucia in the header, welcoming students before login.
- Four island-themed mathematics strand cards, retaining their original controls and sub-strand selections.
- An island passport with five milestones (Saint Lucia, Dominica, Grenada, Barbados, Antigua) showing actual completed online rounds, correct answers and perfect-round badges.
- Responsive mobile styling, accessible card selections and a decorative map illustration labelled as not to scale.

## Historical-site photographs in game practice
- The app now prefers **user-supplied historical-site photographs** for all 18 OECS sub-strands, with the existing original SVG scenes as a fallback when a photograph is unavailable.
- Photographs are packaged in `maths-quest-caribbean-heritage-photos-v5.3.zip`. To import without extracting manually: open the GitHub repository, click **Add file → Upload files**, upload the ZIP to the **repository root** of `main`, and commit it. The [GitHub Actions photograph importer](.github/workflows/import-heritage-photos.yml) will validate and extract all 18 required photographs plus the optional alternative image, commit them to `assets/sites/photos/` and remove the ZIP. In **Actions**, check that the **Import Maths Quest heritage photographs** run succeeds. The repository's GitHub Actions workflow token must have **Read and write permissions** (Settings → Actions → General → Workflow permissions).
- Review the rights and any required credits for uploaded photographs before public distribution.

## Previous illustrated heritage backgrounds
- Game Practice now displays a different historical Caribbean landmark scene for each of the 18 OECS sub-strands (one unique background per sub-strand). Whole-strand practice uses a default landmark from the current strand.
- The selected location and island appear in a readable caption above the questions.
- Original SVG illustrations remain bundled as fallback scenes if the matching photograph is not installed.
- Changing grade, strand, sub-strand or practice mode updates the presentation immediately. Formal Practice retains its plain background.
- Site illustrations are bundled in `assets/sites/`, so no additional image service or image-host account is required.

## V6 academic content and grading
- The additional question text and standards inherited from the previous draft banks are **automatically generated pilot material**. Teachers should review wording, answer accuracy, Bloom classification, local curriculum-standard mappings and appropriateness for each grade before formal assessment use. Evaluating a suggested method is not a substitute for written mathematical justification.
- Some original draft items contained duplicates; the expansion script repairs repeated prompts and a duplicated distractor. Review all updated questions before using them with pupils.
- Question-bank generator: `scripts/expand-bloom-v6.js`. Student-facing question diagrams: `question-visuals.js`.
- Since answer keys are included in public JSON for immediate learning feedback, students can inspect them; this is **practice software, not a secure exam platform**.

## PayPal payment links (manual verification)
Each annual subscription plan has a dedicated merchant-supplied PayPal payment URL:

| Plan | Annual price (XCD) | Students | PayPal |
| --- | ---: | ---: | --- |
| Student | EC$50.00 | 1 | https://www.paypal.com/ncp/payment/6EYCQ5NAGJEWN |
| Teacher | EC$125.00 | 35 | https://www.paypal.com/ncp/payment/F4UV3YD5WZ8RY |
| School | EC$500.00 | 400 | https://www.paypal.com/ncp/payment/LGMNRY8V6KK9U |

The QR codes provided by the owner have been recreated as resolution-independent SVGs in `assets/payment-qr/{student,teacher,school}.svg` using the decoded 33×33 black-and-white QR matrices. The website displays each QR graphic beside its assigned payment button; scanning and clicking open the same respective PayPal URL. The Student link was formerly shown as an unassigned general link; it is **now exclusively displayed in the Student pricing card**. Plan selection on the website is a link to a PayPal hosted payment page, not an automatic exchange of amount or currency. Users must verify that the PayPal page matches the intended amount and currency before paying. The PayPal-hosted prices have not been independently verified from the site.

**Payment status:** These are manual-payment links. No payment webhook/merchant API, automated receipt validation, subscription activation, renewal, or access enforcement is connected. A merchant administrator must confirm payment independently through a trusted PayPal account before access is granted. Do not activate from customer screenshots or unverified transaction IDs; never ask for passwords or card details. Future automatic activation requires authenticated, signature-verified, replay-safe payment confirmation and secure account linking.

## Annual subscription plans (prepared, not yet on sale)
The official one-year prices are:

| Plan | Price (XCD) | Term | Student accounts included |
| --- | ---: | --- | ---: |
| Student | EC$50.00 | 12 months | 1 |
| Teacher | EC$125.00 | 12 months | 35 |
| School | EC$500.00 | 12 months | 400 |

These prices are displayed on the homepage and registered in Supabase tables `mqc_subscription_plans` and `mqc_subscriptions`, with RLS protecting customers' subscription records. Browser accounts have read-only access to their own subscription status; creating paid entitlements requires a future trusted server/payment-webhook integration. This project provides a **merchant-supplied PayPal payment link** but does not automatically verify payments, restrict trial users, renew subscriptions or activate paid access. Student-account entitlements are configured as 1, 35 and 400 respectively. Limits are currently catalogue metadata only: payment checkout, school-to-class grouping and secure seat enforcement have **not yet** been implemented. Renewal conditions and school administrative features remain to be designed.

## CPEA Practice — free pilot (paid access after pilot)
The homepage includes a standalone **CPEA Practice** section. Its question controls are **open free to guests and signed-in users during the pilot**; paid access is retained for reinstatement afterward. The public-site question JSON has been deleted. The site calls `mqc_cpea_pilot_enabled` and `mqc_cpea_entitled` before retrieving the bank through `mqc_cpea_questions`; the SQL functions check free-pilot mode or paid membership.

- **352 curated multiple-choice items from 25 uploaded papers** (2008–2026, plus two undated district mock papers); **67 include source-based redrawn illustrations**. The five newest papers contributed 178 questions.
- Strand distribution: Number Sense **200**, Understanding Measurement **79**, Geometric Thinking **39**, Data Handling **34**.
- Filters: strand, source paper, year (including undated papers), search term and 10/20/all matching questions. Each item retains the original three-choice format or uses four choices for previously adapted past-paper questions, with clickable answers, feedback, an explanation and a source reference. Some written-response items are marked as adapted.
- Drawings include shaded-square and matchstick patterns, time clocks, area and perimeter figures, geometry diagrams, charts and tables. These are redrawn *practice visuals*, not guaranteed facsimiles of every figure in every source.
- The uploaded sources include Montessori Centre CPEA Mock 2022, District One and District 8 CPEA mocks 2026, two undated District VII and District 2 mocks, 2023–2024 Grade 5 annual assessments, and 2008–2019 Guyana National Grade Six papers. The combined bank is **practice content, not exclusively official CPEA examination questions**.
- All CPEA questions and answer keys are in the private `mqc_private.cpea_questions` table. The source code is `cpea-practice.js`, with visual rendering in `cpea-diagrams.js`. Old CPEA bank versions remain visible in public GitHub history; treat the content as study material, not a secure examination.
- Final answers are checked and scored through `mqc_cpea_submit`. Scores are stored in `mqc_cpea_results` and appear in enrolled teachers' dashboards and CPEA CSV exports. RLS restricts access to each pupil and their class teacher.
- All teacher accounts allow up to **35 class pupils**, including free pilot accounts; School subscriptions support up to **400 pupils across administrator-linked classes**; individual Student subscribers can create their account without a class code and access CPEA Practice after activation.
- The current bank is a **curated subset**, not every question in every exam. Items with unreadable figure details or ambiguous keys are excluded. Further teacher checking is required before treating it as an official assessment resource.
- PayPal payment links are **hidden during the free pilot** and do **not** activate paid access by themselves. There are presently no auto-activated customers. A trusted administrator must verify payment in PayPal and provision the corresponding subscription in Supabase.

For operational guidance see [Paid CPEA rollout](docs/CPEA-PAID-ROLLOUT.md).

## Maths Discovery Lab 2.0 — original interactive manipulatives
The student learning workspace now provides **12 independently implemented mathematics tools**, based on widely used mathematical models rather than copying or embedding third-party software:

| Discovery model | Maths strand/skill |
| --- | --- |
| Fraction Studio | Number Sense: fraction parts, comparison and operations |
| Pegboard Geometry | Geometric Thinking: polygons, coordinates, area and perimeter |
| Time Explorer | Measurement: clock hands, elapsed time and conversions |
| Maths Word Cards | Vocabulary: mathematical terms and their meaning |
| Number Chart | Number Sense: counting, patterns and multiples |
| Ten-Frame Builder | Number Sense: number bonds, grouping and early operations |
| Number Line | Number Sense: location, addition and subtraction jumps |
| Base-Ten Builder | Number Sense: place value and regrouping |
| Bead Rack | Number Sense: groups of five and ten |
| Array Multiplication | Number Sense: rectangular arrays and distributive property |
| Pattern Tiles | Geometry: polygons, patterns and symmetry |
| Maths Whiteboard | Reasoning, representing and mathematical working |

**Every tool has one independent ten-question mission**, with exactly two items at each of **Remember, Understand, Apply, Analyse and Evaluate** (120 independently written items). Questions give instant multiple-choice feedback and a local score /10 with a per-level breakdown. This is a pilot content set; teacher verification of accuracy, Bloom levels and OECS alignment is recommended.

Source files: `discovery-lab.js`, `data/discovery-missions.json`. No third-party software, source files, graphics, branding, API, or embed are used. The legacy EC dollar model remains available in the prior application code but is not offered in the new 12-tool lab. Model interactions are independent of assessment responses: students use the model to think and then select an answer. **Discovery mission scores are session-only and are not yet integrated into teacher reports or saved to Supabase**.

## OECS number-range calibration (December 2026)

The Game Practice and Formal Practice assessment banks were revised following pilot feedback about numbers being too small for the selected grade. Grades **2–6** now have recalibrated numeracy, operations, measurement, money and data items, alongside more demanding Grades 5–6 geometry tasks. Kindergarten and Grade 1 retain their smaller foundation-level quantities. Both modes load the same two updated question banks; whole-strand practice draws from multiple appropriate sub-strands.

For the exact distinctions between number-recognition, calculation and money ceilings in the uploaded OECS standards, see [OECS Game/Formal practice range map](docs/OECS-PRACTICE-RANGES.md). The 20-item and five-level Bloom distribution has been preserved for every grade/strand and accessible grade/sub-strand. This is a substantial pilot adjustment, not a substitute for a teacher's final content/standards audit.

## Learning content
- **560 whole-strand questions plus 2,280 sub-strand questions = 2,840 items across 142 twenty-question sets.**
- Select grade, strand, whole-strand or an age-appropriate sub-strand; choose game or formal practice.
- Exactly four questions at each level of **Remember, Understand, Apply, Analyse and Evaluate** for every available grade/strand/sub-strand set.
- Three answer options, immediate explanations, EC currency and interactive learning models. Where relevant, questions include original, responsive diagrams (number lines, arrays, clocks, bar charts, shapes, rulers, compass diagrams and more).
- Draft curriculum mappings and content: **teacher review is required before any formal or graded school use**.

## Online classroom pilot
- Supabase email/password authentication and email verification (when enabled).
- A six-character class code for each new teacher account.
- Students must enter a valid class code every time they sign in; student accounts belong to one class.
- All 20 assessment answers are graded by the database. Scores are recorded **out of 20**, and percentages are calculated as correct/20 × 100.
- Each new record stores per-Bloom-level marks (each **out of four**) for teacher reports and CSV exports; previous 10-question scores remain stored as scores out of 10, without a breakdown.
- Teachers see only students and results in their own classroom; download CSV reports.
- Data is synchronised through Supabase across internet-connected devices.

## Getting started
1. Download the repository and extract its files.
2. Open the folder in Visual Studio Code, then launch `index.html` using **Live Server** (do not use `file://`).
3. Choose **Create account**; create an adult-controlled test teacher account. Use a fictional display name and verify the test email if asked.
4. Sign in as the teacher and copy your class code.
5. Create a separate test student account with another test email and the teacher's class code.
6. Complete a 20-question practice assessment, log out, log in as teacher, and click **Refresh class results** to see the saved score.
7. Try the same flow from another device to verify cloud synchronisation.

The connected Supabase project also serves another application. Maths Quest uses isolated `mqc_` database tables. Read [supabase/README.md](supabase/README.md) before changing backend settings.

## Hosting
GitHub Pages can host the static website. Enable Pages under repository Settings → Pages and deploy the `main` branch root, if it is not already enabled. Set the appropriate Supabase Auth redirect URLs when publishing a permanent address.

## Pilot security and privacy limitations
- **Use fictional student names and adult-controlled test email accounts only.** Do not enrol real children until school/parental consent, privacy, security and data retention reviews are completed.
- Teacher account creation is currently self-serve for pilot testing; approval and school provisioning need to be added for real deployment.
- Class codes are join invitations, not passwords. Access to results is enforced using authenticated user IDs and row-level security.
- Public question JSON still contains answer keys for immediate learning feedback; this is not anti-cheat exam software.
- Account sign-up/sign-in and multi-device end-to-end tests must be completed before a school rollout.
- Online results do not automatically import older local-browser results.
- Assignment publishing and detailed administrative controls are not yet available.
