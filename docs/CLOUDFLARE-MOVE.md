# Moving Math Quest to Cloudflare Pages

## 1. Merge
Merge the `cloudflare-move` branch into `main`. The GitHub Pages site keeps working.

## 2. Create the Cloudflare site
1. Sign up at https://dash.cloudflare.com.
2. Workers & Pages > Create application > continue to Pages > Import an existing Git repository.
3. Authorise GitHub and choose `maths-quest-caribbean`.
4. Settings:
   - Production branch: `main`
   - Framework preset: None
   - Build command: `bash scripts/build-site.sh`
   - Build output directory: `dist`
5. Save and Deploy, then copy the address (ends in `.pages.dev`).

## 3. Allow the new address in Supabase (project szuszyrcnyfpjhgdlhmm)
- Authentication > URL Configuration > Redirect URLs: add `https://YOUR-SITE.pages.dev/**`.
  Leave the Site URL alone: another application shares this project.
- Edge Functions > Secrets: add `MQC_SITE_ORIGINS` = `https://YOUR-SITE.pages.dev` (no trailing slash).
- Redeploy the `mqc-paypal` and `mqc-class-student` functions from `supabase/paypal.ts`
  and `supabase/student.ts`, keeping "Verify JWT" off (each checks the sign-in itself).

## 4. Test on the new address with test accounts
- Teacher sign-in, class code, enrol a test pupil.
- Pupil sign-in, finish one round, check it shows on the teacher dashboard.
- Password reset email returns to the new address.
- CPEA Practice, pictures, coins and the welcome video load.
- Optional file check: `SITE_URL=https://YOUR-SITE.pages.dev/ node tests/release.cjs --live`

## 5. Switch over
Give schools the new address only. Browser-saved items (settings, passport stamps) do not
carry over; online accounts and scores do. Turn off GitHub Pages once nobody uses the old link.
