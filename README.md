# harknesstraining.com

Six pages, one stylesheet, two scripts. No build step: upload this folder as-is to GitHub Pages.

| Page | File | Live address |
| --- | --- | --- |
| Home | `index.html` | harknesstraining.com |
| Open Lab | `open-night.html` | harknesstraining.com/open-night |
| Pricing | `pricing.html` | harknesstraining.com/pricing |
| Book a demo | `demo.html` | harknesstraining.com/demo |
| Custom programs | `custom.html` | harknesstraining.com/custom |
| After Open Lab (QR code) | `next.html` | harknesstraining.com/next |

## The one place to edit: `assets/site.js`

The top of the file holds every link and the Open Lab schedule.

- `luma`: the Luma calendar, `https://luma.com/harknesstraining`. Session buttons use `lumaEvents` when that date has its own event page. Any other date, and the "See every Open Lab date" link, use this calendar. Registration is only on Luma. The site does not keep a second Open Lab sign-up form.
- `formspree`: paste the Formspree form ID (the part after `formspree.io/f/`). Until then, forms open an email to hello@ with the details filled in.
- `social`: LinkedIn, YouTube and X links. An icon only appears once its link is filled in.
- `demoBooking`: the Google Calendar booking link (already set).
- `demoEmbed`: optional. In Google Calendar, open the appointment schedule, choose Share → Website embed → Inline, and paste the long URL (it ends in `?gv=true`). The demo page then shows the calendar on the page.
- `openNight`: first date (Oct 29), every 3 weeks, 4 upcoming dates shown. Every Open Lab has an online session (12:00–1:30 PM). From `inPersonFrom` (Dec 1, 2026) the first Open Lab of each month also has an in-person session (6:00–7:30 PM in El Segundo, CA; the address goes out after registration). Past dates drop off automatically. To cancel a date, add it to `skip`, e.g. `skip: ["2026-12-31"]`.
- `lumaEvents`: the live sessions, keyed by `YYYY-MM-DD|online` or `YYYY-MM-DD|inperson`. Each value has the public `url` (`https://luma.com/...`) and the `evt-` id Luma's checkout modal needs. Save a seat opens that checkout on the page. The public URL stays on the link if the widget does not load.

## Share preview, icon and phone bar

- `assets/og.png` is the card that shows when someone shares a link in Slack, iMessage, LinkedIn or email. Every page points to it at `https://harknesstraining.com/assets/og.png`, so it appears once the site is live on that domain.
- `assets/favicon.svg` is the browser-tab icon; `assets/apple-touch-icon.png` is the home-screen icon on iPhone.
- On phones, a bar with Save a seat and Book a demo slides up after the first scroll and hides near the footer.

## Luma registration questions

Use the same questions on each event:
1. Name, work email, company, role
2. What conversation do you want to practice? (required)
3. Is your manager or a leader coming to watch?
4. How did you hear about us?

## Formspree

Open Lab registration is on Luma, one event per session, so headcount stays in one place. The site forms that remain (contact, the pricing estimate, custom program inquiries, after-Open-Night, and the demo "how did you hear about us" note) still post to the Google Sheet. Each submission arrives with a subject line saying which form it came from. To also send the estimate to the buyer automatically, turn on Formspree's autoresponse (a paid plan feature); otherwise reply by hand.

## Go live

1. On GitHub, create the organization `harknesstraining`, then a public repo named `harknesstraining.github.io`.
2. Upload every file in this folder (keep the `assets` folder).
3. Repo Settings → Pages → Source: deploy from the `main` branch, root folder. Custom domain: `harknesstraining.com`.
4. In GoDaddy DNS, add A records for `@` pointing to 185.199.108.153, 185.199.109.153, 185.199.110.153 and 185.199.111.153, and a CNAME for `www` pointing to `harknesstraining.github.io`. Remove any old A records or forwarding.
5. Once GitHub shows the domain as verified, tick "Enforce HTTPS".
6. Remove any old pages that still carry child-welfare copy.
7. From a personal email account, test: each Save a seat button, Book a demo, the contact form, and the estimate form.
8. Point the QR code on the 4×6 card at `https://harknesstraining.com/next`.

## Browser caching

Pages load `assets/site.css?v=N` and `assets/site.js?v=N`. After changing either file, raise `N` on every page that loads it so returning visitors get the new version instead of a stale copy. `site.js` is currently `?v=64`. `site.css` is currently `?v=73`.

## Poker chip QR codes

Each handwritten note uses a per-person link:

`https://harknesstraining.com/chip?s=qr&utm_source=chip&utm_medium=handwritten&utm_campaign=chip_jan27&utm_content=<person-slug>`

The chip itself uses `https://harknesstraining.com/chip?s=qr`.

