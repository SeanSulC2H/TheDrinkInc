# The Drink Inc. website

A responsive static website built with HTML, CSS and vanilla JavaScript.

## Preview locally
1. Unzip the project.
2. Open `index.html` in a browser.

For a more reliable local preview, run a simple local server from this folder:
- Python: `python -m http.server 8000`
- Then visit `http://localhost:8000`

## Before publishing
- Confirm the business name, service details and geographic coverage.
- Replace the CSS illustration and gallery placeholder panels with real, authorised event/product photography.
- Set up the enquiry email (see "Enquiry form email setup" below).
- Add a privacy policy and cookie notice if required by the analytics/marketing tools you add.
- Review all copy and claims for accuracy.

## Deploy to Cloudflare Pages
1. Create a GitHub repository and upload the contents of this folder.
2. In Cloudflare, go to Workers & Pages → Create → Pages → Connect to Git.
3. Select the repository.
4. For a plain static site, leave the build command empty and set the output directory to `/` (or `.` if requested by the dashboard).
5. Deploy.
6. In the Pages project, add `thedrinkinc.ie` as a custom domain and follow the DNS prompts.

This is a first visual draft. It uses no build tools or framework.

## Enquiry form email setup (Cloudflare)
The form posts to `functions/api/enquiry.js`, which Cloudflare Pages runs automatically and which emails each enquiry to you.

1. **Verified address:** Cloudflare dashboard > Compute > Email Service > Email Routing > Destination Addresses. Add `info@thedrinkinc.ie` (it must be a real inbox you can open) and click the verification link Cloudflare emails you.
2. **Sending domain:** Email Service > Email Sending > Onboard Domain. Use a subdomain such as `forms.thedrinkinc.ie` if your normal email runs elsewhere. Cloudflare adds the DNS records.
3. **API token:** My Profile > API Tokens > Create custom token with one permission, Account > Email Sending > Edit, limited to your account.
4. **Turnstile (spam protection):** dashboard > Turnstile > Add widget for your domain. Put the site key in `index.html` (replace `YOUR_TURNSTILE_SITE_KEY`) and keep the secret key for step 5.
5. **Pages project > Settings > Variables and Secrets**, add:
   - `CF_ACCOUNT_ID`: your account ID
   - `CF_EMAIL_TOKEN`: the token from step 3 (as a secret)
   - `ENQUIRY_FROM_EMAIL`: e.g. `enquiries@forms.thedrinkinc.ie`
   - `RECIPIENT_EMAIL`: optional, defaults to `info@thedrinkinc.ie` (must be the verified address from step 1)
   - `TURNSTILE_SECRET_KEY`: the Turnstile secret (as a secret)
6. Redeploy (variables only apply to new deployments), then send a test enquiry.

Cloudflare's email-sending features and limits can change, so check the Email Service docs if a step looks different.
