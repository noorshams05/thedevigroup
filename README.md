# The Devi Group website

Static site (HTML / CSS / vanilla JS) + one Vercel serverless function for the forms. No build step. Fast by default.

## Deploy to Vercel
**Option A - CLI (fastest):** unzip, open a terminal in the folder, run `npx vercel --prod`, accept the defaults.
**Option B - GitHub:** push this folder to a GitHub repo, then Vercel -> Add New Project -> Import. Framework preset: *Other*.

## Make the forms send email (required before launch)
1. Create a free account at resend.com and verify the domain thedevigroup.com (add the DNS records Resend shows).
2. In Vercel -> Project -> Settings -> Environment Variables add:
   - `RESEND_API_KEY` = your Resend API key
   - `INQUIRY_TO_EMAIL` = where leads go (comma-separate multiple)
   - `FROM_EMAIL` = `The Devi Group <leads@thedevigroup.com>` (optional)
3. Redeploy. Test both forms (Contact page and Referral Partners page).

## Connect the domain (GoDaddy)
Vercel -> Project -> Settings -> Domains -> add `thedevigroup.com` and `www.thedevigroup.com`.
Then in GoDaddy -> DNS, add exactly the records Vercel shows (typically an A record for `@` and a CNAME for `www`).
Register the domain under Tania's own GoDaddy account so she owns it.

## Fill in the blanks - `assets/config.js`
Email, phone, booking link (Calendly etc.), hours, service area, social links. Empty values hide automatically.

## Photos - `assets/photos/`
See `assets/photos/README.txt` for the exact file names and shot list. Use real photos only.

## Confirm with Tania before launch
- Services list and whether to show any pricing (currently "custom, quoted after review")
- Service area and business hours
- Contact email / phone, social links, booking link
- The "How it works" steps, "Why The Devi Group" bullets and Referral Partner copy (written as reasonable defaults)
- The LegitScript non-affiliation disclaimer and the Disclaimers & Privacy page (have counsel review)
- Approved testimonials (none are shown; do not add unapproved quotes)

## Design system (v2)
- Fonts are **self-hosted** in `assets/fonts/` (Bodoni Moda + Instrument Sans, SIL Open Font License). No Google Fonts request, so the site stays fast and private.
- Colours and gold gradient are CSS variables at the top of `assets/style.css` (`--navy`, `--deep`, `--sky`, `--g1/g2/g3`). Change them there.
- Motion: intro curtain (home, once per session), word-by-word headline reveal, animated bank-routing graphic, gold marquee, cursor spotlight on service cards, scroll-linked process timeline, magnetic buttons. All of it switches off automatically for visitors who set "reduce motion".
- Photo slots show an animated gold line-art panel until you add the real photo with the file name listed in `assets/photos/README.txt`; the photo then replaces the panel automatically.

## Structure
index, about, services, peptide-merchants, partners, faq, contact, legal, 404 .html - `assets/` (css, js, logos, photos) - `api/inquiry.js` - `vercel.json`