Incoming `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, and `utm_term` are sent to GA4 as-is. The old defaults (source `chip`, medium `qr`, campaign `poker-chip`) are used only when the link has none of those parameters. That is the generic chip QR.

A scan is stored in `localStorage` (`hts_chip`), `sessionStorage`, and a first-party cookie named `hts_chip` (180 days, `SameSite=Lax`, `Secure` on https). Later pages and later visits keep the person slug. A generic rescan does not erase a slug this browser already has. The raw user agent is not stored or sent. There is no fingerprinting library and no tracker besides the existing GA4 tag (`G-5YFXNQWRPW`).

Signup and demo forms (Open Lab, demo, custom, contact, estimate, after Open Lab) get hidden fields when a chip scan is on file: `person_slug`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `first_scan_ts`, `landing_page`. The same facts are appended as a `chip-person:` line on the message, because the Apps Script may drop keys it does not already have a column for. To give them their own columns on the HTS Website Submissions sheet, add those eight field names. `source` and `chip_where` are unchanged.

`chip_scan` describes the scan. `cta_click`, `seat_saved`, and `demo_request` include `person_slug` (and `chip_source`, `chip_medium`, `chip_campaign`) when a slug is on file. `seat_saved` and `demo_request` still send `source=chip` as they did before.

`seat_saved` fires when someone clicks Save a seat on a session (the click that opens Luma checkout). It includes `session`, `session_date`, `session_format`, and `luma_url`. It is the click, not a confirmed Luma registration. Luma's checkout widget may also send a `purchase` event when registration completes. A chip scan's UTMs are copied onto the Luma link, and for the checkout iframe they are placed on the page URL only for that click, then the address bar is put back so a refresh is not a second scan.

### GA4 custom dimensions to create

Property `properties/562003988` (harknesstraining.com), measurement ID `G-5YFXNQWRPW`.

In Admin → Custom definitions → Custom dimensions → Create, add one row per line below. Scope is Event or User. The parameter name must match exactly, including on the user-scoped rows (those are user properties, not event params). The same parameter name at both scopes is two definitions. Display names are unique in the property. This is 18 event-scoped dimensions (limit 50) and 5 user-scoped dimensions (limit 25).

Custom dimensions do not backfill. Hits from before you create them still have the parameters, but standard reports only show the dimension from creation onward.

Do not register `source`, `medium`, `campaign`, `content`, or `term`. GA4 already treats those as campaign attribution. Session source, session medium, session campaign, manual ad content, and manual term come from the page URL. Device category, language, screen resolution, and page referrer are already built in. The event params below are the scan snapshot and still need to be registered if you want them as dimensions.

Event parameter values are cut to 100 characters. User property values are cut to 36 characters. `chip_landing` is the path and query, cut to 100 characters. The form's `landing_page` keeps up to 500 characters.

`person_slug` on `chip_scan` is `utm_content` when the link has one. If this scan has no content and this browser already saved a slug, the event uses that saved slug. `chip_source`, `chip_medium`, and `chip_campaign` always describe this scan (incoming UTMs, or the generic defaults).

| Parameter name | Display name | Scope | Description |
| --- | --- | --- | --- |
| person_slug | Person slug | Event | Handwritten-note slug from utm_content on this chip scan. |
| chip_source | Chip source | Event | Source for this scan. Incoming utm_source, or chip when the QR has no UTMs. |
| chip_medium | Chip medium | Event | Medium for this scan. Incoming utm_medium, or qr when the QR has no UTMs. |
| chip_campaign | Chip campaign | Event | Campaign for this scan. Incoming utm_campaign, or poker-chip when the QR has no UTMs. |
| chip_term | Chip term | Event | Incoming utm_term on this scan. Blank when the link has no term. |
| chip_s | Chip s param | Event | The s query parameter on the chip landing. Printed chips use qr. |
| chip_visit | Chip visit | Event | first if this browser has never scanned a chip; otherwise repeat. |
| scan_count | Scan count | Event | Times this browser has scanned this slug, including this scan. Generic key is (generic). |
| first_scan_ts | First scan time | Event | ISO-8601 UTC time of this browser's first chip scan. |
| landing_ts | Landing time | Event | ISO-8601 UTC time of this scan. |
| chip_landing | Chip landing | Event | Path and query of this chip landing, cut to 100 characters. |
| timezone | Timezone | Event | IANA time zone from the browser at scan time. |
| screen_size | Screen size | Event | Screen width x height in pixels at scan time. |
| device_hint | Device hint | Event | Coarse viewport category: mobile, tablet, or desktop. |
| ua_platform | Platform hint | Event | Coarse platform from userAgentData, or a short fallback. Not the raw user agent. |
| ua_mobile | Mobile hint | Event | 1 when userAgentData reports mobile, otherwise 0. |
| browser_lang | Browser language | Event | navigator.language at scan time, such as en-US. |
| chip_referrer | Chip referrer | Event | document.referrer at scan time, cut to 100 characters. Blank on a direct scan. |
| person_slug | Person slug (user) | User | Last non-empty note slug saved for this browser. GA4 keeps 36 characters. |
| first_scan_ts | First scan time (user) | User | ISO-8601 UTC time of this browser's first chip scan. |
| chip_source | Chip source (user) | User | Source saved with the current person slug. chip when only a generic QR was scanned. |
| chip_medium | Chip medium (user) | User | Medium saved with the current person slug. qr when only a generic QR was scanned. |
| chip_campaign | Chip campaign (user) | User | Campaign saved with the current slug. poker-chip when only a generic QR was scanned. |

`scan_count` is a number sent as a string so it can be a dimension. To sum it, also create an event-scoped custom metric with parameter name `scan_count` and unit Standard. That metric is optional. The rows above are the dimensions.

Admin API: `properties/562003988`. Scope enum is `EVENT` or `USER`. Parameter name, display name, and description are the three columns.
