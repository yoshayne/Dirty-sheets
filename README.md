# Sleeping in Dirty Sheets — Casting Website

The casting call website for **Sleeping in Dirty Sheets**, a feature film written by Larry Everett.
Filming in Charleston, South Carolina.

- Official casting email: **sleepingindirtysheets26@gmail.com**
- Built with [Next.js](https://nextjs.org) (React). Audition emails are sent with [Brevo](https://www.brevo.com).

---

## 1. Audition sides (the seven PDFs)

The seven character PDFs are stored **in this repository**, in:

```
public/audition-sides/
├── smitty-audition-sides.pdf    (original pages 3–4)
├── tara-audition-sides.pdf      (original pages 5–6)
├── keithy-audition-sides.pdf    (original pages 7–8)
├── keisha-audition-sides.pdf    (original pages 9–10)
├── lisa-audition-sides.pdf      (original pages 11–12)
├── james-audition-sides.pdf     (original pages 13–14)
└── cynthia-audition-sides.pdf   (original pages 15–16)
```

On the live site each one is at an address like `/audition-sides/smitty-audition-sides.pdf`.
They download with the character's name in the file name, for example
`Smitty-Audition-Sides-Sleeping-in-Dirty-Sheets.pdf`.

**The original combined PDF** is kept at `source-assets/sleeping-in-dirty-sheets-casting-sides.pdf`.
That folder is *not* published by the website, and nothing links to it.

**All character information lives in one file: `data/characters.json`.** The character cards,
the download buttons, the form's character list, the email, and the PDF-splitting script all read it.

### Replacing the sides with a new version

1. Replace `source-assets/sleeping-in-dirty-sheets-casting-sides.pdf` with the new PDF (same file name).
2. If the page numbers changed, update `sourcePages` for each character in `data/characters.json`.
3. Run:

```bash
npm run split-sides
```

4. Check everything:

```bash
npm run verify
```

5. Commit and push. The site redeploys with the new PDFs.

---

## 2. Audition submission email (Brevo)

When an applicant submits the form, the server checks every field and file, then uses Brevo's
transactional email API to email the casting inbox (sleepingindirtysheets26@gmail.com) with:

- subject `SLEEPING IN DIRTY SHEETS — AUDITION SUBMISSION — [CHARACTER NAME]`
- the audition video link at the top, then name, email, phone, character, location, message, and date/time (Eastern time)
- the **headshot attached**, plus the acting resume if the applicant included one (the resume is optional)
- "Reply-To" set to the applicant, so pressing Reply answers them directly

The form only shows the success message if Brevo confirms that it accepted the email. If the email
service is not set up, the form shows a notice that online submissions are not live yet and tells
applicants to email the casting address. It never pretends a submission went through.

### Setup (one time, about 15 minutes)

1. **Create the API key.** Log in to Brevo → click your name (top right) → **SMTP & API** → **API Keys**
   tab → **Generate a new API key**. Copy it (it starts with `xkeysib-`).
   Use the **API key**, not the "SMTP key". The site does not use SMTP.
2. **Verify a sender address.** Brevo → **Senders, Domains & Dedicated IPs** → **Senders** → **Add a sender**.
   - **Quick start:** add `sleepingindirtysheets26@gmail.com` and click the confirmation link Brevo emails to it.
     This works, but because it is a free Gmail address, mail providers may treat it as less trustworthy.
     Check Spam, and mark the first email as "Not spam".
   - **Recommended for launch:** under **Domains**, add your website's domain, add the DNS records Brevo
     shows you, and wait until it is "Authenticated". Then use an address on that domain, e.g. `casting@yourdomain.com`.
3. **Allow your web host to use the key.** Brevo can block API calls from unknown IP addresses, and hosts
   like Vercel use changing IP addresses. Go to Brevo → your name → **Security** → **Authorised IPs** and
   **turn off IP blocking** (or "Deactivate blocking"). If you skip this, submissions fail with an
   "unrecognised IP address" error, and the form correctly tells applicants their audition was NOT sent.
4. **Add the settings to your host** (on Vercel: *Project → Settings → Environment Variables*), then redeploy:

| Name | Value |
|---|---|
| `BREVO_API_KEY` | the key from step 1 (`xkeysib-…`) |
| `BREVO_SENDER_EMAIL` | the verified sender address from step 2 |
| `BREVO_SENDER_NAME` | *(optional)* defaults to `Sleeping in Dirty Sheets Casting` |

Optional: `NEXT_PUBLIC_SITE_URL` = your site's full address (e.g. `https://www.yourdomain.com`), used for link previews.

**Never put the API key in the code or commit it to GitHub.** It is only read on the server. To test on
your own computer, copy `.env.example` to `.env.local` and fill it in (`.env.local` is ignored by git).

5. **Test it:** submit an audition on the live site using your own details, and confirm the email arrives
   at sleepingindirtysheets26@gmail.com (check Spam the first time). Brevo → **Transactional** → **Logs**
   shows every email it sent and whether it was delivered.

**If a submission fails,** the reason is written to your host's server logs (on Vercel: *Project → Logs*)
as a line starting with `[audition] Email delivery failed:`.

### Upload rules

| Item | Allowed | Max size |
|---|---|---|
| Headshot | JPG or PNG (WEBP is converted to JPG automatically) | 2.5 MB (large phone photos are shrunk automatically in the browser) |
| Acting resume *(optional)* | PDF, DOC, DOCX | 1.5 MB |
| Audition video | A **link** (YouTube unlisted, Vimeo, Dropbox, etc.) | — |

These limits keep each submission under the ~4.5 MB request limit of hosts like Vercel and well within
Brevo's attachment limits, so the headshot and resume are **always sent as attachments**. Applicants
are not asked to upload video files.

### Spam protection

- A hidden "honeypot" field that bots tend to fill in.
- Submissions made faster than 5 seconds after the page loads are rejected.
- Rate limit: 5 submissions per 15 minutes per internet address (per server instance).
- File types are checked by their actual contents, not just the file name.

---

## 3. Contact details

Change the casting email, subject-line instruction, or production location in **`lib/site.ts`**.
Every email link and contact button on the site uses that file.

---

## 4. Social share image

When the site link is shared (Facebook, Instagram DMs, iMessage, X, LinkedIn, WhatsApp, text messages),
the preview shows `public/images/social-share-2027.jpg` (1200 × 630). The preview settings are in `app/layout.tsx`.

- On Vercel the full image address is filled in automatically. On another host, or when you use your own
  domain, set `NEXT_PUBLIC_SITE_URL` to the site's address (e.g. `https://www.yourdomain.com`) so previews
  point to the right place.
- To replace the image, save a new 1200 × 630 JPG under the same name and redeploy.
- Facebook keeps old previews for a while. After a change, paste the link into
  https://developers.facebook.com/tools/debug/ and click **Scrape Again**.

## 5. Running and deploying

Requires [Node.js](https://nodejs.org) 18.18 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000.

**Deploying:** the easiest host is [Vercel](https://vercel.com): import this GitHub repository, add the
environment variables from section 2, and deploy. Any host that runs Next.js works.

| Command | What it does |
|---|---|
| `npm run dev` | Run the site locally |
| `npm run build` | Build for production |
| `npm start` | Run the production build |
| `npm run split-sides` | Re-create the seven PDFs from the original combined PDF |
| `npm run verify` | Check the seven PDFs, the casting email address, and that no outside file-sharing links remain |

## Project layout

```
app/page.tsx                       The website page (all sections)
app/components/AuditionForm.tsx    The audition submission form
app/api/submit-audition/route.ts   Server: checks the submission and sends the email
lib/site.ts                        Casting email, location, upload limits
lib/email.ts                       Builds and sends the email through Brevo
lib/validation.ts                  Server-side checks for every field and file
data/characters.json               The seven characters (single source of truth)
public/audition-sides/             The seven audition PDFs
public/images/                     Poster, hero and character images
source-assets/                     Original combined PDF (not public)
scripts/                           PDF split and verification scripts
```
