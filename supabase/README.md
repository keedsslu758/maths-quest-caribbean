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

# Math Quest Caribbean V6 online assessment backend

**Project deployed:** Supabase project `szuszyrcnyfpjhgdlhmm` (shared with an existing application). Math Quest tables all use the `mqc_` prefix so unrelated project data is untouched.

## Already deployed

- `mqc_teachers`, `mqc_classes`, `mqc_students`, `mqc_results`, `mqc_answer_keys`
- 5,720 private scoring records across 143 pairs of sets
- Authenticated RPCs: `mqc_setup_teacher`, `mqc_join_student`, `mqc_verify_student_class`, `mqc_submit_round`
- Row-level access policies for students (own records) and teachers (only their own class)
- Browser code in `online.js` uses the public **publishable** Supabase key. Never embed a secret/service-role key in this repository.

## Scoring and deployment

The operator loads the private answer records into `mqc_private.review_keys` before deploying changes to the banks. Each key combines form 0 (game) or 1 (formal) with the grade, strand, sub-strand or all, and zero-based index within the set. Never publish the private load file. Validate both forms with the same database transaction and roll back test results. Reordering or editing options requires matching scoring records.

Formal rounds use `mqc_submit_formal` after all twenty responses. The response contains the score and explanations. Game and CPEA practice provide immediate feedback and have public answers. Guest rounds are local. Browser-reported activities are unverified.

The two edge functions accept browser requests from https://keedsslu758.github.io and independently authenticate callers. Teacher approval must precede classroom enrolment. Test payment and enrolment from the production origin with authorised test accounts.

## Subscription catalogue

| Plan | PayPal amount | Access | Account limit |
| --- | --- | --- | --- |
| Student | US$10 | 9 months | 1 |
| Teacher | US$56 | 12 months | 35 |
| School | US$185 | 12 months | 400 |

The pilot remains free. The USD catalogue in `mqc_usd_checkout` drives PayPal. The matching `mqc_subscription_plans` catalogue provides seat limits. Confirm both catalogues before changing prices. Completed payments must pass server verification. Old XCD links and QR codes are retired.

## Paid CPEA Practice: schema and security
- `mqc_private.cpea_questions` contains **352 sourced questions** across all four strands, including **67 illustration descriptors**; `anon` and `authenticated` have no direct SELECT access.
- `public.mqc_cpea_entitled()` checks current paid status against trusted, administrator-managed `mqc_subscriptions` records. Active means `status='active'`, `starts_at <= now()`, `ends_at > now()`.
- `public.mqc_cpea_questions()` only returns questions when free pilot is enabled or the above paid-status check succeeds (and includes answers because this is practice, not a proctored examination).
- `public.mqc_cpea_submit(p_strand,p_answers)` verifies source question IDs, four-choice answers and paid access; the server saves the authoritative count in `mqc_cpea_results`.
- `mqc_cpea_results` permits individual learners to read their own completed rounds, and teachers to read only results belonging to students in their own class. The website displays these in the teacher dashboard and offers a separate CPEA CSV.
- `mqc_individual_students` and `mqc_register_individual_student` allow direct individual Student subscribers to register without a teacher code. They are restricted to CPEA Practice rather than the original classroom scoring workflow.
- Every Teacher account is limited to **35 enrolled students**, regardless of subscription or free pilot; an active School plan is limited to **400 students across classes whose teachers are explicitly assigned to the school**. Existing pilot accounts retain ordinary login behavior, but do not unlock CPEA unless covered by a subscription.
- `mqc_school_teacher_memberships` is an admin-only association table. An active school owner can manage links by teacher ID through mqc_school_panel. The database checks plan ownership and seats.
- The previous public CPEA JSON was deleted from the current GitHub branch, but historical commits may still contain the old material; access gating protects the current Supabase bank, not public Git history.

## Classroom and retention

The classroom migration restricts publishing to the teacher of the current class. Each assignment counts any matching graded round submitted since publication, including matching practice started outside the checklist. Identical open assignments can share a completion. Due dates are reminders. Mastery uses the report window and current form composition. Practice logs remain unverified.

The administrator console previews records older than 12 months across all classes. Typing the displayed confirmation deletes those activity, assessment and CPEA rows. No automatic purge runs. Clearing personal activity retains graded assessments and login details. Email recovery requires the production site URL in Supabase Auth redirects.

## PayPal notifications

Register https://szuszyrcnyfpjhgdlhmm.supabase.co/functions/v1/mqc-paypal-webhook on the corresponding live PayPal app for PAYMENT.CAPTURE.REFUNDED, PAYMENT.CAPTURE.REVERSED and CUSTOMER.DISPUTE.RESOLVED. Set MQC_PAYPAL_WEBHOOK_ID in Supabase secrets. The handler checks the signature with PayPal and fetches the event before cancelling active subscriptions matching a capture. Any refund including a partial refund cancels access. Buyer-favour resolutions also cancel access. The function returns 503 until live checkout and the webhook ID are configured. Reconcile out-of-order events against PayPal before launch.
