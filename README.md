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
V4 includes six original, lightweight editorial SVG illustrations in `assets/visuals/` (hero and five service visuals). They are illustrations, not stock photos. The founder uses an experience panel until an approved real headshot is supplied. See `assets/photos/README.txt` for future photo suggestions.

## Confirm with Tania before launch
- Services list and whether to show any pricing (currently "custom, quoted after review")
- Service area and business hours
- Contact email / phone, social links, booking link
- The "How it works" steps, "Why The Devi Group" bullets and Referral Partner copy (written as reasonable defaults)
- The LegitScript non-affiliation disclaimer and the Disclaimers & Privacy page (have counsel review)
- Approved testimonials (none are shown; do not add unapproved quotes)

## Structure
index, about, services, peptide-merchants, partners, faq, contact, legal, 404 .html - `assets/` (css, js, logos, photos) - `api/inquiry.js` - `vercel.json`

## V4 update
Client revisions: warmer imagery; five separate services; Business Consulting; community impact; reordered navigation. Existing domain, form API and configuration remain unchanged. Deploy into the existing Vercel project.
