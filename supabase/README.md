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

The limits are currently catalogue metadata. They are **not enforced at class enrolment** until payment verification, school-wide class membership and secure subscription checks are implemented; this preserves current pilot enrolment behaviour.

**A merchant-supplied PayPal payment link is shown on the website, but no automated payment provider integration is connected.** Never activate subscriptions based on client-side JavaScript, an unsigned browser return URL or an unverified webhook. A future backend must validate payment provider signatures, prevent duplicate event processing and set entitlement validity from verified payments.

## PayPal manual-payment option
**Teacher PayPal link:** https://www.paypal.com/ncp/payment/F4UV3YD5WZ8RY is assigned to the **EC$125 annual Teacher plan, up to 35 students**. The previously supplied link (https://www.paypal.com/ncp/payment/6EYCQ5NAGJEWN) remains unassigned to a specific plan and appears on the website only as an expressly labelled general-purpose option. **School PayPal link:** https://www.paypal.com/ncp/payment/LGMNRY8V6KK9U is assigned to the **EC$500 annual School plan, up to 400 students**. The Student plan does not yet have a dedicated payment link. All payment links require merchant-side verification, and payments do not activate subscriptions automatically.

The annual pricing page links to the merchant-supplied PayPal checkout page: https://www.paypal.com/ncp/payment/6EYCQ5NAGJEWN. This is **one shared payment link**: selecting a plan in Maths Quest Caribbean does **not** prefill the PayPal amount. We could not verify the payment-page amount/currency from the available tooling. Customers must confirm that the PayPal screen displays their intended amount and currency before paying, and should stop if it differs.

The link currently supports **manual payment and follow-up verification only**. A completed PayPal payment does not create, confirm, renew or activate a subscription in Supabase automatically. Staff must validate transactions from a trustworthy PayPal merchant record before any manual subscription activation. Do not rely on screenshots or user-supplied transaction IDs alone; do not request passwords, card details or financial account credentials. Live automated activation requires a verified PayPal API/webhook integration, account linkage, idempotent event handling, cancellation, renewal, and protection against duplicate transactions.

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
