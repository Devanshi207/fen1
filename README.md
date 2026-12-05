# FEN1

Marketing and product site for **FEN1**, a business management system built for glass, aluminium and window businesses. It presents the
modules, the industry solutions and the enquiry-to-handover roadmap, and has one enquiry where a visitor either asks for a demo or sends a question by clicking through five short questions, one at a time, and a careers section with its own form.

Built with Next.js (App Router), React, TypeScript and Tailwind CSS v4.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3001
```

| Script              | What it does                          |
| ------------------- | ------------------------------------- |
| `npm run dev`       | Start the dev server                  |
| `npm run build`     | Production build                      |
| `npm start`         | Serve the production build            |
| `npm run lint`      | ESLint                                |
| `npm run typecheck` | TypeScript, no emit                   |
| `npm test`          | Run the test suite once (Vitest)      |
| `npm run test:watch`| Re-run tests on change                |

Requires Node 20.19+ (22 recommended).

### Trying it on a phone or tablet

Run `npm run dev`, then open the **Network** address it prints (for example `http://192.168.0.109:3001`) on a device
on the same Wi-Fi. `allowedDevOrigins` in `next.config.ts` allows private-network addresses; without it Next.js blocks
its own scripts for any host but `localhost`, and the page loads with no JavaScript (no menu, no workflow
stepper, no tabs). If the page opens but looks "dead", that is the first thing to check. Allow the port in the
Windows firewall if the device cannot reach it at all.

## Configuration

Copy `.env.example` to `.env.local` and set:

| Variable                    | Purpose                                                                                  |
| --------------------------- | ---------------------------------------------------------------------------------------- |
| `ENQUIRY_WEBHOOK_URL`       | Where the enquiry form sends enquiries (a JSON `POST`). Without it the form shows an error instead of pretending the message was sent. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Optional. Shows a direct email address on the enquiry page when a visitor chooses "I have a question". |
| `ADMIN_PASSWORD`            | Optional. The starting password for `/admin`; without it the starting password is `123456`. Once the password has been changed on the Account tab, the saved one is used instead. |
| `ADMIN_SESSION_SECRET`      | Optional. A separate secret for signing the admin cookie. |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Optional. An Upstash Redis database, only if the Cloudflare database is not used. |

## Pages

