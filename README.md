# Maths Quest Caribbean — V5.4 Lesser Antilles map edition

A Caribbean-themed mathematics practice app for Kindergarten through Grade 6, with four OECS content strands and teacher-specific online classrooms.

## Lesser Antilles map asset
The user-supplied **Lesser Antilles** image replaces the decorative Caribbean SVG map in the website hero, all four strand map thumbnails, the student island-progress map and the teacher-area map decoration.

To install the exact uploaded map into the hosted site, upload `maths-quest-map-upload.zip` at the root of the GitHub repository on `main`. The included GitHub Actions workflow `.github/workflows/install-caribbean-map.yml` validates the archive, extracts `assets/caribbean-map-user.webp` and commits it. It automatically deletes the temporary ZIP. The old `assets/caribbean-map.svg` remains as a fallback during installation.

The photographic historic-site Game Practice backgrounds are separate and are **not changed** by this map update.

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

## Learning content
- 280 whole-strand questions plus 1,140 sub-strand questions = 1,420 items across 142 ten-question sets.
- Select grade, strand, whole-strand or an age-appropriate sub-strand; choose game or formal practice.
- Three answer options, immediate explanations, Bloom labels, EC currency and interactive learning models.
- Draft curriculum mappings and content: **teacher review is required before any formal or graded school use**.

## Online classroom pilot
- Supabase email/password authentication and email verification (when enabled).
- A six-character class code for each new teacher account.
- Students must enter a valid class code every time they sign in; student accounts belong to one class.
- Assessment answers are checked and scores calculated by the database.
- Teachers see only students and results in their own classroom; download CSV reports.
- Data is synchronised through Supabase across internet-connected devices.

## Getting started
1. Download the repository and extract its files.
2. Open the folder in Visual Studio Code, then launch `index.html` using **Live Server** (do not use `file://`).
3. Choose **Create account**; create an adult-controlled test teacher account. Use a fictional display name and verify the test email if asked.
4. Sign in as the teacher and copy your class code.
5. Create a separate test student account with another test email and the teacher's class code.
6. Complete a 10-question practice assessment, log out, log in as teacher, and click **Refresh class results** to see the saved score.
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
