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

# Maths Quest Caribbean V6 online assessment backend

**Project deployed:** Supabase project `szuszyrcnyfpjhgdlhmm` (shared with an existing application). Maths Quest tables all use the `mqc_` prefix so unrelated project data is untouched.

## Already deployed

- `mqc_teachers`, `mqc_classes`, `mqc_students`, `mqc_results`, `mqc_answer_keys`
- 2,840 private answer keys across 142 twenty-question assessments, balanced at four questions per Bloom level
- Authenticated RPCs: `mqc_setup_teacher`, `mqc_join_student`, `mqc_verify_student_class`, `mqc_submit_round`
- Row-level access policies for students (own records) and teachers (only their own class)
- Browser code in `online.js` uses the public **publishable** Supabase key. Never embed a secret/service-role key in this repository.

## How to test (fictional profiles only)

1. Open the website using VS Code Live Server. A network connection to Supabase is required.
2. Choose **Create account**, enter an adult-controlled test email, an appropriate test password, and a fictional teacher display name. Press **Teacher login**.
3. If email confirmation is enabled, verify the email, return to the site, choose **Sign in**, and enter the email and password. Provide the same display name if this is the first confirmed login.
4. Copy the teacher's six-character code.
5. Sign out. Create a separate student test account (another reachable test email), enter a fictional student name and the teacher's code, and press **Student login**.
6. Complete a twenty-question strand or sub-strand activity, then finish the round to submit it to the online database.
7. Sign out and sign in as the teacher. Press **Refresh class results**. The student and graded assessment should appear.
8. Repeat from a different device to verify that classroom results synchronise.

## Subscription catalogue (December 2026)
The subscription plans are `student` EC$50 (1 student), `teacher` EC$125 (35 students), and `school` EC$500 (400 students), each for 12 months, stored as 5000, 12500 and 50000 XCD cents in `mqc_subscription_plans`. The `student_limit` column holds respectively 1, 35 and 400. The `mqc_subscriptions` table is ready for verified, admin/server-managed payments and entitlement periods. It enables row-level security with a read-only policy for the account owner; anonymous users cannot read individual subscription rows, and browser clients cannot create or update subscriptions.

For classes covered by an active Teacher or School subscription, new-student enrolment is now capped at 35 students per teacher or 400 across the assigned school classes. Other pilot classes retain their existing enrolment behaviour; CPEA access is still unavailable without a verified active paid subscription.

**A merchant-supplied PayPal payment link is shown on the website, but no automated payment provider integration is connected.** Never activate subscriptions based on client-side JavaScript, an unsigned browser return URL or an unverified webhook. A future backend must validate payment provider signatures, prevent duplicate event processing and set entitlement validity from verified payments.

## PayPal payment links (manual verification)
Each annual subscription plan has a dedicated merchant-supplied PayPal payment URL:

| Plan | Annual price (XCD) | Students | PayPal |
| --- | ---: | ---: | --- |
| Student | EC$50.00 | 1 | https://www.paypal.com/ncp/payment/6EYCQ5NAGJEWN |
| Teacher | EC$125.00 | 35 | https://www.paypal.com/ncp/payment/F4UV3YD5WZ8RY |
| School | EC$500.00 | 400 | https://www.paypal.com/ncp/payment/LGMNRY8V6KK9U |

The QR codes provided by the owner have been recreated as resolution-independent SVGs in `assets/payment-qr/{student,teacher,school}.svg` using the decoded 33×33 black-and-white QR matrices. The website displays each QR graphic beside its assigned payment button; scanning and clicking open the same respective PayPal URL. The Student link was formerly shown as an unassigned general link; it is **now exclusively displayed in the Student pricing card**. Plan selection on the website is a link to a PayPal hosted payment page, not an automatic exchange of amount or currency. Users must verify that the PayPal page matches the intended amount and currency before paying. The PayPal-hosted prices have not been independently verified from the site.

**Payment status:** These are manual-payment links. No payment webhook/merchant API, automated receipt validation, subscription activation, renewal, or access enforcement is connected. A merchant administrator must confirm payment independently through a trusted PayPal account before access is granted. Do not activate from customer screenshots or unverified transaction IDs; never ask for passwords or card details. Future automatic activation requires authenticated, signature-verified, replay-safe payment confirmation and secure account linking.

## Paid CPEA Practice: schema and security
- `mqc_private.cpea_questions` contains **352 sourced questions** across all four strands, including **67 illustration descriptors**; `anon` and `authenticated` have no direct SELECT access.
- `public.mqc_cpea_entitled()` checks current paid status against trusted, administrator-managed `mqc_subscriptions` records. Active means `status='active'`, `starts_at <= now()`, `ends_at > now()`.
- `public.mqc_cpea_questions()` only returns questions when free pilot is enabled or the above paid-status check succeeds (and includes answers because this is practice, not a proctored examination).
- `public.mqc_cpea_submit(p_strand,p_answers)` verifies source question IDs, four-choice answers and paid access; the server saves the authoritative count in `mqc_cpea_results`.
- `mqc_cpea_results` permits individual learners to read their own completed rounds, and teachers to read only results belonging to students in their own class. The website displays these in the teacher dashboard and offers a separate CPEA CSV.
- `mqc_individual_students` and `mqc_register_individual_student` allow direct individual Student subscribers to register without a teacher code. They are restricted to CPEA Practice rather than the original classroom scoring workflow.
- Every Teacher account is limited to **35 enrolled students**, regardless of subscription or free pilot; an active School plan is limited to **400 students across classes whose teachers are explicitly assigned to the school**. Existing pilot accounts retain ordinary login behavior, but do not unlock CPEA unless covered by a subscription.
- `mqc_school_teacher_memberships` is an admin-only association table. School links and payments must be independently verified before a trusted operator creates them. This is not a self-service school console yet.
- The previous public CPEA JSON was deleted from the current GitHub branch, but historical commits may still contain the old material; access gating protects the current Supabase bank, not public Git history.
- PayPal links alone do not prove payment, and no webhook or automatic entitlement activation is deployed. No subscription records were activated as part of the implementation.

## Security and outstanding production work

- Teacher signup is self-serve during this pilot. School administrators must verify/approve teacher accounts before real students are enrolled.
- Minors must **not** use this pilot with real identifying information until parental/school consent, privacy review, retention/deletion controls, abuse prevention, email deliverability and authentication testing are completed.
- Class codes are invitations **not authentication secrets**. Email/password authentication and database policies restrict access.
- The question bank currently ships answer indices in public JSON files for immediate learning feedback. Therefore this is a **practice** product, not an anti-cheat secure formal examination.
- The initial `001_initial_schema.sql` was a draft **and has not been applied**. Do **not** apply it to this shared project; use the deployed `mqc_` tables instead.
- Existing local-browser results are not imported into online accounts.
- Scores are computed in the database from 20 submitted answer selections. Each question earns 1 mark; grades are out of 20 and each Bloom level is out of 4. Direct table writes are denied to web clients.
- Per-level marks are saved as `bloom_scores` in `mqc_results` for all new twenty-question submissions. Earlier records with 10 questions remain intact, without level-by-level breakdowns.
- `mqc_answer_keys.bloom_level` stores the verified level of each question. The grading RPC rejects incomplete answer sets and mismatched question IDs.
- Assessments are not yet assigned or published by teachers. The assessment creator is a preview.
- Supabase project has unrelated existing security-advisor warnings; review separately without changing the other application's schema.