| Route           | Purpose                                                           |
| --------------- | ----------------------------------------------------------------- |
| `/`             | Home: the hero with the BAU 2027 meeting and its video, and a table of what goes wrong without one system against the FEN1 way |
| `/about`        | About FEN1: Why FEN1 (speed, simplicity, performance, industry expertise), the director's profile and the foundations underneath the modules |
| `/solutions`    | What every solution includes, Windows & Doors, Glass Railing and Façade as tabs (each with the modules it uses); above them, the whole job from CRM to handover, stage by stage (the Workflow) |
| `/training`     | Training by role |
| `/careers`      | Careers: open roles and the job application |
| `/contact`      | Contact us: the enquiry, with a demo, a question or a meeting request |
| `/book`        | A calendar and a time, then the visitor's details: the slot is kept for them (see `/api/booking`). Reached by the QR code and the Book a slot buttons on Home and Contact. Not indexed, not in the menu |
| `/api/booking`  | `GET` lists the slots already taken; `POST` books one: the slot is reserved first (only one booking can hold it; a second gets 409), then a demo request naming the date and time goes to the admin inbox. Deleting that request in the admin gives the slot back. When SMTP is set up (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`; see `.env.example`) it also emails the team (`ADMIN_NOTIFY_EMAIL`, default info@kyozon.in) and the visitor; a mail that fails never undoes the booking |
| `/api/visit`    | Counts a page view, a visit and the seconds a page was open, by country and day (`components/VisitBeacon`). The country comes from Cloudflare's `cf-ipcountry` header; no IP address, cookie or page address is kept, bots and Do Not Track / Global Privacy Control browsers are not counted. Shown in the admin's Visitors tab (`/api/admin/analytics`) |
| `/api/enquiry`  | Receives the demo, question and careers forms; saves them to the admin inbox and forwards them to `ENQUIRY_WEBHOOK_URL` |
| `/api/jobs`     | The open job openings, for the Careers section (public) |
| `/admin`        | Password-protected: the enquiry inbox, job openings and visitor counts (not linked from the site, not indexed) |

Each part is a page of its own (a folder in `src/app/(site)`), and the header and footer are shared (`src/app/(site)/layout.tsx`).
The header links are `/`, `/about`, `/solutions`, `/training`, `/careers` and `/contact`; the current page is read from the
address (`usePathname`), and each page has its own title. Links into the middle of a page keep their `#`: `/solutions#windows-doors`,
`#glass-railing` and `#facades` open that industry, `/training#roles` scrolls to the roles, and `/contact#demo`, `#meeting` or `#question`
pick the first answer of the enquiry, opening on the second question. The old addresses `/request-demo` (to `/contact#demo`) and
`/products` and the former `/erp` page (both to `/solutions`), and the former `/why-fen1` page (to `/about`) redirect.

## Admin: job openings and the enquiry inbox

`/admin` is for the team. The starting password is `123456` (or `ADMIN_PASSWORD` if you set it); **change it straight away on the Account tab**. Then:

- **Contact requests** and **Applications**: two tabs, newest first, laid out like the Kyozon website's admin. Each card shows
  everything the visitor typed; filter by type and by waiting / handled, search, reply by email, mark it handled, delete it,
  or export the filtered list as CSV.
- **Account**: change the password from the website (current password, then the new one twice; at least 8 characters). The new password is saved as a salted scrypt hash in the database (never the password itself), and every other signed-in browser is signed out. This needs the database on a deployed site. If it is ever forgotten, delete the row with collection `settings` and id `credential` in the D1 database's `records` table (or `settings.credential` in `.data/fen1.json`) and the starting password works again.
- **Job openings**: add, edit, close (hides it from the site but keeps it) and delete roles. Open roles appear in the Careers
  section with a Read more and an Apply button; Apply fills the form with the role, so the application arrives tagged with it.
  With no open roles the Careers section says none are listed.

### Admin on its own address (Cloudflare)

As on the Kyozon website, the admin has its own address: `admin.fen1.in` (the `ADMIN_HOST` line in `wrangler.jsonc`). The admin
and its API are "not found" on every other address, and the admin address opens straight on the sign-in. On your own computer
`/admin` still works. This is done in `src/proxy.ts`. Setting it up is part of "Deploy on Cloudflare" below.

**Where it saves.** On Cloudflare, in the D1 database bound as `FEN1_DB`; its two tables are made on first use. The CVs sent
with job applications are kept as files in the R2 bucket bound as `FEN1_FILES`, and only the signed-in admin can download them. On your own
computer everything is saved to `.data/fen1.json` (git-ignored). On Cloudflare with no database, the admin says nothing can be
saved and new enquiries only reach the webhook.

**How it is protected.** The password is compared in constant time; a successful login sets a signed, `httpOnly`,
`SameSite=Strict` cookie (`Secure` in production) valid for 12 hours; every `/api/admin/*` route checks it; repeated wrong
passwords from one address are slowed and then blocked for a while; the public jobs endpoint returns only open roles and only
the fields the page shows; the enquiry form has a hidden spam-trap field; CSV cells that start with `=`, `+`, `-` or `@` are
neutralised so a spreadsheet cannot run them. One shared password is the simplest thing that works: if several people need
access, or you need to know who did what, move to individual accounts (see below).

## Where the content lives

All site copy that repeats lives in `src/data/`, so pages never hard-code lists:

- `erpContent.ts`: short notes (a name and two or three sentences) for the pages, taken from the system's own module and submodule names. Each fact is told once, on the page it belongs to: Home has the problems-against-answers table (`aboutContent.ts`), Solutions has what every solution includes, each industry's modules and the Workflow (`roadmap.ts`), About has Why FEN1 (speed, simplicity, performance and industry expertise), the director's profile and the foundations, Training has what each role does (`trainingContent.ts`), and Careers has the product areas people would work on. The only figure is the director's "over 25 years", as given by the company; the director has no name or photo on the site because none was supplied. `tests/erp-content.test.tsx` keeps every note at two or three sentences and fails if any sentence, or any run of seven words, appears in two blocks.
- `modules.ts`: the 17 system modules. They are no longer listed on the page (the Solutions section does not show them); the data and the `ModuleList` component are kept for later
- `solutions.ts`: the industry solutions
- `roadmap.ts`: the 12 roadmap stages on the home page, in display order
- `homeContent.ts` also holds **Our clients** (`CLIENTS`): to add a client, put its logo in `public/clients` and add one line
  with the logo's pixel size. Add a company only with its permission.
- `homeContent.ts` also holds **Sarvaika** (`SARVAIKA`): the words about the AI assistant inside FEN1, shown on the home page.
  It is a description of the software's feature; the website itself has no chat.

The figures in the home "key figures" strip are computed from these files, so they cannot drift from the content.
The dashboard in the home hero is an illustration and is labelled "Sample data".

## Project structure

```
src/
  app/            routes, layouts and per-route metadata
  components/     shared UI (Navbar, Footer, HeroGallery, JourneyTimeline, ...)
  data/           content (see above)
  lib/            small helpers
tests/            Vitest + Testing Library
```

## Design and motion

- A colourful light theme, and only light. White and ice-blue pages (#FFFFFF, #F3F7FF), deep slate text (#1E2B45, reading text
  #55637A), blue-tinted borders, and a blue-indigo-violet brand range: #0078D4 (lines and marks), #0067C0 (text and buttons: white
  on it is 5.4:1), deep blue #005A9E, indigo #4353D8, violet #7655D9, lavender #B66CE0, with teal #00A6A6, green #27A66B and amber
  #F2A23A. The soft backgrounds are ice blue, soft blue #DCEBFF, lavender #E9E7FF, teal #E0F5F4 and pink #F5D8EC. The tokens are in
  `src/config/theme.config.ts`. There are no dark sections or backgrounds anywhere.
- Colour gives each part of the page its own identity: the hero is white into ice blue with a blue-violet headline accent and a
  gradient window-frame outline behind the photo; manufacturing (the drawing) is soft blue; the workflow is pale blue into teal;
  the platform (About) is lavender with indigo; each industry has its own colour (tab, number and frame behind its photo);
  module icons are coloured by their module group, with a legend; Careers is ice blue with violet; the footer is ice blue. Gradients are used only for the hero headline accent, primary
  buttons, the window-frame outline and the workflow line: never as glows, orbs or glass, and not on every
  section. `tests/theme.test.ts` enforces the palette, no dark backgrounds and no radial or conic gradients.
- **Colour (from 1 December 2026).** The one accent is the logo's yellow, #FEC315, set in `src/config/theme.config.ts`: buttons, lines,
  borders and marks are yellow with dark words on them (`accent`, `accentMark`, `brand`). Yellow words cannot be read on white, so
  links and small labels use the black of the logo's name (`accentText`), set apart by a yellow line where needed. The upright
  hexagon of the logo marks numbers and lists. The mockup files were removed on 1 December 2026. The older colour notes above describe an earlier look.
- The textured grey (#38383A, `stone` in the theme config, with the grain in `public/brand/fen1-grey-texture.webp`) is used on the
  last scene of the BAU video and on the "Book a demo" button on Home (`.btn-stone`).
- The logo is `public/brand/fen1-logo.svg`: a yellow hexagon with the name Fen1 in black beside it, traced from the supplied picture
  (`src/app/icon.png`, the browser tab icon, is the hexagon alone). It is used in the header, the footer, the admin header, the
  brochure, the link-sharing picture, the demo screen in the PC photo and the last scene of the BAU video. That scene uses the logo
  made for dark grounds (yellow hexagon, white name) with white words: the lime ground turns into a textured grey as the logo comes
  in and turns back before the video starts over (encoded and labelled as BT.709, so browsers show the colours as drawn). The top bar uses the logo's white background (`headerBg` in the theme config) and its yellow
  (`brand`) for the line under the current page and the Menu button. The opening splash (`public/brand/fen1-splash.html`) animates the
  same shapes: the hexagon closes from top and bottom, its side stripes slide in, then the four letters. Earlier logos are no longer
  in the project (removed on 1 December 2026).
- Clicking a link scrolls so a part's first line lands just under the header: each section's stop point is worked out from its own top
  padding (`--pad` in `sections.css`), so changing a section's padding does not bring back a big gap.
- Design rules (from an Unslop design review, kept in `tests/theme.test.ts` so they do not drift): one accent, the brand blue, and no
  hue gradients, gradient text or glows; surfaces alternate white and a cool near-white (`--surface`) with hairlines between parts;
  labels are sentence case, weights are 400 and 500, font sizes come from one scale of eight steps, and spacing sits on 4px steps
  (0.25rem). The one signature detail is the dimension line, a hairline with an end tick at each end: it draws the Workflow phases
  and nothing else (there is no rule above the section labels). Colour is left for the window drawing and the screens.
- **The look is set in two files.** `src/config/fonts.ts` holds everything about type: the typefaces (the FEN1 typeface, IBM Plex Sans and
  Inter, all served from the project's own files), which typeface each role uses (headings, body, labels), which role each part uses (the
  menu, the buttons, the step numbers, the question options), the four type sizes, the weights, the letter spacing and the base size.
  `src/config/theme.config.ts` holds the colours (the `themes` block; `activeTheme` picks one), corner radius, shadows and a free `customCss`
  box. `src/config/theme.ts` turns both into CSS variables written at the top of every page (in `layout.tsx`), and the CSS and class names
  (`text-ink`, `bg-page`, `var(--fs-body)` ...) only read them, so a change in either file reaches every page, the admin area and the emails.
  To add a theme, copy the `light` block and set `activeTheme`; to add a typeface, add it to `fonts.ts`. No hex colour is written anywhere
  else in the code (`tests/theme.test.ts` checks this).
- The Home page sections (the hero line, the problem line, the cost of changing nothing, why FEN1, Sarvaika, machines and systems, how to get started, the BAU meeting and our clients) and the steps shown after booking a demo on the Contact and booking pages read their words from `src/data/homeContent.ts`, and the Contact page's FAQ from `src/data/faqContent.ts`; the modules, industries and stages come from `data/modules.ts`,
  `data/solutions.ts` and `data/roadmap.ts`. `NAMED_INTEGRATIONS` stays empty until there are machine, CAD or accounting names you can stand behind; nothing is shown for an empty list. The hero shows the BAU 2027 meeting (`BAU` in the same file) and the video
  `public/video/bau-2027-story-fen1-grey-bms-720.mp4`; after the fair, change or remove both in `HomeSection.tsx`.
- Search and sharing: set `NEXT_PUBLIC_SITE_URL` (for example `https://www.example.com`) where the site runs, so the canonical links, the
  social preview tags, `sitemap.xml` and the structured data use the real address (`src/lib/site.ts`). The preview picture is
  `public/brand/fen1-og.png`. The brochure is `public/downloads/FEN1-brochure.pdf`, printed from `brochure/FEN1-brochure.html` with Chrome
  (`chrome --headless --no-pdf-header-footer --print-to-pdf=public/downloads/FEN1-brochure.pdf brochure/FEN1-brochure.html`).
- Technical-drawing details: `.tech-grid` (hairline blueprint grid), plus the engineering-line animation of the opening FEN1 mark.
- Navigation: header links from 1024px. On tablets (768 to 1023px) a Menu button wipes a full-screen panel down from the
  top (`Navbar.tsx`). On phones (under 768px) a round icon button in the bottom right corner slides up a sheet with a
  tile for each page and Book a slot (`MobileSheet.tsx`, styles at the end of `globals.css`); it closes from its handle (a tap or
  a pull down) or the dimmed page. Both lock page scroll and close on Escape
  or when the page changes.
- Responsive: phones, tablets and desktops share one layout system. From 1700px the root font size steps up (everything is rem-based), so 1080p,
  1440p and 4K screens scale instead of showing a small column. `viewport-fit=cover` plus safe-area padding keeps
  content clear of iPhone notches, and touch devices get 44px hit areas.
- Motion is one small system (`src/app/motion.css`, `src/lib/inview.ts`), CSS first, with no animation library (framer-motion
  was removed). One easing curve (`cubic-bezier(0.22, 1, 0.36, 1)`), reveals of 450-750ms with 15-30px of travel and a
  70-120ms stagger, and only transform, opacity and clip-path are animated. Nothing polls and no work runs per scroll
  event: an `IntersectionObserver` adds a class the first time something nears the screen, and anything a fast jump skipped
  is revealed once scrolling settles (`scrollend`), so content is never left hidden. Hidden start states exist only under
  `@media (scripting: enabled)`, so without JavaScript every section is simply visible.
  - **Opening splash** (`HomeIntro`): FEN rises in, the "1" is drawn as a line and then filled, a hairline progress line runs
    underneath; about 1.3s, CSS only. It plays on the first visit in a tab only (a `sessionStorage` flag, checked by the
    script in `app/layout.tsx` before first paint), never when moving between pages, and the hero waits behind it.
  - **Hero**: header fade, mono eyebrow, heading lines rising through a mask (`KineticHeading`), paragraph, then the photo
    wiping in by clip-path while it settles from 1.03 to 1. There are no buttons in the hero or the header: the header links reach every page, and the forms are in Contact and Careers.
  - **Scroll reveals** (`MotionProvider`): the top-most element of each group (a card, a heading, a paragraph, a list item) fades
    up in order; delay maths is in `src/lib/stagger.ts`. Route changes get a short fade with a few pixels of lift; header and
    footer stay put, and there is no loading screen between pages.
  - There is no window drawing and no photograph on any page (only the images in the full-screen menu remain).
  - **Workflow** (`Workflow`, data in `src/data/roadmap.ts`; it is on the Solutions page, at the top, above the industry tabs): driven by scrolling. The only thing to click is the screen: selecting it opens that screen on its own over the whole window, at 80% of its height (`StageDialog`): the picture and a Close button, no text; Escape, Close or a click outside the picture closes it (the page behind does not scroll while it is open). Wider than a phone, the panel is as tall as the window under the header and the screen takes the room that is left, so the heading and the picture are never cut off. It
    is a tall block (about four screens of scrolling in all, a quarter of a screen per stage) with one panel held in place
    (`position: sticky`) while you scroll past it; the stage changes as you go: scrolling down walks through stages 1 to 12, and coming back up from the next section (Solutions) shows step 1 at once and shrinks the block to one screen, so Home is one scroll away instead of four (it grows back once you are above it); this is the same on every screen size. While the panel is held, one scroll (wheel, trackpad push
    or swipe) moves exactly one stage; beyond the first and last the page scrolls as normal. The stage comes from 12 invisible markers and an `IntersectionObserver` (no scroll listener, and it re-renders only when
    the stage changes). The 12 numbers along the top and the line between them show where you are; they are not buttons. On a phone (760px and narrower) the circles give way to one line (the phase and "04 / 12") over a bar of 12 segments, and the screen takes the whole width, and on a phone held sideways the copy sits beside the screens. Each
    stage shows its description, the record it leaves and one screen, the one that shows what the stage does best. The box shows a closer view, so it can be read; the
    full-screen view shows the whole screen down to its end. For screen readers the whole workflow is a plain list.
  - **Screens** (`src/data/stageScreens.ts`): one screen per stage, 12 in all, showing only the screen's own area (no side menu
    or top bar), with demo data. On the page each is a closer view (`screens-source/*-close.png`, or `*-usp.png`); selected, it
    opens whole, down to the end of the page (`*-page.png`; a `*-usp` capture serves as both). The masters are 16:10 captures of
    the system, 3840 pixels wide or more; the pictures the site shows are made from them into `public/screens/` at seven widths
    by `node scripts/build-screens.mjs`. The page lets the browser pick the width, which keeps the lettering sharp. The script
    also darkens the mid-tones and sharpens, so the app's grey lettering holds up when small. The SVG masters in the same folder
    are earlier module pages and are not shown.
    A changed picture needs a new file name.
- **Pictures cannot be copied off the page** (`components/ImageGuard.tsx`, `app/globals.css`, `next.config.ts`, `src/proxy.ts`):
  no right-click menu, drag, selection or long press on pictures and videos, and a picture's address opened on its own goes to
  Home. This deters; it cannot prevent a screenshot or a determined copy.
- **BAU countdown** (`BauCountdown`, under the Home video) and the **social links** at the foot of every page (`SOCIAL` in
  `data/contact.ts`) are the same as on the Kyozon website.
  - **Solutions** (`SolutionsSection`): the three industries (aluminium and uPVC windows and doors, glass railing, façade) as tabs, each with its own photograph (`SOLUTION_PHOTOS` in
    `src/data/gallery.ts`). The photos are stacked; choosing an industry wipes its photo in over the last one from alternating
    sides while it settles from 1.03 to 1, and the text enters after it. The industry tabs and an up / down arrow pair stay in
    view while you read (sticky), and choosing an industry from further down brings its photo back into view. Nothing is pinned,
    there is no scroll engine. Industry panels have no row of stages (removed on 1 December 2026). The first industry is called Windows & Doors, with "Aluminium and uPVC" in smaller letters.
  - **Careers** (`CareersSection`) follows what fenestration employers actually hire for (estimating, fabrication and production,
    glazing and installation, project management), plus software roles and early careers. It lists no vacancies, salaries or
    benefits it does not have, and its form posts to the same webhook as `careers`.
  - Tablet and mobile use shorter, lighter fades and no parallax. With `prefers-reduced-motion` there is no travel, no
    line-drawing and no wipes: everything is shown with short fades, so nothing is lost.
- Photos are hot-linked from Unsplash at 2400px and served resized as AVIF or WebP (see `images.remotePatterns` and `images.formats` in
  `next.config.ts`). They are named in `src/data/gallery.ts`: the hero, the contact section, the picture the drawing resolves into, and
  one for each industry. Swap a photo by changing its address there.

### Gotchas worth knowing

- A parent with `backdrop-filter`, `filter` or `transform` becomes the containing block for `position: fixed`
  children, which breaks full-screen overlays. `globals.css` has a `:has(.fixed.inset-0)` rule that clears them
  while an overlay is open. Keep large page wrappers free of those properties.
- Do not set `position` or `overflow` from a broad global selector; it breaks absolutely positioned dropdowns.

## Deploying

### 1. Push to GitHub

```bash
git status                       # see what changed
git add -A
git commit -m "Describe the change"
git push origin main             # first push of a new branch: git push -u origin main
```

`.env*` files are git-ignored (only `.env.example` is committed), so secrets never reach GitHub.

### 2. Deploy on Cloudflare

The site runs on Cloudflare Workers, packed by the OpenNext adapter (`open-next.config.ts`, `wrangler.jsonc`).

1. **Database.** Cloudflare dashboard, *Storage & Databases > D1 > Create*, name it exactly `fen1`. No ID needs copying:
   `wrangler.jsonc` names the database, and deploying connects to the one with that name (if there is none, a new empty one
   is made).
2. **File storage.** *Storage & Databases > R2*, switch R2 on if asked, then *Create bucket*, name it `fen1website-files`. Leave public
   access off. The deploy fails until this bucket exists.
3. **Connect GitHub.** *Workers & Pages > Create > Import a repository*, choose this repository. Project name `fen1`, build
   command `npx opennextjs-cloudflare build`, deploy command `npx opennextjs-cloudflare deploy`. Under the build variables set
   `NODE_VERSION=22.13.0`. Every later push to `main` redeploys.
4. **Secrets.** The Worker's *Settings > Variables and Secrets*, add as **Secret**: `ADMIN_PASSWORD` (long, used nowhere else),
   `ADMIN_SESSION_SECRET` (any long random text), and, if used, `ENQUIRY_WEBHOOK_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`,
   `SMTP_PASS`. Without `ADMIN_PASSWORD` the starting password is `123456`, so add it before the site is public.
5. **Addresses.** The Worker's *Settings > Domains & Routes > Add > Custom domain*: `fen1.in`, `www.fen1.in` and
   `admin.fen1.in`. Cloudflare makes the DNS records itself. To send `www` to `fen1.in`, add a redirect rule in the zone.
6. **Lock the admin.** *Zero Trust > Access > Applications > Add > Self-hosted*, domain `admin.fen1.in`, with an *Allow* policy
   listing only your admins' email addresses. Also switch off the Worker's `workers.dev` address under *Domains & Routes*.

`NEXT_PUBLIC_*` values are read while building (set them as build variables; `NEXT_PUBLIC_SITE_URL` defaults to
`https://fen1.in`); everything else is read while the site runs. Pictures are resized by Cloudflare Images (the `IMAGES`
binding).

To try the Cloudflare version on your own computer: `npm run preview` (it keeps its own local database and files). To deploy from the
terminal instead of from GitHub: `npx wrangler login`, then `npm run deploy`. Note: a build made on your own computer packs the
values in your `.env.local` (and other `.env` files) into the site, so deploying from GitHub is the safer way.

## Tests

`npm test` checks the data (unique ids, roadmap order, wording rules), the Solutions page (search, group filter, no
card links), key components (Navbar, Footer, workflow), the motion system (observers, splash, drawing, no polling) and the light theme and the enquiry flow (validation, the `/api/enquiry`
route, and how both forms behave on success and failure).

### Meeting requests

The first question of the Contact enquiry has three choices: a demo, a meeting, or a question. A meeting adds two questions (a day and a time of day) and is sent as its own kind of enquiry, "Meeting request", which the admin shows and counts separately. It is a request, not a calendar booking: nothing is reserved, and the team confirms the exact time by email or phone. A real booking calendar would need a scheduling service to be connected.

### Photograph sizes

Photographs are card-sized, like the small captioned images on a trade software site: about 440px wide and 3:2, set by one token, `--photo-max` in `globals.css`, and used by the hero, the Solutions and the Contact photos. None of them grows with the screen or fills half a page, and the `sizes` of each `next/image` match, so the browser downloads a card-sized file. The window drawing is a little larger (34rem), because its lettering needs the room. The photos themselves are still the wide architectural ones named in `src/data/gallery.ts`; closer, sample-style shots of window and glass products can be swapped in there.

## Demo QR code, "Other" answers, wide Solutions panels

- The Contact page shows a QR code (drawn as SVG by `qrcode-generator`, no outside service) that opens `/book`. The address comes from `NEXT_PUBLIC_SITE_URL` if set, otherwise from the address the site is being viewed at, so set `NEXT_PUBLIC_SITE_URL` in production if the code is shown on a screen that is not the public address. The booking is saved on the site (the slot is held in the database); nothing is written to an outside calendar. The days and times offered (Monday to Friday, 10:00 to 16:00 in the listed times, from tomorrow for 60 days, labelled IST) are set in one place, `src/lib/slots.ts`.
- A wizard question can set `other: "label"` to add an "Other" choice that opens a box to write your own answer. No form uses it at the moment (the Careers application is now only the person's details, with no questions); an answer is sent as `Other: what they wrote`.
- On Solutions each industry opens as one wide panel with no photograph: the problem and the answer side by side, how a job runs, the modules in four columns and the benefits in a row.
