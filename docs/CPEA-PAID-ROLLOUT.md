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

# Maths Quest Caribbean — Paid CPEA Operations

## Subscription prices and limits

| Plan | One-year price | Accounts |
| --- | ---: | ---: |
| Student | EC$50.00 | One individual student |
| Teacher | EC$125.00 | Up to 35 class students |
| School | EC$500.00 | Up to 400 students across assigned teachers |

PayPal checkout links are displayed in the subscription cards. **The links are not automated webhooks or proof of purchase.** Amount, currency, payee and completed transaction must be checked in the business's own authenticated PayPal merchant dashboard.

## Safe activation sequence

1. The person registers a Maths Quest account, using a Teacher account for a classroom, or an individual Student account without a class code. A School's owner must have an authenticated account and have its teachers provisioned by a trusted operator.
2. A trusted administrator verifies a **completed and settled** PayPal transaction in the merchant dashboard. Confirm the **specific plan**, actual **currency**, payment total, uniqueness of transaction and authenticated account to be activated. Do not rely on payment screenshots or an email sent by a buyer.
3. Only from the authorised Supabase SQL editor, populate a row like the following. Never embed service-role credentials or this administrative action in the website.

```sql
-- Administrative example only. Do not execute until the payment is independently verified.
begin;
insert into public.mqc_subscriptions (
    account_id, plan_code, status, starts_at, ends_at,
    provider, provider_subscription_id
) values (
    '<verified-auth-user-uuid>'::uuid,
    'teacher', -- student | teacher | school
    'active',
    now(), now() + interval '1 year',
    'paypal',
    '<unique-merchant-verified-paypal-transaction-id>'
);
commit;
```

The database enforces uniqueness of non-null provider transaction identifiers. Use the actual matched account ID and original PayPal merchant transaction ID. The administrator must also monitor refunds and chargebacks and revoke/expire the subscription where appropriate. No live automatic refund, webhook, renewal, or manual-review interface has been delivered.

To assign existing teacher accounts to a paid school, after confirming the teacher belongs to that school:

```sql
-- Administrative example; verified school and teacher UUIDs only.
insert into public.mqc_school_teacher_memberships (school_owner_id, teacher_id)
values ('<verified-school-owner-uuid>'::uuid, '<verified-teacher-uuid>'::uuid)
on conflict do nothing;
```

Only trusted administrators can write school memberships or subscription rows. The service checks current subscription status and dates **on every paid question fetch and each completed assessment submission**. A teacher's class is capped at 35 new students for an active Teacher plan; all linked classes combined are capped at 400 for an active School plan. Existing pilot users who exceed those totals need administrative resolution before paid CPEA access can be granted.

## Scores and reports

- Students receive immediate four-choice feedback. The completed round is checked again on the server and saved to `public.mqc_cpea_results`.
- Classroom teachers view only their enrolled students' CPEA scores in **Teacher island headquarters → CPEA Practice results**. They can export those scores as CSV.
- Individual Student subscribers may use CPEA without a teacher code. They have no teacher classroom reports and cannot use the original class-bound formal-assessment scoring until that separate workflow is extended.
- New question assets are stored only in `mqc_private.cpea_questions`. The previous public JSON was removed from the current GitHub branch; earlier Git commits may remain accessible.
- This bank is a curated, reviewed subset with source-adapted diagrams; it is not an official CPEA examination or a guarantee that all graphics in every original paper have been converted.

## Required launch tests

- Without signing in, the CPEA section remains locked and public Data API calls cannot download questions or alter results.
- Signed in with no active paid subscription, CPEA remains locked.
- After a merchant-verified active subscription is provisioned, question delivery succeeds and strand/year filtering works.
- Submit a 10- or 20-question round; confirm the database score and teacher report agree, including CSV.
- Confirm an expired or cancelled subscription cannot load questions or submit results.
- Confirm a Teacher plan rejects a 36th class enrollment and a School plan rejects a 401st student across member teachers.
- Confirm individual Student plan access, teacher access restrictions, and school membership routing work with fictional accounts.
- Before a real school launch, complete minor-data privacy review, secure account recovery and a live multi-device end-to-end test.
