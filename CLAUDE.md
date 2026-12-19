# CLAUDE.md — Scene One

Long-term project memory. Keep this concise and current. Update it when
architecture, rules, or workflow change — not for one-off tasks.

---

## Project Overview

Scene One is a production, bilingual (Arabic-primary RTL / English) platform that
connects screenwriters with professional script readers who produce written
**coverage** (script evaluation reports). Writers submit a script through a public
form; staff/readers are assigned scripts, write coverage in a reader workspace, and
deliver the finished report to the writer.

Two audiences:
- **Writers** — no accounts. They interact only via the public submission form and
  the emails they receive.
- **Staff/readers** — authenticated users who work in the admin dashboard and the
  reader coverage workspace.

---

## Sibling Project: The Story Challenge

The Saudi Film Forum booth game (`play.sceneone.info`) is a **separate repo and
a separate Vercel project** at `~/story-challenge` — not part of this one. It
shares this project's Supabase (its tables are namespaced `story_*`, RLS-isolated
from `submissions`/`coverages`) and reuses the `admins` table, so staff sign in
to its dashboard with the accounts they already have. It also carries its own
copy of `lib/email-brand.js`, whose logo URLs deliberately still point at
sceneone.info.

Nothing in this repo depends on it, and it must stay that way. It was split out
so a booth fix during a two-day forum can never redeploy the site that takes real
money, and so the two have independent deploy histories and rollbacks. (A second
reason at the time — that it would eat this project's last serverless function
slot — turned out to rest on the Hobby cap, which no longer applies; see the note
under Deployment & Environment. The isolation argument stands on its own.)
Don't rebuild any of it here.

---

## Current Development Phase

Core product is live in production: submission intake, admin dashboard, reader
coverage workspace + report, role-based access, deadlines, and report delivery to
writers. **The payment gate is live and has taken real money** (see below).
Actively iterating on UX polish and workflow features.

**Recently shipped (2026-11-24) — the footer's social links:**

- **SUPERSEDED 2026-11-25 — the footer has THREE LABELLED COLUMNS**
  (الصفحات / السياسات / تواصل معنا) on all six light-footer pages, and the
  social accounts moved INTO the contact column under the address as plain
  links in a row. The labels had been removed on request when the footer was
  first rebuilt; the new design brings them back under different names.
  «حكاية سين ون» left the pages column.
  ⚠️ **The label and address colours need `!important`.** The DARK footer
  sets `.lx-foot__lbl` and `.lx-foot__mail` to white with `!important`, so on
  a white footer they were invisible type until the override carried it too.
  Specificity cannot beat `!important`.
  The e-mail now appears twice — in the contact column and in the bottom bar.
  The design shows only the column; the bar was left alone.
- *(history)* **They were black PILLS in a row**, not a column of text links, on all six
  pages carrying `.lx-foot--light`. The column is marked
  `lx-foot__col--soc`, the only row among the footer's columns.
  - `align-content: flex-start` on the row and `align-self: flex-start` on
    each link are both load-bearing: without them the pills stretch to the
    height of the taller links column beside them.
  - Source order is Instagram · X · LinkedIn, so an RTL page renders them
    LinkedIn · X · Instagram left to right, which is the reference.

**Recently shipped (2026-11-26) — the mobile menu, redesigned:**

- The «قائمة الجوال» artboard, rebuilt on **all ten pages** that carry an
  overlay. It is the only menu below 1150px, so the markup is generated
  per page rather than copied: each one marks its own row with
  `aria-current="page"`, and the FAQ anchor is `#faq` on the landing and
  `/#faq` everywhere else.
  - **FIVE destinations**, not six: الرئيسية · خدماتنا · من يقرأ نصك ·
    من نحن · الأسئلة الشائعة. «رحلة النص» and «تواصل معنا» went, and the
    01–06 ordinals with them.
  - **The language pill moved to the TOP ROW**, beside the close button,
    where it used to sit in the foot next to the CTA — switching language
    is chrome, not a destination. It is a filled `--lx-cream` pill now
    rather than an outlined control.
  - **The close button is a SOLID 40px square.** Beside the pill a bare ✕
    read as a third, quieter control rather than the way out.
  - The foot is the CTA alone, then ONE row with the address against the
    three accounts on a hairline — it was a stacked block with the address
    in red.

**Recently shipped (2026-11-24) — the surface colour:**

- **`--lx-cream` is `#f4f4f4`, a neutral grey**, not the warm `#f6f4ee` the
  artboards are drawn in. One line in `css/tokens.css`, so every card, field,
  chip and panel on every redesigned page changed together — the landing,
  /about, /readers, /services, both forms, /terms and /privacy.
  - **The NAME was kept.** It is referenced in roughly sixty declarations and
    in most of this file's notes; renaming it would be churn for no gain. Read
    it as "the tinted surface", which is what its comment now says.
  - ⚠️ **About half its uses are `color:`, not `background:`** — it is the
    near-white that type takes on the black slabs and the nav CTA. Those
    shifted from `#f6f4ee` to `#f4f4f4` too, which on black is imperceptible
    and arguably more correct. If a warm off-white is ever wanted back on the
    dark grounds, that needs a SECOND token; do not reopen the surface value.
  - ⚠️ **`--lx-line` and `--lx-line-soft` went neutral too, later the same
    day** (`#dcdcdc` / `#e4e4e4`, from the warm `#d9d4cc` / `#e2dcd3`). They
    stayed behind when the surface changed, which left every hairline and
    every field border reading beige against a grey ground — most visibly
    the submission forms' dashed drop zones. **Change the line tokens with
    the surface, not after it.**
  - **The unified footer lost its `border-block-start`.** On a white page
    the footer's own padding and the bottom bar's hairline are enough; a
    full-bleed line across the top read as a seam between the page and its
    footer.
  - Two hardcoded copies went with it: `booklet.html`'s inline style and
    `css/checkout.css`'s `var(--lx-cream, …)` fallback.

**Recently shipped (2026-11-24) — mobile for both forms:**

- The two «جوال 390» artboards are identical but for their copy, so both
  forms take one `@media (max-width: 999px)` block at the end of
  `css/submit-v2.css`: h1 30px, sections on hairlines 36px apart, fields one
  per row at 52px, and the aside as the form's last block at the slab's 12px
  gutters rather than a column beside it.
- ⚠️ **«رحلة التسليم» is THREE steps, not four.** «04 نحدد معك الخطوة
  التالية» was removed on request from both forms: it promises a
  conversation after the report that is not part of the service. Nothing
  else on the site makes that promise to a WRITER — the remaining «خطوتك
  التالية» strings (`readP`, `ctaSub`, `faqA35`, `abP1`) describe what the
  report itself contains, and `pnDoneP` is the PARTNERS form telling an
  enquirer that a human will reply, which is a real process.
- **The section descriptions are GONE** from both forms, desktop and mobile
  («ما نحتاج معرفته عن العمل نفسه.» and the other five). Each section is its
  number and its heading now. `.sb2-sec__p` had no CSS of its own — it rode
  `.sub-hint` — so nothing was orphaned.
- **NEW MARKUP: a product switch under the h1**, «نص سيناريو» / «معالجة»,
  on both forms.
  - **Two LINKS, not a control.** They are separate pages; the current one
    carries `aria-current="page"` and is filled black, rather than being
    disabled, so it still reads as where you are.
  - **MOBILE-ONLY** (`.sb2-switch { display: none }` outside the query).
    Above 1000px the artboard has none and `/services` is where the two
    products are compared and chosen. A phone meets one form at a time with
    no pricing page beside it, which is what the switch is for.

**Recently shipped (2026-11-24) — /submit, the order summary:**

- **`submit.html` is TWO COLUMNS now**, from the «تقديم النص · بالهيكل الجديد»
  artboard: the four sections in one column, a sticky aside in the other
  carrying an **«ملخص الطلب»** card (service · page count · total · consent ·
  send) and the **«رحلة التسليم»** card the page used to show as a full-width
  band above the form.
  - **The `<form>` IS the grid**, not a child of one. The consent box and the
    submit button live in the aside and both have to stay inside the form
    element for `requiredFields()` and the submit handler to reach them.
    Verified: `#submitForm .sub-submit` and `#submitForm #consent` both
    resolve.
  - **Sticky only at ≥1100px**, offset 128 to clear the fixed bar. Below that
    the aside drops under the form, where it reads as the last step; a sticky
    card would eat most of a phone's viewport.
- **The palette INVERTED: the page is white and the cream is the FIELD
  colour**, which is how the artboard has it and how every other redesigned
  page works. It had been a cream page with white fields. `.sb2` also left
  the dark-bar group for the LANDING's glass bar and took the `-ink` mark,
  since it no longer opens on anything dark. **`.tm2` is now alone in the
  dark group** — /terms is the last page opening on a dark hero.
- **Two new summary rows cost a JS change, and it is DISPLAY ONLY.**
  `syncSummaryService()` and `syncSummaryPages()` in `js/submit.js` write
  `#sumService` and `#sumPages` and touch nothing else — not the posted body,
  not the price, not validation. A form without the card
  (`treatment-submit.html`) has no elements to write to and every call is a
  no-op. The page figure is **billable** pages (raw − 1), the same count the
  quote and the invoice are built from, so the two numbers in the card agree.
  `showQuote()` was left exactly as it was.
  ⚠️ The service row reads the option's TEXT but tests its **value** — an
  unpicked `<select>` still has a selected option, its placeholder.
- **The hero is the HEADING and nothing else**, on the reading edge:
  «تقديم النص» / «تقديم المعالجة» at 64px. The eyebrow said the same words
  the h1 now carries, and the treatment's sub-line went with it. `.sb2-eyebrow`
  and `.sb2-hero__p` are deleted, not orphaned — nothing else used them.
- **The fields have NO fill**: a 1px `--lx-line` outline on the white page,
  and the box-shadow went with the fill, since a raised edge on a flat field
  reads as a seam. **`input[type="tel"]` joined the selector list** — it had
  never been in it, so the phone box was rendering as the browser's own
  control. That accident is what the outlined look was copied from.
- **`/treatment-submit` has the SAME SHAPE** (applied the same day): the same
  two columns, the same sticky aside, the same two cards — only the copy is
  the treatment's. The two forms are now one design, which is what `.sb2`
  sharing every rule always implied.
  - Its own `.sb2-send`, `.sb2-times` band and `.sb2-journey__card` are gone
    from the markup. **The CSS for all three stays** — nothing uses the first
    two any more, but `.sb2-times` is still the strip inside the aside card.
  - ⚠️ **Its «المدة المتوقعة» said «10 إلى 15 يوم عمل», which is the SCRIPT
    turnaround.** `TURNAROUND` in `js/admin.js` gives a treatment 7 or 10
    days, so it reads «7 إلى 10 أيام» now, matching /services.
- **Section 02 is «عن الكاتب»**, on both forms, not «عنك».
- **The footer is `.lx-foot--light`**, the unified one — the same markup as
  the landing, /about, /readers and /services, byte for byte but for the
  root-relative links. The dark `.lx-foot` it replaced carried its own
  three columns, the call/WhatsApp buttons and `id="contact"`; nothing on
  the page links that id, and the e-mail is still in the bottom bar.
  `/treatment-submit` carries it too. **`/terms`, `/privacy`, `/partners`
  and `/about-coverage` are the pages still on the dark footer.**
- ⚠️ **`.sb2-send`, `.sb2-journey` and the old full-width bar's rules STAY.**
  `treatment-submit.html` still carries that markup and has not been
  redesigned. Everything the new card needed is therefore scoped to
  `.sb2-card`, and **that block sits at the END of `css/submit-v2.css`** —
  it is equal in specificity to the `.sb2 …` rules above it, so source order
  decides, and next to the aside layout the earlier `.sb2 .sub-submit` won
  silently and the send button came out red instead of black. The recurring
  trap in this codebase, hit again.

**Recently shipped (2026-11-24) — /services, a NEW page:**

- **`services.html` + `css/services-v2.css`**, built from the «خدماتنا ·
  تصميم مبسّط» artboard: a centred hero, the coverage packages as a TABLE
  beside their copy, hosting on a cream panel, and the landing's closing
  slab. Wrapper is `.sv2`, registered in `css/tokens.css` and in the glass-bar
  group in `css/site-chrome.css`. **No new assets** — the three photographs
  the artboard ships are files we already had.
- **It is the new front door. «قدّم نصك» now goes to `/services`, not
  `/submit`**, everywhere on the site: the nav CTA, the overlay CTA, the
  footer link and every closing slab, on all ten pages. The two forms are
  reached from this page's own «احجز التقييم» rows — `/treatment-submit` on
  the first, `/submit` on the other two. **That closes two standing gaps:**
  the desktop landing had no route to `/treatment-submit` and none to
  `/sample-report`, which is the step-01 quiet button here.
- **Every nav «خدماتنا» was repointed from `/#services` to `/services`** on
  all ten pages, the landing's own bar included. One label, one destination;
  the landing keeps the bento section and its id for the overlay.
  **The landing's bento chip «عرض التغطيات» also goes here now** — it had
  been parked on `/submit` precisely until this page existed.
- **A TABLE and not three cards, which is the structural thing to keep.**
  The page exists so the three packages can be compared on the same three
  axes, and a row is what puts a price under a price. Below **1200px** each
  row becomes a labelled stack — hence the `.sv2-row__lbl` spans, which are
  the table head repeated per cell and `display:none` on a desktop.
  ⚠️ **The breakpoint is 1200, not the 900 it was first written as.** Above
  1000 the copy column takes a fixed 360 out of the container, so the table's
  own column is far narrower than the viewport and a 900px test let the four
  columns overflow it. Test the COLUMN, not the window.
- **Three things were corrected against the artboard, all of them factual:**
  - ~~The treatment row reads «70–150»~~ — **WRONG, corrected the same day.
    BOTH treatments are 150.** `PRICES` has `treatment_feature` and
    `treatment_short` at 15000 halalas each, and `treatment-submit.html`'s
    two options both carry `data-price="150"`. The artboard's flat 150 was
    right; the 70 came from a stale note in this file, which said 70 / 150
    in five places and has been corrected throughout. **The two tiers differ
    by page cap and turnaround, not by price.**
  - **Its turnaround reads «7 إلى 10 أيام»**, not «7 إلى 12». `TURNAROUND` in
    `js/admin.js` is 7 and 10.
  - The two script rows' prices and turnarounds already matched.
- ⚠️ **The ranges carry NO `dir="ltr"`, deliberately.** The source says
  «100–400» and the bidi algorithm lays it out per the document: in Arabic
  the en dash is a neutral between two LTR digit runs, so it renders
  **400–100** — read right-to-left that is 100 then 400 — and in English it
  renders 100–400. One string, correct both ways. Putting `dir="ltr"` back
  pins the glyph order and makes the Arabic range read backwards.
- **Mobile (2026-11-24, «خدماتنا · جوال 390»)**: one `@media (max-width:
  999px)` block at the end of `css/services-v2.css`, on the landing's
  breakpoint. The heads go to the reading edge (the desktop centres them),
  the hosting panel puts its photograph ON TOP of its copy, and the table
  becomes **one block per package** — `grid-template-areas: "pack price" /
  "time go"` — rather than the labelled stack it used between 900 and 1200.
  The head keeps only «نوع الخدمة» and «السعر»; the other two spans are
  hidden, since each value is unambiguous beside its own package name.
  ⚠️ **The artboard has NO axes band** — it was drawn before that section
  moved here the same day. The section stays and falls to the one-column
  chip stack its own 640px rule gives it.
- **The nine axes MOVED HERE from /readers** (same day): they describe the
  REPORT, which is the service, not the people who write it. The band sits
  between the packages and hosting, and the whole block — markup, the
  `.sv2-axes` CSS and the `axis*` keys — came across unchanged but for the
  prefix. `/readers` is hero → team → CTA now.
  - **It carries no «نموذج تقرير» button of its own.** Step 01 above already
    has one, a few hundred pixels up. That button was `/readers`'s only link
    to `/sample-report`, so **that page no longer routes there** — `/services`
    does, which is the point.
  - ⚠️ The numbering is still the ARTBOARD's and still disagrees with
    `SCRIPT_SCHEMA`: الأصالة is 09 here, Originality is third in the schema.
    A count of nine, not a table of contents. **The owner confirmed this
    order in the supplied copy (2026-11-25)**, so the page is right and the
    disagreement is with the schema's own ordering.
  - ⚠️ **`axis3` reads "Authenticity" in English, not "Originality"**, while
    `SCRIPT_SCHEMA`'s key is still `Originality` and the report renderer
    prints it as such. The page and the report therefore name the same axis
    differently in English.
- **The price is the riyal MARK, after the figure**, where the word «ريال»
  used to be — so in Arabic it sits on the left of the amount. (It led the
  figure for one commit; put back on request.) It reuses the landing's
  technique: the
  `assets/riyal.svg` artwork painted as a CSS mask off a box carrying its own
  37:41 proportions, sized in `em` so it tracks the figure. `svCurrency` is
  gone from both dicts; `svCurrencyAria` carries the accessible name.
- **The two notes under the table are NOT cards** (updated artboard, same
  day): plain blocks either side of a 1px rule. The rule is its OWN grid
  item rather than a border on one of them, so it spans whichever block is
  taller — a border stops at its own box — and it is the one thing that
  drops when the two stack. «Draft 2 مجانًا» became «المسودة الثانية مجانًا».
- ⚠️ **«ضمان الخدمة» PROMISES SOMETHING `terms.html` DOES NOT.** The card
  offers «تقرير مصحح أو استرداد كامل خلال 7 أيام إذا لم يطابق التقرير وصف
  الخدمة»; the published policy is a full refund *before assignment*, none
  once work begins, and a full refund within 14 business days on platform
  failure. Shipped as the artboard wrote it, because it is the owner's copy —
  but **one of the two has to move**, and refunds are manual in the Moyasar
  dashboard either way, so honouring it is a business decision rather than a
  code one. Same trap as the 50% refund that was drafted and dropped on
  2026-08-19.
- ⚠️ **The row links are the only desktop route to either form now.** If this
  page is ever removed, `/submit` and `/treatment-submit` lose their way in.

**Recently shipped (2026-11-24) — mobile for /readers, and the page grounds:**

- **`/readers` has its artboard** («من يقرأ نصك · جوال 390»), one
  `@media (max-width: 999px)` block at the end of `css/readers-v2.css`:
  heads to the reading edge, the hero's two buttons stacked full-width, and
  each reader a **320px portrait over** its name, bio and chips rather than
  beside them, on the same hairlines.
  - `object-position: center 25%` is the artboard's and it matters: a 320px
    band of a 600x800 portrait centred vertically cuts the face in half.
  - `max-inline-size: none` on the photo — the 260px cap is the DESKTOP
    column's width, and stacked the portrait is the full measure.
  - The ordinal (`.rd2-reader__n`) is hidden. It numbers rows down a column
    on the desktop; stacked, each portrait already separates one from the
    next.
  - ⚠️ **The artboard carries the nine-axes band.** It does not belong here
    any more — that section moved to `/services` the same day, and the
    artboard was drawn before the move.
- ⚠️ **`.rd2`, `.ab2` and `.sv2` now paint WHITE**, like `.landing`.
  `styles.css` paints the page `#0e0202` from when these pages were dark;
  every band covers it, so it looked identical until two sections met on a
  fractional pixel and a sliver showed through as a hairline across the
  page. **Any new light page wants the same** — the wrapper's colour has to
  agree with the bands on it. `.sb2` already did; `.tm2` is cream and dark
  by design.

**Recently shipped (2026-11-24) — /readers, rebuilt:**

- **`readers.html` follows the new artboard**: a centred hero, the five
  readers as ROWS on hairlines (portrait, number, name + role on one baseline,
  bio, two tag chips), the nine axes as a 3x3 of cream chips, and the
  landing's closing slab. `css/readers-v2.css` was rewritten with it.
  - **The «المنهج» three-column band went** with the redraw. Its keys
    (`rdMethod*`, `rdM1T`…`rdM3B`) are orphaned in `js/i18n.js`.
  - **The page joined the LANDING's glass bar**, so only `.tm2` and `.sb2` are
    left in the dark group — /terms, /privacy and /submit, which do still open
    on a dark hero. Its nav mark is the `-ink` cut and its bar is the same six
    links, and it carries the unified `.lx-foot--light` footer.
  - **The name/role/bio read the SAME keys the landing's team strip does**, so
    the two pages cannot describe the same person differently. The artboard
    trims three of the bios; those edits therefore show in both places, which
    is the point of sharing the keys.
  - ⚠️ **The axes are numbered 01–09 in the ARTBOARD's order, which is not
    the report's.** It puts الأصالة last; `SCRIPT_SCHEMA` in
    `js/report-render.js` has Originality THIRD. The figures on this page are
    a count of nine, not a table of contents — if they are ever meant to be
    read as positions, the page and the schema have to be reconciled.
  - The old hero art (`readers-hero-bg-*.jpg`, `readers-hero-wordmark.svg`,
    `cta-readers-set.webp`) is unreferenced now but left on disk.

**Recently shipped (2026-11-24) — mobile for /about:**

- The «من نحن · جوال 390» artboard, one `@media (max-width: 999px)` block at
  the end of `css/about-v2.css`: heads to the reading edge, the hero's two
  buttons stacked full-width, the story's photograph **above** its copy
  rather than beside it, and the closing slab carrying its photograph the
  same way the landing's and /services' do.
- ⚠️ **The founders ARE on cards here, and the desktop deliberately is not.**
  The cream panel behind each one was dropped on request for the desktop;
  the artboard puts it back for the phone, and it is right to: stacked in
  one column the card is what separates one founder from the next, where on
  the desktop the two columns already do.
- Each portrait carries its OWN `object-position` (45% 30% and 62% 30%),
  from the artboard — a 340px band of either photograph centred would cut
  the subject out of frame.

**Recently shipped (2026-11-24) — /about, rebuilt:**

- **`about.html` follows the new artboard**: a centred hero, a «لماذا تأسست
  سين ون؟» band with a photograph beside it, the two founders as cards, and
  the landing's closing slab. `css/about-v2.css` was rewritten with it.
  - **Two sections went:** «ما يميّز سين ون» (the three trust cards) and the
    contact rows. The footer still carries the e-mail and the phone, which is
    everything the contact block held. The artboard also carries a four-figure
    stats band, shipped `display: none` in the export, so it was not built.
  - **The page joined the LANDING's glass bar**, leaving `.rd2`/`.tm2`/`.sb2`
    in the dark group. It opens on white and always did, so the black bar had
    been sitting on a white hero — the nav mark is the `-ink` cut here now,
    and the bar's five links match the landing's.
  - **The founders sit on NO card.** The artboard sets each on a cream panel;
    it was dropped on request, so the two go straight on the white page — and
    the 20px that separated two padded cards became the only thing between two
    blocks of text, hence the wider gap.
  - **The footer is `.lx-foot--light`, the unified one.** It began life as
    `.landing .pg--wide .lx-foot`, which meant this page could not have it
    without a second selector; it is keyed on a MODIFIER now and the landing
    and /about both carry it. **Keep the two markups identical** — they differ
    only in the links being root-relative here. Verified identical computed
    style and height.
    ⚠️ Rescoping that block by find-and-replace on `.landing .pg--wide
    .lx-foot` mangles the BEM children into `.lx-foot--light__col`, which
    matches nothing and fails silently — the footer went white with the dark
    footer's type still on it. If it is ever rescoped again, check the
    children.
  - **The founders keep their existing `.webp` portraits.** The artboard ships
    the same two 800x800 crops as `.jpg`; there was nothing to gain by
    carrying a second copy of the same frame in a heavier format.
  - **The CTA points at `/#services`.** The artboard links a coverage page
    that does not exist yet — repoint it when that page is built.
  - **`/#coverage-types` and `/#journey` were repointed** in the overlay and
    the footer. Those ids now live only in the landing's NARROW block, so from
    here they resolved to a `display:none` element on a desktop: not a broken
    link, a dead one. Same trap as the bento chip; worth checking on every
    page that links INTO the landing.
  - Orphaned in `js/i18n.js`: `abT1H`…`abT3P`, `abWhyEyebrow`, `abWhyH`,
    `abContact*`, `abRawanFocus`/`abShahadFocus`, `abRawanQuote`/`abShahadQuote`.

**Recently shipped (2026-11-24) — the landing page is ONE page again:**

- **`.pg--narrow` IS GONE, and with it the dual-structure document.** The
  «الرئيسية · جوال 390» artboard arrived and turned out to carry the DESKTOP's
  sections in the desktop's order — hero, partners, services, what-you-get,
  team, voices, FAQ, CTA, footer — so the phone is this page restyled, not
  another page. That is the cleanup the entry below always promised.
  - `index.html` went **1730 → 904 lines**; `css/landing-v2.css` **2173 →
    ~1450**. Every visitor had been downloading both pages and every string
    existed twice.
  - **The `-d` id suffixes are gone.** Every section has its canonical id
    (`#top`, `#services`, `#why`, `#team`, `#voices`, `#faq`, `#contact`),
    and the `.pg--wide ` prefix was stripped from ~90 rules.
  - **The overlay's two dead anchors were repointed**: `#coverage-types` →
    `/services`, `#journey` → `#why`. `HASH_ALIAS` in `js/main.js` keeps
    mapping the old names for anything outside the repo still linking them,
    and `visibleTarget()`'s visibility test is now a no-op kept only as its
    home — see the comment there.
  - **Six sections did NOT come back.** The narrow block carried yesterday's
    intro, three price cards, the eight axes, the journey, the two audiences
    and the partnership row. The mobile artboard has none of them, so a
    phone now sees exactly what a desktop sees.
    ⚠️ **`/treatment-submit` therefore has no route from the landing at all
    any more** — the price cards were the last one. It is reachable from
    `/services`, which is where it belongs.
  - The mobile styles are one `@media (max-width: 999px)` block at the END of
    `css/landing-v2.css`, keyed on the nav's own breakpoint so the bar and the
    body still change character at the same width.
  - **The closing slab DOES carry its photograph on a phone** (added
    2026-11-24, on both the landing and /services). The two stills are
    `position: absolute` for the desktop collage and `display:none` below
    1100; one of them comes back as a plain 200px block in the flow.
    - ⚠️ **`display: contents` on `.lx-cta__copy` is what makes that
      possible.** The button is the copy's last child, so without dissolving
      that box the image can only land above the heading or below the
      button, and the artboard puts it between the sub and the button. The
      box takes over the copy's gap as a result.
    - **still--1, not --2**: `cta-wall.jpg` is a near-black wall and reads as
      an empty panel on a black slab.
  - **Two things the artboard has that the page does not**, both deliberate:
    the FAQ rows are the desktop's **hairlines, not grey cards** — the
    artboard draws each question on a panel, it was built that way and taken
    back out on request, since three other sections already use grey cards
    and the FAQ reads as a list;
    the hero button is **red**, not the artboard's black, because the owner
    asked for it to match the CTA's; and the closing slab has **no
    photograph** on a phone, since the two stills are `display:none` below
    1100px and reinstating one is layout work the artboard does not justify.
  - ⚠️ **`.landing` paints WHITE now**, overriding `background: var(--bg)`
    (#0e0202) in `styles.css` from when the page was dark. The bands all
    paint white over it, so it looked identical — until two sections met on
    a fractional boundary and a sub-pixel sliver of the near-black ground
    showed through as a hairline across the page. That is what the "thin
    line" between sections was on a phone. Any page whose bands are all
    white wants the same: the wrapper's colour has to agree with them.
  - **The social-proof copy is ONE line at every width** (2026-11-25). It had
    a `<br>` inside the string and a 24ch cap protecting that break; both are
    gone, so it runs beside the figure rather than stacking under the faces.
    - The `<br>` stays in the string and is hidden in CSS, so a narrow
      desktop can still wrap it — English does, at 1000px, which is the
      graceful case. **No `white-space: nowrap`**: at 1000 the English line
      needs exactly the width it has, and nowrap would overflow where
      wrapping merely costs a second line.
  - **The social-proof row SPREADS on a phone** (`justify-content:
    space-between`), and its copy grows into what is left and **reflows** to
    that width — the desktop's forced break would leave the line short of
    the box.
    ⚠️ **That is why the string carries a SPACE before its `<br>`.** Hide a
    break with no space around it and «فريقنا» and «منذ» render as one word.
    The space collapses wherever the break is honoured, so the desktop is
    unaffected — but do not remove it from either dictionary.
  - ⚠️ **`.hn__in` must say `align-items: stretch` there.** The base rule sets
    `start` for the desktop GRID, and in a column flex container that is the
    CROSS axis — so the hero's frame shrank to its content and sat against
    the page's reading edge with the width empty beside it. Caught on a real
    phone, not in the pane.
  - **The hero figure is `34cqw` on mobile, down from `43`, AND CAPPED AT
    132px** (2026-11-26). ⚠️ **The cap is the load-bearing half.** The frame
    is a fixed 380px tall below 1000px but as wide as the viewport, so a
    figure sized in `cqw` keeps growing on a tablet while the box it sits in
    does not — at 820px the mask reached the frame's floor and sat **107px
    over** the bottom-anchored caption. The phone is unaffected (34cqw is
    124px at 390); the cap only binds above it.
    **The mask also starts at 18%, not the desktop's 28%** — that is the
    room the three-line captions need below it.
  - ⚠️ **The slide CAPTION is anchored to the frame's FOOT there, not to the
    mask.** On the desktop it hangs off the mask's own geometry (28% plus the
    figure's height) so the two cannot drift apart — but that makes its
    position a function of the figure, and in a short frame a tall figure
    walks it onto the progress bars. Shrinking the figure alone was not
    enough: the three captions are 1 and 2 lines long, and only
    bottom-anchoring clears the bars for all of them. 31px clear at 390,
    identical on every slide.
  - ⚠️ **The «ما الذي تحصل عليه» cards are TOP-aligned, not
    `space-between`.** Their three children are the chip, the heading and
    the body, so sharing the slack made each heading's position a function
    of how long the body under it was — card 01 has the shortest copy and
    its heading sat a line and a half below the others'. The chip-to-heading
    gap is carried by the HEADING'S OWN MARGIN now, because one flex `gap`
    cannot be 46px above the heading and 8px below it.
  - ⚠️ **`.lx-team__over` is `display: none` below 1000px.** It is a HOVER
    panel, and a phone has no hover, so it sat permanently open over every
    portrait. The bio it carries is on `/readers`.

*(history)* **2026-11-23 — the landing page, restructured (DESKTOP ONLY).** The
dual-structure document described below was deleted the next day; the notes on
the desktop design itself all still hold.

- **`index.html` now carries TWO page structures and switches between them at
  1000px.** The desktop one is the new artboard; the narrow one is yesterday's
  page, verbatim from `3b774b1`. The artboard is desktop-only by the owner's
  instruction and the phone is to keep what it had until a mobile artboard
  arrives, and the two shapes are too different to be one set of markup — the
  hero, the writers' section, the closing CTA and the footer are each a
  different shape, and the narrow page carries six sections the desktop one
  deleted. See `.pg` in `css/landing-v2.css`.
  - **THIS IS TEMPORARY AND IT IS NOT CHEAP.** Every visitor downloads both and
    the copy exists twice. When the mobile artboard lands, `.pg--narrow`, every
    `.pg--narrow`-scoped rule and the restored sections go, and the remaining
    block loses its wrapper and its `-d` id suffixes.
  - **The narrow block keeps the CANONICAL ids** (`#top`, `#about`, `#what`,
    `#reading`, `#looking`, `#coverage-types`, `#journey`, `#audience`, `#team`,
    `#voices`, `#partnership`, `#faq`, `#contact`) and the desktop block's
    collisions are suffixed `-d`. That way round because the OVERLAY — the only
    menu below 1000px — links to yesterday's anchors unchanged, while the
    desktop bar is `display:none` there and points at the `-d` copies.
  - **Scoping is by wrapper, not by media query.** Most of each page's CSS names
    classes the other does not have and needs none; the ones that exist in both
    with different values are listed together under "what the two blocks fight
    over" — the ground colour, the FAQ's ground, `.lx-team__n/__r` — plus the
    whole of `.hn*`, `.lx-vox*` and `.lx-cta*`, which are prefixed `.pg--wide`
    (today's) or `.pg--narrow` (yesterday's).
  - **Two JS fixes were forced by the duplication, and both are real bugs the
    single page would never have shown:**
    - `heroNumbers` is **a function called per hero** rather than an IIFE over
      the first one. It takes `.hn__stage` if the hero has one and the `.hn`
      itself otherwise, and finds the labels at `.hn-slide__lab` or, failing
      that, `.hn__h-l`. The hidden hero costs nothing: its
      IntersectionObserver never fires for a `display:none` element, so that
      loop is never started.
    - **The FAQ binds per block.** `id="faqCats"` became `class="faq-cats"`
      (two of an id is invalid) and the filter now scopes its items to the
      enclosing `.faq`. Before that, one `getElementById` bound one set of
      pills, left the other dead, and still filtered EVERY `.faq-item` on the
      page — so the hidden block's list drove the visible one's.
    - `voxDeck` picks the `.lx-vox` that actually contains a `.lx-vox__nav`,
      since both structures have a `.lx-vox` and yesterday's is the two-card
      block with no deck in it.

**The desktop structure**, hero → partners strip → services (four bento cards)
→ what you get → the team → the writers' messages → FAQ → closing CTA → footer:

- **The site's own scale is 90%, and the class is `zoomed`.** It was 75%
  (`html.z75 { zoom: .75 }`) while the design was drawn to be read that way.
  It went to 110% first and that overshot: the view being matched was a
  browser at 125% over the old .75, which is 0.9375 — so the number that
  reproduced it was never 110. Settled at 90%. **The class was renamed
  because it had to be touched in nine files the moment the number moved** — a
  class that names its own value lies the first time the value changes.
  Desktop only, as before (`@media (min-width: 1000px)`), so the narrow page
  still renders at 1.
  ⚠️ **A `vw` resolves against the UNZOOMED viewport under `zoom`.** Every
  `vw` term on the page is therefore in screen pixels, not layout pixels, and
  that is why raising a clamp's CAP can do nothing at all while raising its
  middle term is what moves the element. Hit twice; see the hero's frame.
- **The DESKTOP type is on a 4px grid**, by instruction: every font-size there
  renders as a multiple of four — the whole page is 12 / 16 / 20 / 28 / 32 /
  44 / 48 / 64 / 88 / 248. Three things this needed beyond rounding:
  - **A clamp can only put its two ENDPOINTS on the grid**, since the middle
    term is a fraction of the viewport. The quote was the one clamp still
    landing mid-range at 1440 (2.1vw = 30.24), so its vw term went to 2.3 and
    it caps at 32 there; every other clamp was already capping.
  - **`.hn-slide__plus` is no longer `.36em` of the figure.** A size derived
    from another size cannot be held on the grid — 36% of 248 is 89.28 — so it
    is its own `clamp(40px, 15.5cqw, 88px)` against the same container, which
    keeps the proportion and lands on 88. The figure itself is 248, not 250.
  - **The LINE BOXES are on the grid too** (added after the sizes): every
    `line-height` is a px multiple of 4 rather than a ratio, so a line lands on
    the grid instead of wherever 1.28 or 1.85 happened to put it. For a fluid
    font the line-height is a clamp as well, both endpoints on the grid, the
    ratio preserved between them. Measured at 1440 and 1920: the line boxes are
    16 / 20 / 24 / 28 / 32 / 36 / 40 / 48 / 60 / 84 / 88 / 248, nothing off.
  - **Buttons and pills keep `line-height: normal`, deliberately.** Their height
    is padding around a single line, so pinning the line box would move every
    control on the page to fix a number nobody can see. The explicit values are
    for text that wraps.
  - **Several of the rules are UNSCOPED and reach the narrow page too.** Each
    one's old value is pinned back under `.pg--narrow` in the "what the two
    blocks fight over" block, so mobile's type is what it was. Measured at
    390px: 11.5 / 12.5 / 13 / 13.5 / 14 / 14.5 / 15 / 17 / 19 / 21 / 22 / 26,
    all untouched.
  - **Left alone on purpose:** `.lx-h--sm`, `.lx-link` and every `.lx-svc__*`.
    They sit in the desktop half of the file but their markup is narrow-only
    (the price cards), so they are mobile's type, not the landing desktop's.
- **The hero frame was sized up on request**, from the artboard's 580 to 728 at
  the widest. **The middle term is what moved, not the cap**, and that is the
  catch worth remembering: under `zoom` a `vw` resolves against the UNZOOMED
  viewport, so at 1440 the old `40vw` was 576 and the 580 cap never bound at
  all. Raising the cap alone changed nothing; `50vw` is what makes it grow, and
  the cap now only does its job on a very wide screen. The hero is ~1020 layout
  px tall at 1440 as a result, so it no longer fits the fold — which is what
  the reference shows.
- **The copy column is CENTRED against the frame.** The artboard started it
  80px below the frame's top edge and let it hang there, which read fine at the
  drawn size; once the frame grew to 728 the copy was stranded in its top
  third, so `align-items: center` on `.hn__in` replaced that padding. Measured
  equal above and below at every desktop width (168/168 at 1440, 131/131 at
  1280, 89/89 at 1024). The base rule keeps `start` — below the breakpoint the
  two stack, and a stacked column has nothing to centre against.
- **The hero's copy was rewritten (2026-11-23)**: «نحو تطوير المواهب في الكتابة
  السينمائية» over «تسعى سين ون إلى دعم الكتّاب وصنّاع الأفلام…». `hnH`/`hnP` in
  both dictionaries, and the markup.
  ⚠️ **The page's META copy still carries the OLD headline** — `description`,
  `og:title`, `og:description`, `twitter:title` and `og:image:alt` all say
  «نكتشف الأصوات…», and the OG card image has that line rendered into it. So
  what a link preview shows no longer matches what the page says. Left alone
  because the ask was the hero; it wants a pass of its own, image included.
- **The hero is two columns and the h1 is a fixed headline again.** It was a
  full-screen band where the headline WAS the current slide's label; copy now
  sits in one column and the three figures in a framed box in the other, with
  the label moved inside the frame, one per slide. The wipe, the per-slide
  clocks and the no-JS fallback are untouched. **The figure scales with the
  FRAME, not the window** — `--hn-num` in `cqw` against a `container-type:
  inline-size` on `.hn__stage`; in `vw` it tracked a viewport the box no longer
  spans.
  - **The hero has ONE button, «قدّم نصك».** The quiet «اطّلع على نموذج تقرير»
    beside it was removed on request, and with it `.hn__cta--quiet` and the
    desktop page's **only** link to `/sample-report` — so the sample report now
    has no route from the desktop landing at all (the narrow page still has
    four). `hnSample` is orphaned in `js/i18n.js`. `.hn__acts` is still a flex
    row, so a second button can come back without touching the CSS.
  - **«سين ون بالأرقام» and its red dot are gone from the frame's foot**, so
    the bars are the only thing left in it — hence `justify-content: flex-end`
    there, since `space-between` parks a lone child on the START edge, which is
    the side the eyebrow used to hold. **The bars are CENTRED in the frame
    at every width** (2026-11-25). They sat on the end edge only because
    that is where `space-between` left them once the eyebrow went, which is
    a reason that expired with the eyebrow.
    **The frame keeps that line as its
    `aria-label`**: it is the carousel's accessible name, and dropping it too
    would leave the control unnamed. `hnEyebrow` is still the narrow page's.
  - **The slide's caption sits UNDER the figure, centred** (it was in the
    frame's top corner, opposite the counter). It is placed from the mask's own
    geometry — the mask's `28%` top plus its height — so the two cannot drift
    apart, **which is why `--hn-num` is declared on `.hn-slide` and not on
    `.hn-slide__mask`**: the caption reads it too. Positioning it off a hard
    number instead would come apart the first time the figure resized.
- **The photo→figure mapping follows the artboard: seats on 30+, chair on 3+,
  screen on 80+.** It had been chair / seats / screen because the seats
  photograph was picked for the hosting slide on request; the artboard orders
  them the other way and "as is" took it. **If that request still stands, the
  classes on the three `.hn-slide` articles are the whole change.**
- **⚠️ `#coverage-types` is GONE from the desktop page, and with it the only
  desktop route to `/treatment-submit`.** The three price cards were kept on
  the first pass because the artboard has no equivalent — it folds coverage into
  one bento card labelled «عرض التغطيات ←» with nothing behind it. That was
  raised and overruled ("APPLY THE DESIGN AS IS"), so the section is deleted.
  - **Card 01's «عرض التغطيات ←» goes to `/submit`**, by instruction, until a
    coverage services page is designed. It first pointed at `#coverage-types`,
    which only exists in the narrow block now — so on a desktop the anchor
    resolved to a `display:none` element and the chip silently did nothing.
    **That is the failure mode to watch for while the two blocks coexist:** an
    in-page link in one block whose target lives in the other is not a broken
    link, it is a dead one. Every remaining anchor in both blocks was checked
    against its own block and resolves.
  - **On a desktop the treatment product can still only be bought by typing the
    URL** — `/submit` is the script intake, and `/treatment-submit` has no route
    from the desktop page. The narrow page still has the cards, so a phone can
    reach it. The coverage services page is where that belongs.
- **The services section is TWO steps, not four cards** (redrawn 2026-11-23):
  «من التقرير إلى الاستضافة» — the report, then what the report can lead to —
  on two equal columns in one row. It was a 1.65fr/1fr bento over two rows
  carrying coverage, creative development, finding talent and hosting; the two
  middle cards went with the redraw, and their photographs
  (`svc-development-board.jpg`, `svc-talent-slate.jpg`) are still in `assets/`,
  unreferenced.
  - **Card 01 is a link, card 02 is NOT, and must not become one.** Hosting is
    not something a writer can buy — it is what happens to a project after its
    report, by nomination — so it closes on «بالترشيح بعد استلام التقرير»
    rather than on a button that would promise a purchase that does not exist.
  - Each card carries a step chip on the page's READING edge
    (`.lx-bento__step`, `inset-inline-start`) — top-right in Arabic, top-left
    in English. It sat on `inline-end` at first, so in Arabic you met the step
    last. **The ordinal is spelled out** — «الخطوة الأولى» / «الخطوة الثانية»
    — rather than «الخطوة» beside a red «01», so each chip is one string and
    there is no figure left to colour. `aria-hidden`, because the step is a
    position in a sequence the two headings already carry.
  - **No arrow glyphs on the buttons.** `.lx-bento__arrow` and
    `.lx-team__arrow` are gone with the `←` they drew; the narrow page's
    `.hn__arrow` stays, and so do the testimonial carousel's arrows, which ARE
    the button rather than decoration inside one.
  - **`.lx-bento__body` is a COLUMN**, so the chip sits under the copy on that
    same reading edge. Beside the text it was pushed to the far side, which in
    Arabic put the call to action on the left of a block read from the right.
  - **`.lx-bento__go` is SOLID cream with black text**, not the artboard's 14%
    cream wash with cream text on it. That wash read fine over the dark half
    of a photograph and vanished over the bright half — which is exactly where
    it sits on the coverage card.
  - `bento3*`/`bento4*` are orphaned in `js/i18n.js`; `bento2*` was repurposed
    for hosting rather than left pointing at copy the page no longer shows.
- **The desktop page is WHITE throughout.** Every band on the artboard is
  `#FFFFFF`, measured; the cream is a CARD colour only — the hero's pill and
  quiet button, bento 03, the four "what you get" cards, the readers' link, the
  footer's contact row. `.lx` therefore paints white, `.lx--white` is a no-op
  kept so the modifier still resolves, and `.pg--narrow .lx` puts the cream back
  for yesterday's page.
- **The writers' messages are one at a time** (`.lx-vox__item`, `voxDeck()`),
  and the block is CENTRED: the quote in guillemets, the name and the role
  under it, and one control group below — an arrow either side of the dots.
  - **There is no quote ornament.** It was a 150px red `”` above the quote; it
    went when the quote took its own guillemets, because a mark and a pair of
    quotation marks are the same device twice. The narrow page still has it.
  - **The quote is 30px, down from 46px.** At 46 it was a pull quote beside the
    raw message, carrying the section alone; centred under a heading it is a
    sentence being read, not a display line.
  - **The role is grey, not the accent.** Beside the name rather than under a
    quote of its own, red read as the louder of the two.
  - **The counter is gone** with the old split nav; the dots carry position.
    The group is `dir="ltr"` so ← stays physically left and → physically right
    whichever way the page reads — an arrow drawn as a glyph has to — while the
    STEP each takes is unchanged, the deck having no direction of its own.
    **The DOTS take their direction from the DOCUMENT, not from that wrapper**
    — first dot on the right in Arabic, on the left in English. They inherited
    the nav's `ltr` at first, which put the first message's dot on the wrong
    side of an Arabic page: an arrow is a glyph with a physical direction, but
    a row of dots is a position in a sequence and reads the way the page does.
  - **The quotes and the captions are TRANSLATED now** (2026-11-25, copy
    supplied by the owner). They were hardcoded in the markup and stayed
    Arabic on an English page; they are `voxQ3a`, `voxQ3b` and `voxQ1` in
    both dictionaries.
    ⚠️ **This REVERSES the rule above it**: names and film titles were
    deliberately left in Arabic in both locales, and the owner's English
    copy gives «محمد علي» as "Mohammed Ali — Writer of Guardians of the Lost
    City". All three captions follow suit. **Sukainah** and **Lays Haraj** are
    the owner's own spellings; **Ahmed Kurdi / Ghashna** is still a
    transliteration of mine and wants checking with him.
    أحمد كردي's message was written in English to begin with and reads the
    same in both.
  - **محمد علي opens the deck**, by request. `voxDeck()` starts on the first
    panel, so source order IS the order, and `is-on` belongs to whichever is
    first — it is the resting state a page with no script shows.
  - **The raw-message column is GONE.** It carried each message as it arrived,
    under «الرسالة كما وصلتنا», with a toggle to open the rest. Once the quote
    became a condensed version of the whole message the two said the same thing
    twice, so the column came off on request and the item is one column with
    the measure that column used to leave it (864px — the container less the
    440 and the 96 gap — so the line length is unchanged).
    **Two consequences:** Sakeena's quote is now a TIDIED excerpt with her raw
    words nowhere on the page, and Ahmed's second sentence was folded INTO his
    quote, which is where it had to go — dropping the column without that would
    have lost half of what he wrote. `voxAsSent` is orphaned in `js/i18n.js`;
    `voxMore`/`voxLess` are still the narrow page's.
  - **The panels share ONE grid cell, hidden with `visibility`, not
    `display`.** The three messages are 1, 3 and 6 lines long, so with
    `display: none` the deck collapsed to whichever was showing and the arrows
    and dots under it jumped up and down as you clicked through. In one cell
    the deck is always as tall as the longest message and the controls never
    move. It costs nothing in meaning — `visibility: hidden` takes a panel out
    of the accessibility tree and out of tab order exactly as `display: none`
    does — and it is scoped to `.lx-vox--js`, so the no-JS fallback is still a
    column of whole messages rather than three stacked on top of each other.
  - **No autoplay** — the hero cycles because its three
  figures are one statement; moving someone's words on a timer while they are
  being read is the wrong motion. Every panel renders visible and the nav is
  `hidden` until the script marks the root (`.lx-vox--js`), so a page with no JS
  is two whole messages rather than one message and five dead controls.
- **The CTA is a slab INSIDE the page**, not a full-bleed band over a photo: two
  grayscale stills are placed ON the black rather than behind it, so the heading
  reads at full contrast instead of through a 72% veil. The stills drop below
  1100px, where the copy and the collage would meet.
- **The nav bar is SIX**: من نحن · خدماتنا · لماذا سين ون · من يقرأ نصك ·
  تجارب الكتّاب · الأسئلة الشائعة. The artboard draws five and drops both
  الرئيسية and من نحن; **من نحن had to come back** — it lived only in the
  hamburger overlay, which is hidden above 1000px, so on the landing and on
  /about themselves `/about` could not be reached on a desktop at all. Every
  other page already had it in the bar. It is in the unified footer's first
  column too.
  ⚠️ **A cross-page link into the landing cannot know which block is
  showing.** /about's bar says `/#voices`, which on a desktop is the HIDDEN
  narrow block's section. `visibleTarget()` in `js/main.js` resolves it: take
  the canonical element if its `offsetParent` is set, otherwise its `-d` twin.
  It runs on load and on `hashchange`, since the browser's own jump will
  already have gone to the wrong one.
  **The OVERLAY carries yesterday's six**, and
  that asymmetry is deliberate — below 1000px the overlay is the only menu and
  it has to serve the narrow page's own anchors. The mark comes down to the
  artboard's 36px while the BAR keeps its 104px: that height is load-bearing,
  since the readers, terms and privacy heroes each pay for it and every in-page
  anchor is offset by it.
- **The links sit in the MIDDLE of the bar** on this page. `styles.css` pushes
  them toward the `nav__end` group with an auto margin, which suits the denser
  bars elsewhere; here the brand and the end group each take an equal share of
  the leftover space (`flex: 1 1 0`), which centres whatever is between them
  without absolute positioning and without caring how wide either side is.
  - **The auto margin needs beating TWICE.** `styles.css`'s English mirror is
    `html[dir="ltr"] .nav__links` (0,2,1), which outranks a plain `.landing`
    scope — without the matching override the left margin survived and nudged
    the group 11px off centre in English only.
  - **The link gap closes as the bar narrows** (`clamp(16px, 2.4vw, 34px)`).
    English runs wider than Arabic — five labels plus the pill — and a fixed 34
    left the group touching the pill at 1024, which pushed it off centre. There
    were briefly TWO gap rules here and the later one silently won; keep it to
    one. Centred to the pixel in both languages from 1024 up; English at
    exactly 1000, where the bar is fullest, still drifts ~7px.
- **The bar is GLASS.** It shipped black and was changed on request: the hero
  opens on white, so a black slab read as a band across the top of it. The
  landing's `.nav` is `rgba(255,255,255,.72)` with `backdrop-filter:
  saturate(180%) blur(18px)`, dark links, a black `.nav__cta`, and the **-ink
  cut of the mark** rather than the light one the other pages use. Three things
  that look optional and are not: an `@supports` fallback that paints it SOLID
  where `backdrop-filter` is unsupported (translucent white over the cards below
  would leave them legible through the links); a **hairline, not a shadow**, and
  only on `.scrolled`, since a shadow under glass reads as grime; and
  `.scrolled` kept in step with the resting state so the scroll handler in
  `js/main.js` still has nothing to undo.
  **The bar's pill is RED** (2026-11-25), the same primary the hero and the
  closing slab use, on all five light-bar pages. It was black — `.nav__cta`'s
  own cream-on-black would be a white pill on white — and black is what the
  artboard draws, but the page has exactly one primary action and it should
  look the same wherever it is offered. Hover is the hero's `#e63208`.
  **`.rd2`/`.tm2`/`.sb2`/`.ab2` keep the black bar** — they all still open on a
  dark hero — so the landing's bar no longer matches theirs. Intended trade: a
  bar belongs to the page under it before it matches the page next door.
  **The bar is NOT width-switched**, so the glass is on the narrow page too; it
  is chrome rather than page content.
- **The footer was rebuilt to the artboard, on the desktop block only.** Light,
  the MARK rather than the lockup, the blurb, a contact row, and three columns
  (روابط / تابعنا / قانوني). `.lx-foot`'s dark block stays for `/readers`,
  `/terms`, `/privacy`, `/submit`, `/about` **and the narrow page**, which all
  carry the old markup; the desktop one is `.landing .pg--wide .lx-foot`.
  - **The three labelled columns and the contact row are GONE** (removed on
    request). Terms and privacy survive as two quiet links in the bottom bar
    rather than under a «قانوني» heading: nothing else on this page links to
    them, and they are what a site taking payments has to keep reachable. The
    e-mail is still there as the address.
  - *(history)* **The contact row LOOKED like a field and was a link.** The artboard draws a
    placeholder beside a button; there is nothing to post it to (the interest
    endpoint was deleted in August), so the whole row is one `mailto:`.
  - **The call and WhatsApp buttons are not on the desktop footer.** The
    artboard has neither. The narrow page and the other five pages keep both.
  - **`.lx-foot__brand-col`'s 420 is INSIDE the ≥860 query**, and has to be:
    below that the top row is the base grid, whose implicit column is sized to
    content, so a fixed 420 widened the column instead of being clamped by it —
    `max-inline-size: 100%` then resolved against that same 420 and did
    nothing. The page overflowed to 444 and the fixed bar stretched with it.
- **New assets:** `partner-saudi-film-confex.png` (white artwork, knocked to
  black in CSS rather than shipped twice), `svc-hosting-stage.jpg` (bento 04),
  `cta-wall.jpg` (the CTA collage's second still), and `hero-num-seats-v2.jpg` —
  the artboard's own export of the seats photograph, a cooler grade at
  2576x1610 against the old 2000x1333. Renamed rather than replaced, per the
  cache rule; `hero-num-seats.jpg` is still live on the narrow page.
- **The deleted sections' i18n keys are still in `js/i18n.js`** — the narrow
  page uses them, and the file already carried a long dead tail from the v1
  pages besides. A real prune is its own job.


**Recently shipped (2026-09-07 → 09-11):**

- **Reply attachments in the writer Q&A.** A reader answering a question can send
  one file with the reply (10MB, extension allowlist). See the `/api/questions`
  and Storage entries for the mechanics. **The migration is required** —
  `alter table public.report_questions add column if not exists answer_attachment
  jsonb;` — and until it is run on a database, an attachment cannot be saved.
  Text-only replies deliberately do NOT write that column, so they keep working
  either way: an unused feature must not be able to break the one in use.

- **Landing page, restructured.** Read these before editing `index.html`:
  - **PACKAGES is now two audiences behind a tab.** `#coverage-types` holds
    `#pkgWriters` (three cards) and `#pkgPartners` (two). Only the partners panel
    ships with `hidden`, so with JS off the writers' pricing — what every inbound
    link means — is what renders. `#packages-partners` in the URL opens the
    partners tab and scrolls to the section.
  - **Treatment is ONE card.** Short and feature are still separate products
    (`treatment_short` / `treatment_feature`, 150 each), but the writer picks on
    the form's own required «نوع المشروع» select. **The card's link must carry no
    `?type=`** — `preselectType()` returns early without one, which is what
    leaves that select on its placeholder. Re-adding a `?type=` silently
    pre-picks a price.
  - **Prices:** the two script cards say «السعر حسب حجم النص» rather than a
    per-page rate, and the treatment card shows no price at all. `priceFor()` is
    unchanged; this is display only.
  - **Launch band:** `.ctype-card--launch` carries the gold «أسعار الإطلاق»
    strip. The band is ABSOLUTE, not a flex child — `.ctype-card` is
    `justify-content:space-between`, so a third child strands the head in the
    middle of the box. Room for it comes from the modifier, so an unbanded card
    keeps normal padding. Tajawal 800 is requested on `index.html` only.
  - **Journey is eight steps**, ending in hosting, industry reach and the
    opportunities that follow. Step 06 names the consent condition in the terms'
    own words — the terms promise sharing only «بعد موافقة الكاتب الكتابية
    الصريحة», so the page must not imply hosting is automatic.
  - The "السينما السعودية" card is gone (two remain). Its PNGs are still on disk,
    unreferenced — the copy is baked INTO the image, so they are the only copy of
    it.

- **Hero background video (`assets/hero-landing.mp4`).** Two traps, both learned
  the hard way:
  - **Never hide the video until it plays.** It used to sit at `opacity:0` and
    reveal itself on `playing`. WebKit gates muted autoplay on the element being
    RENDERED, so invisible meant refused, refused meant `playing` never fired,
    and only a click started it. It renders from the first paint now; `poster`
    covers the not-yet-playing case and CSS suppresses
    `::-webkit-media-controls` so nothing draws a play glyph. Do not reinstate
    the reveal.
  - **`cover` crops hard as the viewport narrows**, and this footage is centred
    Arabic — a phone kept a quarter of the frame's width and sliced words onto
    the headline. Below a **3:2 viewport** it letterboxes instead. Keyed on
    aspect-ratio, not width: a short wide window is fine at any width.
  - Low Power Mode and a per-site "Auto-Play: Never" still refuse, and neither is
    reachable from the page. The poster is what that degrades to.

- **Arabic keeps its face in English.** `--font` swaps to IBM Plex Sans on
  `dir="ltr"`, which has NO Arabic glyphs — so Arabic on an English page fell
  through to the system UI font. Every LTR stack now names the brand's Arabic
  face after Plex (`coverage.html` → Almarai, `report.html` + both samples →
  Tajawal). Fallback is per GLYPH, so Latin still gets Plex. The admin panel was
  never affected: it sets Almarai directly on `.adm`, not through the variable.

- **Readers can claim again once QA has it.** The one-active-assignment gate
  counted any undelivered script, so a reader was blocked through the whole
  quality review. "Active" now means the coverage is still theirs: no row,
  `in_progress`, or `revision_requested`. `submitted` and `approved` do not
  block — `approved` included, so the rare failed-delivery path (`delivered_at`
  still null) does not strand them on finished work. Enforced in
  `api/claim-script.js`; `js/admin.js` mirrors it to grey out the button. It is a
  claim-TIME gate, not a running cap: a revision coming back while they hold a
  second script leaves them with two, by design.

- **Deliveries shows when the report was sent.** New «تاريخ الإرسال» column, date
  in the cell and the full timestamp on hover. `renderDetailRows` is shared with
  the all-submissions tab, so the column is opt-in through a trailing
  `sentAtCol` argument — that tab passes nothing and is unchanged.

- **Team page:** حسن زروق added (second, after ود القبلان). Bios are equalised by
  `grid-auto-rows: 1fr` plus a flex card with `flex:1` on the bio, so every
  description occupies the same block without clamping anyone's text — and a
  longer bio simply grows the row. Reverted below the single-column breakpoint,
  where matching to the longest bio is only whitespace.

- **RTL form fields need BOTH.** `answer.html` / `ask.html` textareas set
  `direction:rtl` + `text-align:right` in CSS **and** `dir="rtl"` as an
  attribute: some engines place a control's PLACEHOLDER from the attribute, not
  the CSS, which left it floating away from the caret.

- **Copy:** the hero line, the quote block (two lines), and the «من الفكرة» section
  were rewritten, and «دليل المنصة» became «ما هي تغطية النصوص؟» on both the hero
  button and the nav. That nav label lives on SEVEN pages — five via
  `data-i18n="navGuide"`, plus `submit.html` and `treatment-submit.html` as
  literal text. **Those two forms carry no i18n at all**: they are Arabic-only, so
  any shared-copy change has to be made in their markup by hand.

**Recently shipped (2026-09-01):**
- **NEW BRAND LOGO — a horizontal lockup replacing the old vertical one.** The
  supplied artwork is «سين ون» over a serif "Scene One" beside the bracket-frame
  clapper mark. Brand red is unchanged (`#CD2E07`, the same value already in the
  code). Two files were supplied, white-artwork and black-artwork, both 852x318.
  - **The aspect ratio went from ~0.9:1 to 2.7:1, and that is what breaks things.**
    Every box sized for the old near-square logo now renders three times wider.
    The rule that follows: **a surface with width gets the full lockup, a square
    or short box gets the MARK ALONE.** Concretely — nav (56/64px), the menu
    overlay (56px), the partnership row and the **report header (64px)** get
    `scene-one-logo-v2.png`; the admin login (64x64), the admin sidebar (46x46),
    the coverage workspace header (30px tall) and the **`.bar` chrome strip on
    report / sample / ask / answer (26px)** get `scene-one-mark-v2.png`. Put the
    lockup in a square box and it renders at a quarter height, illegible; put it
    in the 44px `.bar` and its wordmark is unreadable. (Those two filenames are
    now `-v3.svg`; see the vector note below. The SPLIT is what matters here.)
  - **The mark files are a straight crop of the supplied artwork**, not a redraw:
    there is a clean 33px alpha gap at x455-487 separating wordmark from mark, so
    the mark is `crop(488, 0, 852, 318)` = 364x318. Regenerate them that way if
    the source is ever reissued.
  - **~~These are PNG, not SVG~~ — SUPERSEDED 2026-09-08: the vector arrived.**
    The logo was reissued as two SVGs (white artwork and black artwork, viewBox
    `0 0 211 80`) and every in-page use now points at `-v3.svg`:
    `scene-one-logo-v3.svg` / `scene-one-logo-light-v3.svg` for the lockup,
    `scene-one-mark-v3.svg` / `scene-one-mark-light-v3.svg` for the mark. The
    lockup/mark split above still holds — a wide surface gets the lockup, a
    square or short box gets the mark.
    - **The mark SVGs are extracted, not redrawn.** Everything from the first
      bracket-corner path (`M119.756 33.2711` white / `M120 33.2711` black) to
      `</svg>` is the mark; the file is that slice under `viewBox="119.756 0 91
      79.7166"` (black: `120 0 91 79.7166`). Re-cut them that way if the source
      is reissued — do not hand-trace.
    - **Two things stay raster, and must.** `scene-one-email-logo.png` (email
      clients do not render SVG) and `favicon-v2.png`. Both are regenerated FROM
      the new SVGs by rendering at 4-8x in headless Chrome and downsampling, so
      they track the vector rather than drifting from it.
    - **The old `-v2` PNGs are still on disk on purpose** — `MOYASAR_LOGO_URL`
      may be an absolute URL pointing at one (see the checkout note below), and
      deleting the file would break the checkout logo rather than update it.
      Clear that variable first, then they can go.
  - **`favicon-v2.png` is generated, not supplied** — the white mark on the brand
    `#0E0202` rounded square (same radius ratio as the `favicon.svg` it replaces),
    256px, 9% padding. Regenerated 2026-09-08 from `scene-one-mark-v3.svg` at the
    same 209x183 footprint, 50px corner radius, so the filename (and every
    `rel="icon"` line) is unchanged. The padding was tightened from 17% because at a real 16px
    tab size the brackets and the S mush together; don't pad it out again. It
    replaced BOTH the old `favicon.svg` and the `alternate icon` PNG line, so
    every page now carries one `rel="icon"` link.
  - **Everything is `-v2`-suffixed on purpose** — per the cache rule below,
    renaming is the only reliable way to retire an asset returning visitors have
    cached. Replacing the logo in place would have shown them the old one.
  - **`.partnership__logo` dropped 92px -> 64px** (mobile 76 -> 54) and its comment
    now reads the opposite way round: ours used to be set TALLER than the
    association's because it stacked the mark above the name, and at equal
    heights the wide lockup dominated the row instead. Don't restore the old rule.
  - **`.rep-wm` IS GONE, and the report header carries the lockup instead.**
    The header used to be the mark with a letterspaced `SCENE ONE` set in the
    page font underneath it. That text was the OLD wordmark, so swapping only the
    mark left the report — the sample pages, the writer's real report and the
    PDF — looking untouched by the rebrand, which is exactly how it was reported
    on 2026-09-01. The lockup carries its own wordmark, so `.rep-wm` was deleted
    rather than left to contradict it: markup in `js/report-render.js` and in
    `sample-treatment-report.html`'s own copy, plus the CSS in all four
    self-contained report pages. **Don't reintroduce a text wordmark under that
    logo.**
  - **A first pass put the MARK in the report header and that was wrong.** The
    reasoning was that `.rep-wm` already said "Scene One" so the lockup would
    duplicate it — correct as far as it went, but it kept old-brand typography on
    the page. It also rested on a misreading: at equal size the old and new marks
    are near-identical, so mark-only reads as "nothing changed". The new mark is
    NOT a bolder redesign; it only looks that way if you compare the black
    artwork upscaled against the white artwork small.
  - **THE EMAILS CARRY THE LOGO TOO, from one shared `lib/email-brand.js`.**
    Ten templates across `lib/submission-emails.js`, `lib/assignment-notices.js`,
    `api/review-coverage.js` and `api/questions.js` used to open with letterspaced
    `SCENE&nbsp;ONE` text; they now all call `brandHeader(marginBottom)`. It lives
    in `lib/` so it costs no serverless function slot, and in ONE place because a
    brand header that drifts between ten templates is what a writer notices with
    two of our emails open. Three constraints are baked into that helper and
    stated in full at the top of it — read them before touching it:
    - **The URL is absolute and hardcoded to production**, deliberately NOT
      `SITE_URL`: that is Preview-scoped on preview deploys, and a preview behind
      Vercel Authentication answers an image request with an SSO redirect, so
      every test email would show a broken logo.
    - **THE EMAIL LOGO IS ITS OWN FILE with a white plate baked in:**
      `assets/scene-one-email-logo.png`, the black lockup on an opaque white
      rounded plate (920x386, shown at 185x77 so the lockup inside it is the
      same 171px wide as everywhere else). **Neither site logo works here** —
      both are transparent, and that is precisely the bug.
      **Why:** a force-inverting client (the Outlook family above all) rewrites
      an email's HTML/CSS colours but **cannot repaint the pixels inside a PNG**.
      Transparent black artwork on the white card therefore becomes a black logo
      on a card the client has darkened — **1.27:1, invisible bar the red dot**.
      Measured, not guessed. Baking the background into the image turns that same
      fact around: the plate cannot be repainted either, so it survives.
      Behaviour in all three modes: normal client — the plate is the card's own
      white, so it is **invisible** and the header reads as the plain black logo;
      colour-rewriting client — dark card, white plate, legible logo; whole-email
      filter/invert — plate and logo invert together, white logo on dark. All
      legible.
      **This is why the swap was never like-for-like with the text it replaced.**
      Text got recoloured by the inverting client and always stayed legible; an
      image gets no such rescue.
      **A dark HTML band around the WHITE artwork was tried first and rejected.**
      It survived inversion equally well, but it was heavy in the light mode that
      most recipients actually see — protecting the rare case by spoiling the
      common one. Don't reinstate it.
    - **The alt text is styled dark**, matching the plate, for the many clients
      that block remote images and render alt text with the img's own styles — a
      blocked logo still reads as a letterspaced "Scene One".
    **History worth knowing:** this was built, previewed, rejected and reverted in
    full earlier the same day, then reinstated once the rendered preview was seen
    beside the rebranded report. If it looks contentious in the log, it is settled.
  - **`payment-status.html` uses the BLACK lockup on its white card**, with no
    dark band — deliberately unlike the emails it otherwise resembles. It is a web
    page we render ourselves, so nothing is going to rewrite its colours behind
    our back; the band exists only to survive email clients.
  - **The rebrand is COMPLETE**, including the one surface outside the repo: the
    Moyasar hosted checkout logo was uploaded in the dashboard on 2026-09-01. The
    only thing left to confirm is the `MOYASAR_LOGO_URL` override described in the
    TODO below — set it wrong and the dashboard upload is ignored.
  - The old `scene-one-logo.svg`, `scene-one-logo-light.svg`, `scene-one-mark.svg`,
    `favicon.svg` and `favicon.png` are now **unreferenced but still in `assets/`**,
    left in place deliberately rather than deleted.


**Recently shipped (2026-12-19) — Production Talent, a new subsystem:**

- **A public expression-of-interest form (`/talent?p=<slug>`) and a staff-only
  dashboard section**, so Scene One can collect crew for a film project. First
  project: «ليس حرج». **SQL applied 2026-12-19** (`supabase/talent-schema.sql`,
  idempotent).
- **FIVE TABLES, and the split is the design.** `talent_profiles` is the
  PERSON, deduped on a normalised phone (`phone_key`: country code and leading
  zero stripped, so `+966 5x` and `05x` are one person). `talent_applications`
  is profile × project and carries the status, the internal note and the
  assignee — facts about an application, not about a person. A second project
  therefore costs one application row, never a second copy of someone.
  `talent_departments` is a TABLE, not an enum: adding one is a row.
- ⚠️ **STAFF ONLY, and it is the database that says so.** Every `talent_*`
  policy is `is_staff()`. **A reader must never be added** — a reader passes
  `is_admin` but not `is_staff`, and an applicant's phone number is not theirs
  to browse. Same rule as the `member-cards` bucket. The hidden nav button is a
  convenience over that gate, not the gate.
- **THE ADMIN SIDE ADDED NO SERVERLESS FUNCTION.** Staff read and write
  `talent_*` straight from the browser under RLS, the way the kanban already
  writes `co_reader_id`. Only the PUBLIC submission needed a function, because
  an applicant has no session at all.
  ⚠️ **That takes `/api` to 12**, exactly the old Hobby ceiling. The team shows
  Pro but a thirteenth has still never been tested — count before adding.
- **`api/talent-apply.js` is one file with two branches**, GET (the project +
  departments the form draws) and POST (submit), the shape `api/questions.js`
  uses. There is **no anon RLS policy anywhere** in the subsystem, so going
  round this file to PostgREST reaches nothing.
  - **Spam: a honeypot plus an HMAC-SIGNED fill-time token.** Unsigned, a bot
    would just post an old timestamp and skip the minimum fill time. Keyed on
    the service-role key — server-only and already required here, which beats a
    new env var nobody sets (this project has lost a day to exactly that).
  - **A closed or unknown project returns the SAME 404**, so a retired link
    cannot be used to probe which projects exist.
  - **The notification can never fail the request.** The applicant has done
    their part; an unsent notice is our problem. No `RESEND_API_KEY` = no email,
    row still saved.
- ⚠️ **`is_open` defaults to TRUE.** A project row is a LIVE PUBLIC FORM the
  moment the code is deployed. «ليس حرج» was closed by hand before the first
  push and is reopened from the dashboard.
- **The public page follows a brief that contradicts itself.** It asks for
  "IBM Plex Sans Arabic" AND "maintain Scene One's existing typography" — but
  Plex Arabic was removed from this codebase in August and Arabic is Tajawal
  everywhere. **It uses Tajawal.** One line in `talent.html` to reverse.
  Otherwise the brief is followed literally: white ground, black type, grey
  secondary, NO accent (the brand red appears nowhere), no cards, borders,
  shadows or illustrations, grey-filled inputs, labels above, single column.
- **CSV, not xlsx** — a real `.xlsx` needs a library and a build step, and this
  project has neither. ⚠️ **The BOM is load-bearing**: without `\ufeff` Excel
  reads every Arabic name as mojibake. Cells opening `= + - @` are prefixed so
  Excel cannot treat them as formulas.
- **WhatsApp links normalise the number** — `wa.me` rejects a local `05…`, so
  it is forced to `966…`.
- ⚠️ **Open:** «مجال آخر» is seeded under `stage = 'distribution'`, so it renders
  inside «العرض والتوزيع» instead of standing alone as a catch-all. And the
  department list is GLOBAL — every project offers all 15. The brief wants the
  system reusable, and a future writers'-room project would want the writing
  department (seeded then deactivated, never deleted, for exactly that reason).
  Per-project departments means one join table and no new function.

**Recently shipped (2026-12-02) — V2 continued: one job per section:**

- **A reader filling a report found themselves writing the same note in three
  places.** The cause was that two of the four boxes had NO guidance at all and
  one asked for three different things. Each now states its single job:
  - **«الانطباع العام»** — what the project reads as. Nothing else.
  - **«نقاط قوة المشروع»** — what worked and is worth keeping.
  - **«ما يحتاج إلى تطوير»** — priorities for the next draft, with an example
    from the treatment for each: where it appears and what it costs.
  - **«الخلاصة»** — why THIS verdict, in a sentence or two.
  ⚠️ **Change one and check it still differs from the other three.** The
  strings sit together in `UI` in `js/coverage.js` with that warning on them.
- **STRENGTHS MOVED into «02 التقييم العام للمشروع»** (treatment only), where a
  writer revising can find what to keep. **Moved, not copied** — the brief
  forbids a second strengths box, and a copy would be two elements writing one
  key. Done by relocating the DOM node in `applySchemaShape()`, the same place
  the cards are reordered, so it keeps its id, `overall.strengths`, its QA note
  box and the finalize check. A SCRIPT coverage has no such card, so its
  strengths stays in «ملاحظات عامة» — verified unchanged.
- **The «التقييم العام» box was removed and brought back the same day, narrowed
  to «الانطباع العام».** ⚠️ **The stored key is still `assessment`** — it was
  deliberately never dropped during the removal, which is the only reason no
  treatment lost its text. `mergeCoverage` still carries it.
  ⚠️ **Its finalize check must track the box.** While the box was gone the
  check had to go too: requiring a field nothing can fill makes every treatment
  permanently unsubmittable, with a disabled button and no explanation.
- **The three VERDICT options now carry a definition each, stacked.** Three bare
  labels left «يستحق النظر مع التطوير» and «يحتاج إلى تطوير إضافي»
  indistinguishable. The test is the NATURE and EXTENT of the work: Consider
  says the core is NOT rebuilt, Pass names what counts as core (الفرضية /
  الحبكة المركزية / دوافع الشخصيات / البناء الدرامي).
  - ⚠️ **ONE WORDING, TWO SURFACES.** The picker reads `decisionDesc` straight
    out of `js/report-render.js` — the same strings the report prints beside
    the verdict. **Do not add a second copy**; these verdicts have carried four
    different wordings across the site before.
  - `buildSeg` gained an optional `descer`; only the verdict passes one, and
    the nine scorecard rows render exactly as before. The description lives
    INSIDE the button because `refresh()` rewrites the button's className.
  - ⚠️ The Recommend LABEL («قويّ بما يكفي لعرضه على جهات الصناعة») and its new
    DEFINITION (ready for كتابة السيناريو) point slightly different ways. Both
    are the owner's copy; one should move.
- **A REFERENCE LINK beside the file attachment** — `data.resourceLink`
  {url,title,note}. Often the reference is a video, and a bare URL tells a
  writer nothing, so the NOTE is the feature.
  - ⚠️ **`safeUrl()` in `report-render.js` is the security gate, and the only
    one.** The URL reaches `coverages.data` through the assignee's ordinary
    autosave, which writes `data` wholesale — **no server-side validator stands
    between a reader and that string**. The scheme is proved where the href is
    built, which covers the workspace preview, the hosted report and the PDF at
    once. Anything not http/https renders as plain text. Tested against
    `javascript:`, `data:`, mixed case and protocol-relative.
  - The workspace warning is a courtesy, not the gate.
  - **ASSIGNEE ONLY** — it rides the coverage row, which RLS locks. A reviewer
    can attach a FILE (via `/api/review-coverage` `set_attachment`) but not a
    link; giving them it means extending that endpoint.
  - **Not in the approval email.** The email names the file but never links it,
    because signed URLs expire — a plain https link would not, so this one
    could go in. Server-side change, not done.
  - ⚠️ **It is NOT treatment-only** — the markup is shared, so a script
    coverage can carry one too. Additive (nothing renders without a link), but
    it is a new capability on the screenplay product.
- **Still not done from the brief:** structured repeatable development notes
  (§7), assessment scope and version (§2), multi-resource references with type
  and related criterion (§8), the writer/internal preview modes (§10).

**Recently shipped (2026-12-01) — the treatment rubric, V2:**

- **NINE criteria, from the owner's «Treatment Coverage V2» brief**, replacing the
  eight of 2026-10-31: Concept & Theme · Hook · Originality · Stakes & Plot ·
  Characters & Character Arcs · Cinematic Treatment · Structure & Pacing ·
  Production Feasibility · Presentation & Format.
- **Three keys MOVED, four were relabelled in place, and the split matters.**
  `Premise & Theme` is the SCRIPT's key, so relabelling it would have changed the
  screenplay rubric, which V2 must not touch — hence new treatment-only keys
  `Concept & Theme`, `Cinematic Treatment` and `Production Feasibility`.
  `Stakes, Conflict & Plot`, `Characters & Arcs`, `Structure & Momentum` and
  `Treatment Clarity` keep their stored identifiers and carry new labels; all
  four were treatment-only already. **Verified: `SCRIPT_SCHEMA` is unchanged,
  Dialogue included.**
- **No pre-V2 treatment loses a word.** `TREATMENT_SCHEMA.legacy` carries
  `Premise & Theme` → Concept & Theme and `Genre, Tone & Cinematic Potential` →
  Cinematic Treatment, text and scorecard level both. `Production Feasibility`
  is new and has no legacy source, so an old coverage has nothing under it and
  `render()` drops a point with neither score nor text — no delivered report
  grows an empty section.
- **The guiding questions are READER-ONLY, and that is a visibility rule.** One
  question per criterion, plus six prompts (الرغبة · الاحتياج الداخلي · الدافع ·
  الفاعلية · التحول · صوت الشخصية) in a collapsed `<details>` on the character
  point. They live in `UI.evalGuide` / `UI.charGuide` in `js/coverage.js` and
  `report-render.js` never sees them — verified: the renderer contains no
  reference and a rendered report carries none of the markup. **Keep it that
  way; do not move them into a label map.**
- **Still ONE score and ONE textarea per criterion.** `scores: false` stands —
  the brief assumes a numeric scale, but treatments have had none since
  2026-10-31 and that decision was not reopened.
- **The market note `tProduction` was RENAMED, same day, to resolve a clash the
  new criterion created.** It was labelled «قابلية الإنتاج» — the same
  Arabic as point 08 — so a reader met one phrase twice with nothing to tell
  them apart. It reads «الحجم الإنتاجي والميزانية» / "Production Scale &
  Budget" now, which is **what the note has actually held since it absorbed the
  old `tBudget`** (see `legacyMarket`): scale, locations and the budget ceiling.
  The POINT is the story's own production demands as the treatment implies them;
  the NOTE is what producing it at that scale would cost.
  **Only the labels moved** — the stored key is still `tProduction`, so no
  coverage needed migrating. Verified: no treatment label now equals any other
  in either language.
- ⚠️ **This rewrites already-delivered treatment reports.** They render live from
  stored data, as every wording change here has. The brief asks that delivered
  reports keep their original wording; that needs a stored rubric version and
  versioned label maps, and was NOT built.
- **Not done from the brief:** assessment scope and version, the Story Overview
  restructure, the Overall Assessment field moves, the market reorganisation,
  structured development notes, multi-resource references, verdict rationale and
  definitions, and the writer/internal preview modes. The last three need schema
  and API work — `/api/report` and `/api/review-coverage` enforce writer-facing
  visibility server-side.

**Recently shipped (2026-10-31) — the treatment coverage restructure:**

- **The treatment report is now three parts** (Project Overview / Creative Assessment /
  Development & Industry Outlook), replacing the flat script-shaped document.
  `TREATMENT_SCHEMA` in `js/report-render.js` is the single source: the workspace, the
  writer's report and `sample-treatment-report.html` all drive off it.
- **Seven creative points, not nine.** Market viability and overall presentation LEFT
  the scorecard deliberately — production complexity and commercial fit are not
  measures of story quality, and scoring them alongside premise and character
  penalised difficult independent work. They are prose in Part III now.
- **No numeric scoring on a treatment.** `scores: false` on the schema kills the 1–5
  per point AND the /10; `autoScore`/`finalScore` return null, and the workspace hides
  the rating row. The four-level scorecard is the only rating. **Script coverage is
  unchanged** — 8 points, 1–5, /10, Excellent…Poor.
- **Two scales now exist.** `GLANCE_OPTS` (Excellent/Good/Fair/Poor) for scripts,
  `TREATMENT_OPTS` (Strong/Promising/Developing/Weak) for treatments, picked by
  `optsFor(schema)`. Stored as the English key either way; labels in `T.<lang>`.
- **A treatment LEADS with the creative assessment** (01), then Part I (02), then the
  summary (03). The judgement comes before the retelling; a script report keeps the
  older order, where the synopsis establishes what was read before it is judged. The
  workspace reorders its cards to match, so a reader writes in the order that prints.
- **Part I is treatment-only**: `readerLogline` + `assessment` on the coverage, gated
  by `overview: true`, shown by `applySchemaShape()` in `js/coverage.js`.
- **The verdicts were reworded again, for BOTH products** (the 2026-10-25 wording is
  gone): Recommend → "Strong Enough for Industry Consideration" / «قويّ بما يكفي
  لعرضه على جهات الصناعة», Pass → "Further Development Required" / «يحتاج إلى تطوير
  إضافي». **Stored keys are still Recommend / Consider / Pass.** Changed in
  `report-render.js`, `js/i18n.js`, `about-coverage.html`, `terms.html`,
  `checkout.html`.
- **`recLabel()` follows the workspace language now** — it used to force English, so an
  Arabic workspace showed English verdict chips.
- **`sample-treatment-report.html` is no longer self-rendering.** It was the one report
  view with its own miniature renderer; it now calls `SOReport.render()` with
  `TREATMENT_SCHEMA`, so the sample cannot drift from a real report. It keeps its own
  chrome and its own `sceneone-treatment-lang` key.
- **Legacy rows**: `TREATMENT_SCHEMA.legacy` / `.legacyMarket` carry a pre-restructure
  coverage onto the new keys (Hook→Hook & Originality, Character Basics+Emotional
  Journey→Characters & Arcs, Screenplay Potential→development priorities, …). It only
  ever fills a blank — anything written under a current key wins.

**Recently shipped (2026-10-25):**
- **The three verdicts were reworded**, to a constructive framing that no longer
  tells a writer their script is "not recommended":

  | stored key | English | Arabic |
  |---|---|---|
  | `Recommend` | Recommend | «موصى به» |
  | `Consider` | Consider with Development | «يستحق النظر مع التطوير» |
  | `Pass` | Development Recommended | «يُوصى بتطويره» |

  - **The stored keys are UNCHANGED** — still `Recommend` / `Consider` / `Pass`.
    No migration, and `recClass()` and `REC_OPTS` still key on them. Only the
    display wording moved, exactly as in the 2026-08-31 change below.
  - **This rewrites already-delivered reports.** They render live from stored
    coverage data, not from a snapshot taken at delivery, so every report ever
    sent now reads the new wording. That was the point, but it is worth knowing.
  - **`recLabel()` in `js/coverage.js` no longer returns the raw key.** The note
    below says not to "fix" the picker, and that still holds for the *stored*
    value — but the picker's *label* had been the raw key only because the key
    and the English label were the same string. They are not any more, so a
    reader clicking "Pass" would have sent a report headed "Development
    Recommended". It now reads `T.en.decision`, and still writes `o`.
  - **`checkout.html` carried a FOURTH wording** that escaped the unification
    below — «بحاجة إلى تطوير / جدير بالنظر / موصى به». Now aligned.
  - Each verdict also gained a one-line description, carried by the existing
    `covGrade*` keys on `about-coverage`.

**Recently shipped (2026-08-31):**
- **The three verdicts now read in Arabic, everywhere, and from ONE wording:**
  `Recommend` → «موصى به», `Consider` → «يستحق النظر», `Pass` → «لا يُوصى به
  حاليًا». Before this a writer met three different names for the same verdict —
  «يستحق النظر» in the guide, «يستحق الدراسة» on their own report, «معتبر» in the
  terms.
  - **`t.decision` in `js/report-render.js` had been dead since the renderer was
    written.** Both dictionaries carried the map; the verdict line took the raw
    stored value with a comment saying it stays English. So EVERY Arabic report
    printed "Recommend" — the writer's hosted report, the PDF, and the script
    sample. Line ~317 now consults the map, with a fallback to the raw value.
    **This changes already-delivered reports**: they render live from stored
    coverage data, not from a snapshot taken at delivery. Verified on the live
    report for «ليس حرج».
  - **The stored value is still the English key.** `verdict.decision` holds
    `"Recommend"`, only the display translates — so the workspace picker
    (`recLabel` returns the raw option, deliberately), the admin table and
    anything keyed on that string are unaffected. Don't "fix" the picker.
  - **`sample-treatment-report.html` needs its own copy of the map**, and now has
    one. It is the single report view that is NOT renderer-driven — a treatment's
    structure is not the script schema — so the map is duplicated on purpose.
    Change one, change the other.
  - `terms.html` and its dictionary copy were realigned in BOTH languages; the
    English list had said "Recommended / Consider / Needs Development", matching
    neither the guide nor the report.
- **`about-coverage` shows the verdicts in the reader's own language.** The
  Arabic page carries «لا يُوصى به حاليًا» / «يستحق النظر» / «موصى به» alone — no
  Latin term, no parenthetical gloss — and the English page keeps PASS / CONSIDER
  / RECOMMEND. Same slate/gold/green either way — slate `#8aa0b4` for the third
  since the 2026-10-25 rewording, as the brand red read as a rejection under
  wording that is no longer one, and managed only 3.88:1 there. The colour is
  an inline style on the element, not part of the string. `.grade__label`'s `.18em` tracking moved
  to `html[dir="ltr"]`; it exists for the Latin term and pulls Arabic letterforms
  apart.

**Recently shipped (2026-08-30):**
- **QA REVIEW NOTES: one per section, and that is the intended shape.** A reader
  whose coverage comes back must see each note under the section it is about, in
  its own read-only box, with a SHORT summary in the banner. Confirmed as the
  standard 2026-08-30 against «العهد القديم». Four separate things make that
  work, and removing any one of them regresses it:
  - **Notes autosave as they are typed** (`set_comments` in
    `api/review-coverage.js`, debounced 500ms in `js/coverage.js`). Before this
    they lived only in the reviewer's browser until Request Revision, so a
    reviewer who then approved — or closed the tab — lost the lot. It goes
    through the API on the service role because RLS forbids anyone but the
    assignee from writing the coverage row; a note ABOUT the work is not the
    work. The PATCH is filtered `status=eq.submitted`.
  - **EVERY authored section has a box**, not just the 8 evaluation points: the
    6 market subsections, the synopsis, strengths, to-develop and the verdict
    summary — 18 in total. They were evaluation-only, which is exactly why
    reviewers wrote everything into the single note instead: a third of their
    feedback had nowhere to go.
  - **Keys are namespaced** — `market:budgetCeiling`, `section:synopsis` — in one
    flat map. Two sections genuinely share the label «الخلاصة» (market's `net`
    and the verdict summary), so the key can never be the label.
  - **The reader sees notes only at `revision_requested`.** They can open their
    own coverage while it is `submitted`, and notes now exist from the first
    keystroke — without the status test they would watch a half-written verdict
    appear.
  - `.cov-banner` carries `white-space:pre-wrap` (a note is someone's typing;
    without it a bulleted note collapses into one wall of text) and
    `max-height:40vh` with a scroll (`review_note` is uncapped server-side).
  - **«العهد القديم» was migrated by hand** (SQL, 2026-08-30): its 14-bullet note
    was split into `review_comments` and the banner reduced to one line. Any
    other coverage written before this still has its notes in the banner.
- **The pre-launch "سجل اهتمامك" interest form no longer accepts anything.** The
  CTA button, the register modal, its validation and submit in `js/main.js`, the
  `?register` deep link, the toast helper that only it used, its `regTitle`/`f*`
  keys in both dictionaries, and its CSS (`.modal*`, `.field*`) — plus
  **`/api/registrations`, deleted**, which is why the function count is now 11
  rather than 12.
  - **The RED BANNER is HIDDEN (2026-09-07), not deleted.** History matters
    here: it was removed once by mistake and restored on request, so it must
    never be deleted on the reasoning that its CTA is gone — it reads as a
    statement, not a call to action. It is now commented out in `index.html` at
    the owner's request, "for now". The markup, `bannerHtml` and every `.banner*`
    rule are untouched; uncommenting that one block is the whole restore. Nothing
    links to `#register`, so the missing anchor breaks no navigation.
  - `bannerP` («سجّل اهتمامك اليوم… عند إطلاقها») went with the button: it
    invited an action the page can no longer perform, on a platform that has
    already launched. `.banner__p` is gone too, and `.banner__h` lost its bottom
    margin now that it is the last thing in the block.
  - **Nothing was lost.** That endpoint never wrote to the database — no table,
    no rows. It only emailed `sceneone.info@gmail.com`, and from
    `onboarding@resend.dev`, a leftover test sender that was never the verified
    domain.
  - **`.toast` CSS stays** — `submit.html` and `treatment-submit.html` have their
    own `toast-wrap` and their own `toast()` in `js/submit.js`. Only the landing
    page's copy of the helper and its container were removed.

**Recently shipped (2026-08-29):**
- **Cinema Association partner discount — 15% off, applied automatically on
  upload.** The script form carries an optional block above «إرسال النص والدفع»: a
  checkbox, a **membership number** (`CA-50`) and an **upload of the card**. A
  complete claim takes **15% off the invoice in the same request**, before any
  human has seen the card. **Read all of this before changing it:**
  - **Nothing is verified, and nothing can be.** The association was asked twice
    and has **no membership roster it can give us**, so there is nothing to check a
    number against. The `CA-\d{1,6}` check is a typo catcher. The discount rides on
    an uploaded image alone — a deliberate call (the alternative was making every
    member wait for a human before they could pay). Exposure is 15% of one
    coverage: **15–180 SAR**.
  - **It cannot be undone.** The writer has usually paid by the time a claim is
    looked at, and nothing in the app can re-charge. A bad card is a conversation.
  - **`priceFor()` is still the single pricing authority** and was NOT touched. The
    discount is a separate step on top of the list price —
    `memberDiscounted()` in `lib/moyasar.js`, applied inside `createPayment()`.
    `MEMBER_DISCOUNT_PCT` is mirrored in `js/submit.js` for the quote only.
  - **Three numbers must agree** and all three now do: the form's live quote
    («… = 250 ريال — بعد خصم العضوية 15%: 212.50 ريال»), the invoice, and
    `payment_amount`. The last one matters most — the webhook compares the paid
    amount against it, so a discounted invoice reconciling against a list-price row
    would have been an `amount_mismatch` on every member payment.
  - **The invoice description carries the discount**, same reasoning as the
    per-page arithmetic: «تغطية فيلم قصير — 25 صفحة × 10 ريال — خصم عضوية جمعية
    السينما 15% — <العنوان>».
  - **SCRIPT PRODUCTS ONLY**, and only because the block exists on `submit.html`
    alone — `treatment-submit.html` has none, so a treatment can't claim. If the
    discount should cover treatments, adding the block there is all it takes; the
    server is product-agnostic.
  - **Staff see every claim** in a **العضوية** column in *All submissions* (staff
    only): number, «عرض البطاقة», and a «خصم 15% مُطبَّق — غير مُتحقَّق» label whose
    tooltip says the money already moved. A number appearing on **more than one
    submission** flags amber — the only fraud signal available without a roster,
    and legitimate on its own.
  - **`member-cards` is its own private bucket, STAFF-ONLY on read** (`is_staff`,
    NOT `is_admin` — a reader is an admin by that function and must never see a
    writer's ID photo). Anon insert-only, 5 MiB, image/PDF mimes. `member_number`
    and `member_card_path` on `submissions` are readable by readers via
    `select("*")`; the path is useless without bucket access and the column isn't
    rendered for them.
  - **No new serverless function** — the claim rides `/api/submissions`. Still 12/12.
  - `privacy.html` gained a «بطاقة العضوية» paragraph (both dicts). **SQL applied
    2026-08-29** (two columns, the bucket, two policies).
  - **Don't add a vision/OCR scan of the card.** At ~20 submissions a month it costs
    more to build and maintain than the discount it could protect, and tuned on the
    single example card we have it would mostly reject REAL members.

**Recently shipped (2026-08-25 → 08-27):**
- **Assignment notice window cut to ONE HOUR**, and the sweep now runs on **every
  dashboard load** (folded into `/api/log-access`). Two scripts had sat 12 hours
  unnotified with no deadline showing, because the only triggers were a claim and a
  daily cron. The old 2h-told/3h-real buffer is gone — copy and enforcement now say
  the same number, in four places that must agree. **DB trigger changed too**
  (`interval '1 hour'`), applied.
- **⚠️ Vercel Hobby caps the project at 12 serverless functions**, and we hit it.
  **(Superseded 2026-10-20 — the team now shows Pro; see the cap note under
  Deployment & Environment before treating 12 as a live constraint.)**
  `/api/sweep-notices` lived for a day before being folded into `log-access`.
  **Now at 11**: `/api/registrations` was retired with the pre-launch interest form
  on 2026-08-30. Anything new under `/api` must still be counted before it is
  added; the slot is one deploy away from being spent again.
- **Both script coverages are priced PER PAGE** (10 SAR; short 10–40 → 100–400,
  feature 80–120 → 800–1200), replacing all three fixed script tiers. The count is
  taken from the FILE on the server (`lib/pdf-pages.js`, pdf-lib — the first
  non-Chromium dependency), because the amount is now the count and a browser-supplied
  number would set the invoice. The form quotes the price as soon as the file lands,
  and the **invoice description carries the arithmetic**. Full detail in the block
  below.
- **Staff can correct a wrong film type** (`/api/change-film-type`) — a picker in All
  submissions, same-family only, `payment_amount` never touched.
- **Readers AND reviewers can attach one resource for the writer** (a screenwriting
  guide, a reference), from section 04 of the workspace. Named in the approval email,
  downloadable from the writer's report page via a 600s signed URL. New private
  `attachments` bucket; SQL applied.
- **Junior readers may claim any TREATMENT**, regardless of writer level — a treatment
  coverage always passes through QA review, so that review is the safety net instead
  of the level gate. Unchanged for script coverage.
- **More required fields, and both enforced server-side:** الثيم (both forms), المدة
  and الفكرة المختصرة (script form; the treatment form already required its logline),
  and the **English title must now be in English** — the mirror of the existing Arabic
  rule, which turned out to be **browser-only** and is now checked on the server too.
- Card order is script coverage first, then treatments; the price range reads from the
  low figure in Arabic; the form's price quote is heading-sized and black.

**Recently shipped (2026-08-19 → 08-25) — copy pass, the treatment product, per-page pricing:**
- **Refund policy rewritten** in `terms.html` — full refund before assignment, none
  after work begins, full within 14 business days on platform failure. See the
  Business Rules bullet for what it replaced and why the 50% variant was dropped.
- **Cookies section removed from `privacy.html`** — the site doesn't use cookies for
  anything the section described. Keys deleted from **both** dicts, not just the page.
  Note it still stores `sceneone-lang` and the theme pref in `localStorage`; the
  policy is now silent on that, which was accepted rather than missed.
- **Landing hero subheading extended** with «لاكتشاف كتّاب السيناريو الواعدين وإطلاق
  مسيرتهم في صناعة السينما» (EN: "…help them break into the film industry"). A second
  hero line about scripts reaching producers was added and **removed the same day** —
  along with its dict keys and the `.hero__nda + .hero__nda` spacing rule. Don't
  re-add it from an old diff.
- **Free Draft 2 resubmission note above the pricing cards** — new `.ctypes__note`
  (13px, `rgba(255,255,255,.55)`, centred over `.ctypes__grid`), keyed `ctypesNote`.
- **«التقدير التقريبي للميزانية» added to all three coverage card descriptions.** The
  tiers carry the *same* list on purpose — change one, change the others.
- **`sample-treatment-report.html` — the treatment sample, and the ONE page that is
  not renderer-driven.** `sample-report.html` calls `SOReport.render()`; this one is
  **static markup** reusing the same copied CSS, because a treatment's structure is
  not the script schema: **9 evaluation points** (الفكرة والموضوع · عنصر الجذب ·
  وضوح الرؤية السردية · الشخصيات الأساسيات · الرحلة العاطفية · البناء العام للقصة ·
  قابلية التطوير لسيناريو · الجدوى السوقية · العرض العام), **5** market notes instead
  of 6, and strengths / to-develop as **bullet lists** rather than paragraphs (hence
  its one extra rule, `.rep-list`). Generalising `report-render.js` to take a schema
  was deliberately deferred until treatment coverage actually exists in the workspace
  — until then there is no data model to share, and the live renderer serves real
  writer reports. It carries its own miniature renderer plus full AR and EN content,
  on its **own** language key **`sceneone-treatment-lang`** — so a visitor reading
  this sample never flips the script sample, or a writer's real report, into the other
  language. Linked from both treatment cards' «إطلع على نموذج التقرير».
- **Both SCRIPT coverages are priced PER PAGE (2026-08-25): 10 SAR a page.**
  Short 10–40 pages (100–400 SAR), feature 80–120 pages (800–1200 SAR) — one card
  each, price shown as a range. This replaced every fixed script price: `short` at
  750 (30–50pp), `short_under_30` at 350, and `feature` at a flat 1200.
  `short_under_30` is **retired** from `FILM_TYPES` (its entry stays in `PRICES`
  and the label maps only so old rows still render). The two treatments remain
  fixed-price. A consequence worth knowing: **every product is now PDF-only**,
  because no price can be computed without a count — FDX and Fountain are no
  longer accepted anywhere, including the feature tier that used to take them.
  - **The count comes from the FILE, on the server** (`lib/pdf-pages.js`, pdf-lib —
    the first non-Chromium serverless dependency). The browser still counts with
    pdf.js to quote a price while the writer fills the form, but that number is a
    display value: when the count IS the invoice, a request body anyone can edit
    cannot be the source. Verified — posting `pages: 11` with a 41-page PDF still
    invoices 400.
  - **`priceFor(filmType, pages)` in `lib/moyasar.js` is the single pricing
    authority**, and its bounds ARE the length limits: a per-page product has no
    entry in `PAGE_CAPS`, so the price and the limit cannot drift apart. Outside
    its range it throws rather than clamping, and the API refuses the submission
    before any row or invoice exists — a 121-page feature and a 41-page short are
    both turned away with the other tier suggested.
  - **The invoice carries the arithmetic**, not just a total:
    `invoiceDescription()` builds «تغطية فيلم قصير — 29 صفحة × 10 ريال — <العنوان>»,
    so a writer looking at the charge weeks later can reconstruct it. Fixed-price
    products (the treatments) just name themselves. `payment_amount` on the row is
    the same figure the invoice carries, and the webhook compares the paid amount
    against it — an `amount_mismatch` alert is what a disagreement produces.
  - **Billable pages = raw − 1** (`billablePages()`), the title-page convention the
    whole app already displays. A 41-page PDF is a 40-page script at 400 SAR.
  - The form shows the quote the moment the file lands — «نصك 25 صفحة × 10 ريال =
    250 ريال» — from the same arithmetic, so the writer sees the amount before
    committing. Rate and bounds live on the `<option>` (`data-rate`/`min`/`max`)
    and must match `PER_PAGE`.
- **Every product is PDF-only, and length is checked before anything is created**
  (2026-08-19, revised 2026-08-25 when both script tiers went per-page).
  - **`PDF_ONLY_TYPES` is now every `film_type` we sell.** No count, no price and no
    length check — so FDX, Fountain, DOCX and TXT are refused everywhere, including
    the feature tier that used to take them. Kept as a list rather than "always
    PDF" so a future fixed-price product could accept them again. **This is
    deliberate:** pagination is not stored in FDX or Fountain at all, and DOCX only
    caches a stale `docProps/app.xml` count — any number derived from them would be
    an estimate, which is no basis for a payment decision.
  - **`PAGE_CAPS` now holds the TREATMENTS only** (`treatment_short` 5,
    `treatment_feature` 15), each with **one page of slack** because the count
    includes a title page. The two script tiers are absent on purpose: their bounds
    live inside `priceFor()` (10–40 and 80–120), so a limit and an amount can never
    drift apart.
  - **A PDF whose count never arrived is refused**, not trusted.
  - All the checks run **before the insert and before the Moyasar invoice**, so an
    over-length submission never becomes a row, never gets an invoice, and never
    reaches a dashboard.
  - **The writer is told on drop, not on submit** (`checkFileNow` in
    `js/submit.js`): extension and page count are checked the moment the file
    lands and again when the tier changes, naming the actual count and the cap.
    The verdict is **ticketed** — a slow count for a file the writer already
    replaced must not land on the new one.
  - Per-tier rules live on the `<option>`s (`data-cap`, `data-accept`), so the
    picker and its caption follow the selected tier and the JS stays generic.
- **Two submission forms, one script (`js/submit.js`).** `submit.html` (script) and
  `treatment-submit.html` (treatment) share every behaviour — dropzone, toasts, IP
  toggle, upload, POST — because the script reads what differs **off the markup**:
  required fields are `.sub-field[data-field]` carrying a `.req` star, and accepted
  extensions come from the form's `data-accept` (script: pdf/fdx/fountain/docx/txt;
  treatment: pdf/docx/txt). Add or drop a field on either form without touching JS.
  - **The treatment form's own fields:** `treatmentText` (the narrative summary,
    pasted), `characters` (main characters + motivation) and the optional `toneRef`
    (reference films / mood). Three nullable columns — `treatment_text`,
    `characters`, `tone_ref` — script rows never set them. **SQL applied 2026-08-19**;
    the statements live in `supabase/schema.sql` as always.
  - **It has no `draft`** — a treatment has no draft stage. `api/submissions.js`
    requires `draft` for script types and requires it to be **absent** for treatment
    types, rather than storing a bogus value.
  - **It has no IP-registration question either** (removed 2026-08-19 on request).
    The form simply posts no `ip`, and `ip_registered` lands `false` — the column's
    default — so nothing downstream changes. Note this drops the SAIP prompt for
    treatment writers; the NDA line under the form still covers confidentiality.
  - **Its Project Type dropdown offers only the two treatment tiers**, and the
    script form no longer offers them at all — each product now has one intake, and
    the landing cards link accordingly (`/treatment-submit` vs `/submit`).
  - **The upload is required; the pasted `treatmentText` is optional** (changed
    2026-08-19). Requiring both meant a writer with a PDF had to paste the same
    content again — friction on the last screen before payment. The upload is the
    deliverable; the box is there for anyone who prefers to paste.
  - **The pricing cards carry the tier in the link** (`?type=treatment_short` /
    `?type=treatment_feature`) and the form pre-selects it. A default, not a lock —
    the writer can still change it, and an unknown or missing value selects nothing.
    (Written when the two tiers were thought to carry different prices. They
    do not — both are 150 — so the preselect now only saves the writer from
    picking the wrong page cap and turnaround, which it is still worth doing.)
- **Treatment coverage is priced and purchasable, wired end to end**
  (2026-08-19): `treatment_short` and `treatment_feature`, **150 SAR each** —
  they differ by page cap (5 / 15) and turnaround (7 / 10 days), not by price. A
  story-stage read, NOT the eight-point script coverage: its own eight-item card
  list, its own sample (`sample-treatment-report.html`), page caps of 5 / 15, and
  turnaround of **7 / 10 days** — quicker than every script tier, which is why
  `deadlineDays()` in `js/admin.js` now reads a `TURNAROUND` map instead of a
  feature/else ternary. Card order: script coverage first (short 100–400, feature 800–1200), treatments after (150 each).
  The reader workspace and the writer's report both follow the schema (below), so a
  treatment reader is asked the treatment's own questions.
- **Third price tier shipped end to end: `short_under_30`, 350 SAR** (card first in
  the grid, then 1200, then 750). Landing copy landed first and the payment plumbing
  followed the same day — see the Business Rules bullet for the six places a tier
  touches and why price is keyed on `film_type` rather than the page count. The 750
  card's range was tightened from «حتى 50 صفحة» to «من 30 إلى 50 صفحة» so the two
  short tiers stop overlapping, and each card's page range is now bold.
- **`sample-report.html`'s Arabic polished** — logline, synopsis, and the Premise &
  Theme note. Arabic only; the `_EN` sample objects were deliberately left alone.
- **Dialogue («الحوار») added as an 8th evaluation point** — reader workspace, the
  writer's report, the PDF and the public sample, from the one shared `EVAL`/`GLANCE`
  list. Already-delivered reports are unaffected: a point with no score and no text
  is dropped at render. See the Business Rules bullet before adding a ninth.

**Recently shipped (2026-08-11 → 08-12):**
- **Public-site English support** — `index.html`, `readers.html`, and
  `about-coverage.html` are now fully bilingual (`js/i18n.js`), plus
  `sample-report.html`'s report content (previously Arabic-only regardless
  of its own toggle). `privacy` and `terms` followed on 2026-08-12; only
  `submit` is still Arabic-only. Full
  detail in the "Public-site i18n" section below — read it before touching
  translated copy or the `[dir="ltr"]` CSS mirror.
- **One font per language, site-wide:** Arabic is always Tajawal, English is
  always IBM Plex Sans. `IBM Plex Sans Arabic` is fully removed from the
  codebase after two passes the same day (first unified everything to
  Tajawal, then split it back out once English-reading visitors found
  Tajawal's Latin rendering harder to read). See "Important Design
  Decisions" for the mechanics — it's not just a Google Fonts swap, the six
  self-contained pages and `payment-status.html`'s simultaneous-bilingual
  layout each needed their own fix.
- **Nav bar mirrors fully with the language, logo included** — it used to
  stay LTR always (logo pinned left even in Arabic); now the whole bar
  flips, and the six nav links were reordered (دليل المنصة moved up before
  من يقرأ نصك؟). See "Site Chrome" below.
- A long tail of copy/layout fixes from direct user feedback: em dashes
  removed from several English strings (the site's copy style avoids them),
  the landing hero's partner-association logo now centers over its caption,
  the readers-page hero headline was removed outright, "About SCENE ONE"
  stacks onto two lines and matches "Readers Profile"'s heading size/weight.

**Recently shipped (2026-08-04 → 08-07):**
- **Payment gate LIVE on Moyasar.** A real card payment and a real full refund have
  both run end to end in production. See "the payment gate is fully proven" below and
  the Business Rules for the state machine.
- **Writer level** — required select on the submission form (`writer_level`), shown as
  a **المستوى / Level** column in the readers' table, All submissions and Deliveries,
  and in the coverage workspace's pulled panel.
- **Self-service password reset** for readers/staff on `/admin`, plus the two Supabase
  settings that had made *every* auth email undeliverable (Site URL, custom SMTP).
- **Assignment notice rewritten as a sweep**, fixing a bug where releasing a script
  could still tell the writer work had begun.
- **Site chrome** — inline nav on every page, readers hero rebuilt with a new photo and
  an overlaid wordmark, landing CTAs opened up, VAT line removed from pricing.

**Recently shipped (2026-07):**
- **Quality-control coverage flow** — reader **Submits for approval** → staff
  **Approve & Send** (emails the writer) or **Request Revision** (required note). The
  writer sees the report only once **approved**. See the Business Rules for the full
  state machine, `/api/review-coverage`, and the DB triggers.
- **Assignment notice window** — claiming a script shows a confirm ("writer notified
  after 2h") and starts a release window. The writer's "work started" email is sent by
  a **sweep over scripts still assigned past the window** (`lib/assignment-notices.js`),
  never scheduled ahead — so releasing simply stops it qualifying. Readers are told
  **2h** but the real window is **3h** (intentional buffer). All
  claims/releases/reassigns go through `/api/claim-script`, which also runs the sweep.
- **Claim eligibility (readers only; staff are exempt)** — two rules, both enforced in
  `/api/claim-script` and mirrored in the dashboard so the "+" is disabled with a
  reason rather than failing on click: (1) **junior readers cannot claim
  `professional` / `veteran` writers**; (2) **one active assignment per reader** —
  blocked while they hold any submission (primary *or* co-reader) whose coverage
  isn't `delivered_at`. Submitting for approval does **not** free them; staff approval
  does.
- **Staff dashboard = kanban** (In review / Awaiting approval) with a **reassign**
  picker; readers keep the detailed table (with a "what I'm working on" filter). Staff
  also get **All submissions** + **Deliveries** full-detail tabs (grouped by month,
  with a month filter), and share the **Quality review** tab with lead readers — that
  one is gated on `isReviewer`, not `isStaff`. Report delivery is a hosted tokenized
  link + **server-generated PDF** (`/api/report-pdf`, headless Chrome).
- **Per-assignment script access** — a reader may download a script only if it's
  unassigned or theirs (Storage RLS + `can_read_script`); staff download any; a
  **lead reader** additionally reads a script while quality-reviewing its coverage,
  and only while that coverage is `submitted` (`can_qa_review`).
- **Lead Reader role + Quality review tab** (2026-08-13) — a reader who also does QA
  for other readers' coverages, with per-point review notes on the evaluation. See
  Business Rules for the full boundary; it is **not** part of `is_staff()`.
- **Branded emails** (submission confirmation, team notification, report, notice all
  share one shell), **Vercel Web Analytics** on the public pages, turnaround updated
  (feature ≤4 weeks = 28d / short 10–15 = 15d), commercial registration in the footer.

**Built but NOT deployed (as of 2026-07-28)** — 12 commits on local `main`,
`origin/main` untouched, so production still runs the old, unpaid flow:
- **Payment gate** — a submission starts `pending_payment` and is invisible to readers
  until a Moyasar invoice is paid; `/api/payment-webhook` is the only path that may
  mark it paid.
- **Refund handling** — `payment_refunded` pulls an *unclaimed* script to the terminal
  `refunded` status; a refund on a script a reader already holds leaves the assignment
  alone and only flags it, because yanking it mid-draft would destroy their work.
- **Payment state in the dashboard** — Payment column on All submissions (paid /
  awaiting / abandoned after 48h / refunded) and a red "needs a decision" flag on
  refunded-but-still-assigned kanban cards.

**Status (updated 2026-08-13): all of the above is live.** The payment gate shipped,
its SQL was applied 2026-07-28, and the whole flow was re-validated end to end on
2026-08-11 with production taking real money. Everything through the Lead Reader role
and per-point review notes is pushed to `origin/main` and its SQL applied
(2026-08-13). Auth/serverless/email flows remain verifiable **only on the deploy** —
the local preview runs neither — so any new work touching them still lands with SQL
first, then the push, in the same window.

---

## Tech Stack

- **Frontend:** vanilla HTML + CSS + JavaScript. **No framework, no build step,
  no bundler.** Libraries loaded via CDN `<script>` tags (supabase-js UMD, pdf.js).
- **Backend:** Vercel serverless functions (plain `module.exports` handlers in
  `/api`, native `fetch`). A **root `package.json` exists only for the two Chromium
  deps** used by `report-pdf.js` (`@sparticuz/chromium`, `puppeteer-core`) — there is
  **no build script**; the frontend is still served static and never bundled.
- **Database/Auth/Storage:** Supabase (Postgres + RLS, Supabase Auth, Storage).
- **Email:** Resend (verified sender domain `sceneone.info`).
- **Hosting:** Vercel (static + serverless). Repo: `ShahadAloufi/sceneone-site`.
- **Analytics:** Vercel Web Analytics via `<script defer src="/_vercel/insights/script.js">`
  (Vercel's edge serves that path — no npm package, no build). Added to the **public
  pages only** (`index`, `submit`, `about-coverage`, `privacy`, `terms`). Deliberately
  **not** on `report.html` (writer's private tokenized link), `admin.html` or
  `coverage.html` (internal staff tools) — don't add it there.

Do NOT introduce Next.js/React/a compiler/npm build. Keep it buildless.

---

## Project Architecture

- **Pages (root `.html`):** `index` (landing), `submit` (script submission),
  `admin` (login + dashboard), `coverage` (reader workspace + report),
  `report` (public, read-only report the writer opens via a tokenized link),
  `about-coverage`, `readers` (public "تعرّف على قصتنا" / about-us + reader
  team page, see below), `privacy`, `terms`.
- **Styles:** single shared `css/styles.css`. Prefix conventions: `adm-` (admin),
  `sub-`/`so-` (submission), `cov-` (about-coverage), `au-` (readers/about-us),
  `.nav` (shared header), `.so-loader` (shared Scene One loader).
  - **Exception:** `coverage.html` and `report.html` are self-contained — each has
    its **own inline `<style>` block and no-flash theme/lang script**, and does NOT
    link `css/styles.css`. Shared pieces are duplicated there.
- **Client JS (`/js`):** `config.js` (client-safe Supabase url/anonKey/bucket),
  `theme.js`, `i18n.js` (public-site AR/EN — `index`, `readers`, `about-coverage`;
  `privacy`, `terms`; `submit` still Arabic-only; see "Public-site i18n" below),
  `main.js` (landing), `submit.js` (submission form + PDF page count),
  `admin.js` (login/dashboard/realtime), `coverage.js` (workspace/report),
  `report.js` (public report page), `report-render.js` (**shared** bilingual report
  renderer used by BOTH `coverage.js` and `report.js` — single source of truth for
  the report markup, so the workspace preview and the writer's page never drift).
- **API (`/api`):** `submissions.js`, `registrations.js`, `admin/admins.js`,
  `log-access.js` (IP logging), `claim-script.js` (claim / release / reassign + the
  scheduled writer notice), `review-coverage.js` (staff approve / request-revision +
  writer email), `report.js` (public report data, token-gated), `report-pdf.js`
  (server PDF via headless Chrome), `payment-webhook.js` (Moyasar → `paid` / `refunded`).
- **Server modules (`/lib`):** shared server-side code, deliberately **outside
  `/api`** because Vercel turns every file under `/api` into a public route.
  `moyasar.js` (invoice creation + payment lookup), `submission-emails.js` (the
  writer confirmation + team alert + **reader "new assignment available" broadcast**
  + refund alert + unreconciled-payment alert, all sent from the payment webhook;
  the payment prompt from `/api/submissions`). The reader broadcast
  (`sendReaderNotice`) BCCs every `senior_reader`/`junior_reader` once the script
  reaches the pool, and deliberately names neither the script nor the writer —
  eligibility is decided in the dashboard, not the inbox.
- **`READER_NOTICE_TEST_TO` — sandbox-only override.** When set, the reader
  broadcast goes to that single address with **no bcc** (the real list is dropped,
  not hidden) and a `[TEST]` subject prefix. The reader lookup still runs and logs
  its count, so a sandbox payment still proves the query finds the right people
  without emailing them. **Preview scope ONLY — never set it on Production:** with
  it set, real readers silently stop being told about new scripts, and the only
  trace is a `console.warn` in the function logs.
  **Proven in the 2026-08-11 sandbox run:** a full test payment produced
  `[TEST] تكليف جديد متاح` at the single override address, with the real readers
  suppressed — the first time the broadcast had ever run against real data. Remove the
  variable when the run finishes.
- **Schema:** `supabase/schema.sql` is the source of record; **schema changes are
  run manually in the Supabase SQL Editor** (the file is not auto-applied).

Business logic, validation, and privileged operations live server-side in `/api`.
Client JS is UI only; client validation is UX-only and always re-validated server-side.

---

## Public Page: `readers.html` (About Us / Reader Team)

Added 2026-07-26/27. Dark-themed public page ("تعرّف على قصتنا") linked from the
nav overlay on every page as **"من يقرأ نصك؟"**, and from the landing page's
"من يقرأ نصك؟" section link. All styling is in the `.au-*`-prefixed block at the
bottom of `css/styles.css`; markup is `readers.html`.

- **Sections:** full-bleed hero (photo + right-aligned title + quote + thin
  divider) → "عن SCENE ONE" story (3 paragraphs) → "فريق القرّاء" reader cards.
  **Three cards, in this order: ود القبلان (Lead Reader) → هيفاء السيد → فجر
  الفرحان** (Wid added 2026-08-13). An earlier fourth card, دانيا جابر, was
  removed long before that — don't re-add it without being asked.
  The grid is **3 columns**, stepping to 2 below 1200px and 1 below 900px.
  Wid's photo (`assets/reader-3.png`) is a **transparent-background PNG** so it
  blends into the dark page; the other two are opaque crops.
- **Hero structure is easy to get wrong — read this before touching it:**
  - `.au-hero` has `overflow: hidden`. Anything meant to sit *below* the hero
    (the divider `.au-hero__rule`, the quote `.au-hero__quote`) **must live
    outside `<header class="au-hero">` in the DOM**, as siblings after
    `</header>`. Putting them inside and pushing them past the box's bottom
    edge (negative `bottom`, large `margin-top`) just clips them invisible —
    this bit us twice in-session.
  - Desktop hero background is `.au-hero__bg` (`position:absolute`,
    `background-size:cover`), height is a plain `vh` value (currently `80vh`
    — this number has been tuned back and forth several times per feedback,
    don't assume it's final). `background-position` is `center <N>%`;
    increasing `N` crops further into the top of the photo (ceiling truss)
    while keeping the wordmark roughly centered — that's how "zoom"/"crop
    from top" requests were implemented, not by changing hero height.
  - **Mobile (`≤640px`) does not reuse `.au-hero__bg`.** It's a totally
    separate flow: `.au-hero` becomes a flex column, `.au-hero__inner`
    dissolves via `display:contents` (so title/quote inside it can be
    reordered independently), and a dedicated `.au-hero__photo` block (own
    `aspect-ratio`, hidden on desktop) renders the image at full size, no
    crop. Order on mobile: photo → title (overlaid on the photo's dark top
    band) → quote → rule.
  - Hero shade (`.au-hero__shade`) gradient intentionally mirrors the landing
    page's hero gradient (`rgba(0,0,0,.3) → transparent → rgba(14,2,2,.88)`)
    for visual consistency between the two heroes — the bottom stop is a
    *partial-opacity* version of `--bg`, not the bare variable, so the photo
    still shows through slightly; don't make it fully opaque again.
  - The landing page once carried its own "من يقرأ نصك؟" section with a matching
    gradient over `.readers__bg`. **That section was removed 2026-08-11** —
    markup, `.readers*` CSS and `assets/readers-printer.jpg` all went with it.
    The nav's «من يقرأ نصك؟» has always pointed at `/readers`, so the page is
    still reachable; nothing on the landing page links to it now.
- **Assets:** `assets/aboutus-hero.jpg` (cinema/wordmark photo), `assets/reader-1.png`
  (فجر), `assets/reader-2.png` (هيفاء) — both grayscale via CSS filter, sized
  with `object-fit: contain` (not `cover` — an earlier `cover` crop zoomed too
  tightly into هيفاء's photo).
- **"اطلب التغطية" buttons are deliberately disabled** (`.btn--disabled`:
  faded, `pointer-events:none`, `aria-disabled`) on both pricing cards in
  `index.html` — not a bug, a temporary product decision. Markup/href kept
  intact so re-enabling is a one-line class removal.
- **Nav on this page must stay `position:fixed` with a `.au .nav.scrolled`
  rule** (mirrors the landing page's scroll-to-solid nav) — it was briefly
  `position:absolute` with no `.scrolled` style, which made it scroll away
  and never turn solid; don't reintroduce that.

### The hero (rebuilt 2026-08-06)

- **Photo: `assets/aboutus-hero-v2.jpg`** — 1672×941 (16:9). It replaced a
  2200×1916 near-square image. **The shape is the whole story:** in a
  full-width band, `cover` decides how much survives by height alone, so the
  old photo showed only ~39% at 55vh with the lighting truss clipped and the
  audience gone. Fourteen commits on 2026-07-27 tried to fix that by moving
  `background-position` — they were redistributing the same 39%. The 16:9
  photo at **80vh** loses only ~11%. Showing the old one whole would have
  needed ~139vh.
- **`.au-hero__mark` is the SCENE ONE wordmark as an overlay**, not baked into
  the photo (the previous hero had it burned in, which is why cropping hurt).
  It stays crisp at any size and the crop can never cut it.
  - **Placement is derived from the image, not eyeballed.** `cover` centres
    the photo, so the image's centre always lands on the hero's centre; the
    screen's centre sits at 45.5%/54.7% of the image. The crop is width-driven
    at these proportions, so the displayed height is 0.563 × the hero width —
    hence `left: 45.5%` and `top: calc(50% + 2.6vw)`. **Only change these if
    the photo changes.**
  - **`opacity: .6`**, so it reads as projected onto the screen.
    `mix-blend-mode: multiply` at ~.85 is the noted alternative — it picks up
    the screen's shading instead of fading evenly.
  - **Do NOT use `mix-blend-mode: screen`.** It was the first attempt at
    removing the source PNG's black background and it washed the letters out:
    screen lifts blacks toward white, and the mark sits on the brightest part
    of the photo. The black was **keyed out** instead by flood-filling from the
    image border, so the clapperboard detail *inside* the letters survives
    while the surround became transparent.
- **Mobile uses a 4:3 crop, deliberately not the source's 16:9.** Full width at
  16:9 gives a ~210px strip where the title and the wordmark collide; 4:3 trades
  some sides for the height the old near-square photo used to provide. The mark
  is placed against the photo box directly there (`left: 43%; top: 50%; width:
  40vw`) because the mobile crop is height-driven, unlike desktop's.

---

## Site Chrome: Nav & Landing CTAs (2026-08-06/07)

- **Inline nav links in the bar on every page** (`.nav__links`), replacing a
  site where every destination was hidden behind the hamburger. Six items, in
  this order (**reordered 2026-08-12**, دليل المنصة moved up before من يقرأ
  نصك؟): الرئيسية · Scene One · دليل المنصة · من يقرأ نصك؟ · رحلة النص ·
  تواصل معنا. **That third item was RENAMED 2026-09-11** to «ما هي تغطية
  النصوص؟» / "What is script coverage?" — same key (`navGuide`), same
  destination, and it is the label to search for now. The bar (`.nav__links`) and the hamburger's overlay
  (`.overlay__links`) list the same six in the same order on every page that
  has this nav — keep them in step if the order ever changes again.
- **Breakpoint is 1000px.** Above it the links show and **the hamburger is
  hidden** — every destination is already in the bar, so it would only open an
  overlay of the same six. Below it the links hide and the overlay carries them.
  The overlay's list is kept **in step with the bar's**; changing one without
  the other means phone and desktop visitors see different menus.
- **The group sits beside the hamburger/lang-toggle end of the bar, not next
  to the logo** — hugging the logo strands «الرئيسية» mid-bar with a dead gap.
  ~~The reference design's logo always stayed physically left~~ — **changed
  2026-08-11**: `.nav` itself now mirrors with the language (`direction: rtl`
  by default, `html[dir="ltr"] .nav { direction: ltr }`), so the *whole bar*
  reads right-to-left in Arabic — logo on the right, links flowing from
  there, the lang toggle + hamburger on the far left — and left-to-right in
  English, logo included. Not just the links text; the earlier version kept
  the logo pinned left in both languages, which is what this replaced.
- **No letter-spacing on the links.** Arabic is cursive and it pulls joined
  letters apart; applying it to «Scene One» alone would leave that one item
  looking unlike its neighbours.
- **Hrefs differ by page on purpose:** `index.html` uses in-page anchors
  (`#about`), every other page uses the root-prefixed form (`/#about`) so the
  links work from anywhere.
- **`.landing section[id] { scroll-margin-top: 112px }`** — the bar is fixed at
  104px, so without it any in-page jump lands with the section heading tucked
  underneath. `scroll-behavior: smooth` is already global on `<html>`; no JS.
- **Landing hero buttons:** «عرض التغطيات» → `#coverage-types` (was «سجل
  اهتمامك» opening the registration modal), and «دليل المنصة» → `/about-coverage`.
  **Registration no longer exists on the public site at all.** Not the hero, not
  a menu, not the `#register` banner (its CTA went first, then the whole section
  was hidden), and not `/?register` — no JS reads that query, and
  `/api/registrations` is deleted. The modal markup and every `.modal*` rule are
  gone too. There is nothing left to "revisit"; bringing sign-ups back means
  building the flow again, endpoint included.

---

## Public-site i18n (2026-08-11 → 08-12)

The public site was Arabic-only until now. `js/i18n.js` adds English, following
the same dict + `data-i18n` + `applyLang()` pattern already used by
`js/admin.js`/`js/coverage.js`, but with its **own storage key**
(`sceneone-lang`) so a visitor's language choice never collides with a staff
member's admin-panel language pref (`sceneone-admin-lang`).

- **`index.html`, `readers.html`, `about-coverage.html`, `privacy.html` and
  `terms.html` done (the last two on 2026-08-12); `submit` still
  Arabic-only** — same dict/attribute pattern, just not done there yet.
  Don't assume the toggle exists on every page.
- **`data-i18n-doctitle` on `<title>`** names the dict key for that page's
  translated `<title>` (e.g. `readers.html` uses `docTitleReaders`); pages
  that don't opt in keep the landing page's title as a fallback. **Read
  `d` (the dict) via `dict()` before this line, not after** — an earlier
  version referenced `d` before its `var d = dict();` line, which threw and
  silently aborted the rest of `applyLang()` (dir flipped, nothing else did)
  on any page with the attribute set. Caught testing `readers.html`, fixed
  2026-08-11.
- **`data-i18n`** swaps `textContent`; **`data-i18n-html`** swaps `innerHTML`
  (for the handful of strings carrying a `<br>` or `<strong>` — the dict values
  are hardcoded translator-authored copy, never user input, so this is safe);
  **`data-i18n-alt`**/**`data-i18n-ph`**/**`data-i18n-aria`** cover `alt`,
  `placeholder`, `aria-label`; **`data-i18n-src`** swaps the whole `src`.
  All five are read from `T.ar`/`T.en` in `js/i18n.js` and applied by the
  same `applyLang()`.
- **The three "cards" images have their headline + paragraph baked into the
  PNG** (photo composited with rendered text at design time), not HTML
  overlay — so translating them means swapping the whole file via
  `data-i18n-src`, not swapping text. Each has an `-en` twin at the same
  crop/size: `card_writers.png` ↔ `card_writers-en.png`, same for
  `_producers`/`_cinema`. If the Arabic photo/crop/copy ever changes, the
  English asset has to be regenerated to match — nothing enforces the two
  staying in sync.
- **`html[dir="ltr"]` CSS mirror block** at the very end of `css/styles.css`.
  The Arabic layout hardcodes `direction: rtl` / `text-align: right` per
  section (never inherited from `<html dir>`), so flipping the language
  needed an explicit override for every one of those declarations — nav
  links, hero, quote, about, partnership, coverage cards, journey timeline,
  banner, FAQ, footer links, modal, toast, and the overlay menu's info/links
  columns. The `[dir="ltr"]` attribute selector outranks the plain class it
  overrides, so unlike the rest of this file, source order doesn't matter for
  this block — but keep it as one block so the two directions stay diffable.
  **Deliberately not mirrored:** the hero's photo gutter and the red banner's
  clapperboard image position — those are composition choices, not reading
  direction, and swapping them is a bigger visual redesign out of scope for
  this first pass.
- **`main.js` has its own small `MSG` dict** (`ar`/`en`) for the five strings
  it generates at runtime — the submit button's "Sending…" state and the two
  registration toasts — because those never exist as DOM text for
  `data-i18n` to find until JS builds them. Reads the current language off
  `document.documentElement.lang`, which `i18n.js` keeps in sync.
- **`.footer__copy` keeps its inline `dir="rtl"`** in the Arabic markup
  (explained in its own HTML comment: `.footer__row` is LTR, which would
  otherwise scramble the Arabic around the Latin "SCENE ONE"). `applyLang()`
  flips that one element's `dir` attribute directly — CSS can't reach it,
  since it's a hardcoded attribute, not a class.
- **Email/phone inputs in the register modal** used to be inline
  `style="text-align:right"` — inline styles beat any CSS override, so
  language-switching couldn't reach them. Replaced with a
  `.field__input--email` class (still right-aligned by default) that the
  `[dir="ltr"]` block flips to left for English.
- **Toggle UI:** a `.lang-toggle-group` pill in the nav (desktop + mobile) and
  a second copy in the hamburger overlay (`.lang-toggle-group--overlay`),
  each holding two static `.lang-btn[data-lang="en"|"ar"]` buttons. **Changed
  2026-08-12 from a single button that swapped its own text** to both
  languages always visible, the current one highlighted via `.active` — a
  visitor shouldn't have to infer what "EN" on the button actually means
  (the language it's in, or the language it switches to). Each button's own
  click handler calls `applyLang(this.dataset.lang)` directly; `applyLang()`
  just toggles which one carries `.active`, it doesn't touch their text.
- **`readers.html` reuses the shared nav/overlay/footer dict keys** (`navHome`,
  `overlayTag`, `footerCopyHtml`, etc. — same ones `index.html` uses) and adds
  its own page-only keys for the "About SCENE ONE" story and the two reader
  bios (`auAboutLabelWord`, `auAboutP1`–`P3`, `auTeamTitle`, `haifaName`/
  `haifaRole`/`haifaBio`, `fajrName`/`fajrRole`/`fajrBio`). Its own
  `html[dir="ltr"]` mirror block sits right after the landing page's, covering
  `.au-about__label`/`__body`, `.au-team__title`, and the card text.
  `.au-about__inner`'s grid-column layout is left alone — the label stays
  next to its body, a composition choice independent of reading direction
  (same policy as the landing page's hero gutter and the red banner's
  clapperboard). **`.au-about__inner`/`.au-cards` themselves DO get an
  English margin override** (`margin: 0 auto 0 0`), added 2026-08-12 — both
  blocks were still pinned to the *right edge of the page* in English (only
  their own internal text had flipped), which read as backwards even with
  the label-next-to-body composition preserved.
  **The hero title (`.au-hero__title` / `auHeroTitleHtml`) is gone —
  removed 2026-08-12 on request.** `.au-hero__row` is now an empty spacer
  div; the hero is just the background photo and the SCENE ONE wordmark.
  Don't resurrect the old `.au-hero__row` flex-end/flex-start mirroring notes
  from earlier in this file's history — they described a title that no
  longer exists.
  **`.au-about__label` picked up three more changes, all 2026-08-12:**
  stacked onto two lines (a literal `<br>` between the word span and "SCENE
  ONE" span in the markup, not a CSS trick — `data-i18n` only replaces the
  first span's `textContent`, so the `<br>` survives language swaps), sized
  to match `.au-team__title`'s `clamp(34px, 5vw, 56px)` instead of a flat
  25px, and set to `font-weight: 700`. Also fixed a real bug the same day:
  the mobile stacked layout (`max-width: 900px`) sets
  `text-align: right` on the label unconditionally with no `[dir="ltr"]`
  counterpart, so English stayed right-aligned below 900px even after the
  desktop fix landed — the desktop-only text-align override was never
  ported to `.au-about__label` itself (only `.au-about__body p` got one).
  Fixed by adding `text-align: left` to the existing
  `html[dir="ltr"] .au-about__label` rule instead of leaving it
  direction-only.
- **`about-coverage.html` also reuses the shared nav/overlay/footer keys**,
  plus its own for the hero tags, all four content sections, the four
  "aspects" (`covAspect1Html`–`4Html`, each `<strong>N. Label:</strong> body`
  via `data-i18n-html`), the three PASS/CONSIDER/RECOMMEND grade bodies (the
  labels themselves — "PASS" etc — are never translated, same in both
  languages by design), and the TOC. Its footer previously built the
  Arabic-only-reasoning `dir="rtl"` and the `.footer__links` row from inline
  `style` attributes rather than the shared classes `index.html`/`readers.html`
  use — switched to the `footer__copy` class and dropped the inline
  `direction:rtl` so both are reachable by the same generic handler and CSS
  mirror instead of a page-specific one.
  **`.cov`'s single `direction: rtl → ltr` flip is enough to swap the
  main-content/TOC column order** — `.cov-wrap` is an unordered flexbox, and
  flexbox resolves its main axis from `direction`. What that flip does
  *not* reach: the TOC's own physical `border-right`/`padding-right`/`right`
  offset (its active-item bar and rule), fixed regardless of direction, so
  after the column swap they'd sit on the wrong edge unless mirrored
  explicitly — see the `.toc` rules in the `[dir="ltr"]` block.

---

## Database Overview

Tables (all with RLS enabled):
- **admins** — `id` (=auth user id), `name`, `email`, `role`, `created_at`.
- **submissions** — script metadata: `created_at`, `title_ar/en`, `email`, `writer`,
  `genre`, `film_type`, `draft`, `writer_level`, `duration`, `logline`, `vision`, `ip_registered`,
  `file_path`, `file_name`, `status`, `assigned_to`, `co_reader_id`, `pages`,
  `report_token` (uuid; the unguessable key in the writer's report link),
  `assigned_at` / `notice_email_id` / `writer_notified_at` (the assignment notice
  window — when the claim started, the scheduled Resend email id, and when the writer
  was notified), `payment_invoice_id` / `payment_url` / `payment_amount` / `paid_at`
  (the Moyasar invoice, its hosted checkout URL, the amount quoted in halalas, and
  when payment cleared), `refunded_at`, `confirmation_sent_at` (when the paid
  confirmation + team notification went out — the webhook's send-once key).
  `status` runs `pending_payment` → `paid` → `unassigned` → `in_review`; column
  default is `pending_payment`. The legacy `new` status was backfilled to
  `unassigned` when the payment gate landed.
- **coverages** — `submission_id`, `data` (jsonb: the full coverage content),
  `status` (`in_progress` | `submitted` | `revision_requested` | `approved`),
  `review_note` (reviewer's overall revision note), `review_comments` (jsonb:
  per-evaluation-point notes, `{ "<point>": "<note>" }`), `delivered_at`,
  `delivered_by` (set server-side when the report is sent to the writer).
  `review_note` and `review_comments` are both **pinned in the reader trigger** —
  the reader's resubmit passes through it, so without that they could blank or
  forge the reviewer's feedback.
- **access_log** — `admin_id`, `ip`, `user_agent`, `created_at`. One row per
  dashboard sign-in (written by `/api/log-access`, service role); **super-admins
  only** may read it (RLS). Surfaces possible shared reader accounts.

RLS uses `SECURITY DEFINER` helper functions: `is_admin(uid)` (in admins table),
`is_staff(uid)` (admin/super_admin), `is_assigned(uid, submission_id)` (primary
assignee or co_reader), `is_lead_reader(uid)`, and `can_qa_review(uid, sub_id)`
(lead, **not** the assignee, and the coverage is `submitted`). Coverages:
SELECT = staff OR assigned OR can_qa_review OR status='approved';
INSERT/UPDATE = assigned only — **a reviewer can never write the coverage row**,
which is why every review action goes through `/api/review-coverage` on the
service role.

**Realtime:** the dashboard subscribes to `submissions` and `coverages`. These tables
must be in the `supabase_realtime` publication for live updates to fire.

---

## Business Rules

- **Payment gate (payment before assignment):** a script must be paid for before it
  can enter the review pipeline. `/api/submissions` inserts the row as
  `pending_payment` and creates a **Moyasar invoice** (hosted checkout — card data
  never touches our servers), then redirects the writer there. **Only
  `/api/payment-webhook` may mark a submission paid**: it checks the shared secret
  token, then **re-reads the payment from Moyasar's API** rather than trusting the
  posted body, verifies the amount against `payment_amount`, sets `paid` + `paid_at`,
  and immediately releases it into the pool as `unassigned`. Both updates are filtered
  on the current status, so a replayed delivery rewrites nothing. The **emails** are
  keyed off `confirmation_sent_at` instead, not off which update matched a row: the
  release is a second write, and a retry after it fails would otherwise look like a
  duplicate and swallow the confirmation for a payment that really cleared.
  `/api/claim-script` refuses to claim anything that isn't `unassigned`, and the
  dashboard's pipeline list hides `pending_payment` rows (staff still see them under
  "all submissions"). The only email sent before money clears is the **"complete your
  payment" prompt**, which carries the stored `payment_url` so a writer who closes the
  checkout tab can get back to their invoice; it promises nothing about review. The
  writer confirmation and the team alert both fire from the webhook. Pricing lives in `lib/moyasar.js` and must match the
  homepage: the two treatments are fixed (`PRICES`, in halalas), and both script
  coverages are **per page** (`PER_PAGE`) — see the pricing bullet below.
- **Four products, keyed on `film_type`.** Two fixed-price treatments
  (`treatment_short` and `treatment_feature`, 150 each) and two **per-page** script
  coverages (`short` 10–40pp, `feature` 80–120pp, 10 SAR a page → 100–400 and
  800–1200). `short_under_30` is **retired** — gone from `FILM_TYPES`, its price and
  labels kept only so old rows still render.
  **`priceFor(filmType, pages)` in `lib/moyasar.js` is the single pricing
  authority**, and for a per-page product its bounds ARE the length limits.
  **Adding a product means touching seven places:** `FILM_TYPES`
  (api/submissions.js), `PRICES` or `PER_PAGE` (lib/moyasar.js), the form's select
  (submit.html / treatment-submit.html), `FILM` (js/admin.js), `FORMAT_EN`
  (js/report-render.js), `FILM_EN` (api/review-coverage.js) and `FILM_AR`
  (lib/submission-emails.js) — a missing entry falls back to the raw key rather
  than failing, so it shows up as ugly UI, not an error. `film_type` is plain
  `text` with **no CHECK constraint**, so a new product needs no SQL. Turnaround
  comes from `TURNAROUND` in `js/admin.js` (feature 28 · treatments 10 and 7 ·
  everything else 15).
- **Writer level (`writer_level`)** — required select on the submission form, four
  values ordered least → most experienced: `new` / `emerging` / `professional` /
  `veteran`. Deliberately **evidence-based** ("لم يُنتج لي عمل بعد", "أفلام قصيرة
  منتجة", "عمل منتج أو مشارك في مهرجانات", "أعمال طويلة أو جوائز") rather than a bare
  مبتدئ/متوسط/محترف self-rating, so two writers choosing the same level mean roughly
  the same thing and a reader can actually calibrate on it.
  `emerging` originally read "أفلام قصيرة أو **ورش كتابة**" — changed 2026-08-04
  because attending a workshop is something anyone can sign up for, so it sat oddly
  beside a produced short and let two very different writers pick the same level.
  **Every tier is now a production credit**, which makes the ladder read cleanly:
  nothing produced → shorts produced → produced or festival work → features or
  awards. Known trade-off, accepted deliberately: a writer with a finished but
  unproduced feature has to choose `new`. If that starts reading as dismissive, the
  fix is the wording of `new`, not adding a non-credit back into `emerging`. It exists to set
  the coverage's **depth and tone** — it is **not** a quality score, does **not**
  affect price, and does **not** gate acceptance; the form says so under the field.
  That is also why the dashboard badge uses a neutral palette instead of the
  payment column's green/amber — a red or green level would read as a verdict on
  the writer. Shown as a **المستوى / Level** column right after the writer's name in
  the readers' scripts table, All submissions, and Deliveries. The allowlist lives in
  `WRITER_LEVELS` (`api/submissions.js`); labels are duplicated in `submit.html`
  (long, writer-facing), `js/admin.js` (`LEVEL` short + `LEVEL_TIP` tooltip) and
  `lib/submission-emails.js` (`LEVEL_AR`, team notification) — **add a level in all
  four or the column falls back to the raw key.** The column is nullable and
  pre-field rows render an em dash.
- **Refunds (`payment_refunded` → `/api/payment-webhook`):** the same secret-check and
  re-read-from-Moyasar path as a payment, then the disposition depends on whether a
  reader already has the script. **Nobody has it yet** (`unassigned`/`paid`) → pulled
  from the pool into the terminal status **`refunded`**, which can never be claimed
  again because `/api/claim-script` only accepts `unassigned`. **A reader already has
  it** → the assignment is **left completely untouched**; only `refunded_at` is stamped
  and staff get an "ACTION NEEDED" alert to resolve by hand. Yanking a script mid-draft
  would destroy a reader's work, and this is rare by design — the writer is told at the
  3h notice that the submission can no longer be cancelled or refunded. The pull is
  filtered on the pullable statuses, so a claim that lands in the same moment wins and
  the script stays with its reader. `refunded_at` is stamped **either way** (filtered
  `is null`, which is what makes the handler idempotent). Refunds are issued in the
  **Moyasar dashboard** — there is no in-app refund button, on purpose.
- **The published refund policy (`terms.html`, rewritten 2026-08-19)** — the writer-facing
  contract, and it now states all three cases the code actually implements: a **full
  refund before the script is assigned** to a reader, **no refund once it is assigned and
  work has begun**, and a **full refund within 14 business days if the platform can't
  deliver**. It replaced "no refund after the reading has commenced", which was silent on
  the before-assignment case. **Keep it in step with two things:** the "work has started"
  email (`lib/assignment-notices.js`), which is where the writer is actually told the
  window has closed, and the webhook's full-refund-only assumption below. A **50%
  post-assignment refund was drafted and dropped the same day** — it would have been a
  partial refund, which the webhook drops as a `status_mismatch` and never reflects in
  the DB, so the policy would have promised something the code cannot do.
- **The hosted checkout's only branding hook is `logo_url`** (optional
  `MOYASAR_LOGO_URL`, sent by `lib/moyasar.js` only when non-blank — an empty
  string would be a malformed URI and fail the whole invoice). Moyasar's invoice
  API exposes **no background, colour, font or CSS parameter**, so the checkout
  page cannot otherwise be styled. Branding it further would mean switching to
  Moyasar's **embedded** form, which puts the card form on our own origin and
  changes our PCI position — deliberately not done; the hosted page is why card
  data never reaches our servers.
- **Free / comped coverages (`is_promo`) — a STANDING workflow, not a one-off.**
  First used for the launch promotion (2026-08-19, five writers; SQL applied), and
  kept for any future exceptional case where someone receives a coverage without
  paying. A handful of
  submissions were given away at launch. They ride the **normal** pipeline
  (`unassigned` → claimable → coverage → delivery) but were never invoiced, so:
  `payment_amount = 0`, `paid_at` stamped, `is_promo = true`, and
  **`confirmation_sent_at` stamped at grant time** — that last one is the real
  safeguard, because the webhook claims that stamp before it emails anyone, so a
  stray payment event on a promo row can never produce a payment confirmation.
  `api/payment-webhook.js` also checks `is_promo` explicitly and skips
  `sendConfirmation` (the team alert and reader broadcast still fire — neither
  mentions money).
  - **The grant runs from `scripts/promo-grant.js`**, not by hand in SQL, so the
    status change and the writer's email happen together and are logged. It needs
    `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` + `RESEND_API_KEY` in the shell;
    Vercel's copies are **write-only** (marked Sensitive), and Resend never shows a
    key twice, so a **separate sending-only Resend key** is kept for running it. It is
    **dry-run by default**; `--apply` writes; `--test <email>` sends only the
    email, touching no row. The PATCH is filtered on `status=eq.pending_payment`,
    which makes it idempotent and stops it overwriting a submission that gets paid
    for real in the same moment.
  - **The writer gets `promoEmail`, never the payment confirmation** — it thanks
    them for being selected and promises the report, and deliberately mentions no
    price, invoice or refund.
  - **Readers are NOT auto-notified** for a grant: the "new assignment available"
    broadcast fires from the webhook, which a grant bypasses. The scripts appear in
    the dashboard pool as normal; tell readers separately if they need a nudge.
- **A Moyasar event the webhook can't act on emails the team** (`sendUnreconciledAlert`).
  Three paths reach it: the re-read payment's status contradicts the event
  (`status_mismatch`), the payment carries no invoice id or metadata and no row
  matches it (`unmatched`), or the amount paid differs from the quoted
  `payment_amount` (`amount_mismatch`). Each answers **200** — no retry would fix
  any of them, and Moyasar retries only on non-2xx — which is exactly why the email
  matters: without it, Moyasar has moved money the database doesn't reflect and the
  only trace is a Vercel log. `amount_mismatch` is the one that strands a writer, who
  has paid but stays behind the gate. Resolve by hand in the Moyasar dashboard. A
  malformed event carrying no payment id at all is logged only — there is nothing to
  reconcile it against.
- **Refunds are full or nothing — partial refunds are not part of the policy**, and the
  published terms say so too (see the bullet above). The
  handler assumes a refund is for the whole amount: it pulls an unclaimed script to
  the terminal `refunded` status, which would be the wrong outcome for, say, a 100 SAR
  goodwill refund on a 1200 SAR feature — the script dies for a writer who paid almost
  all of it. Nothing external can produce a partial refund; it only exists if a human
  types a smaller amount into the Moyasar dashboard, so the policy closes the gap
  instead of code. Moyasar's docs, checked 2026-07-28, state "the payment status
  changes to `refunded`" under **full** refund only and say nothing about the status
  after a partial one, so the handler's behaviour in that case is unverified as well as
  unwanted. **If this policy ever changes, the webhook has to change first** — accept
  `payment_refunded` when the re-read payment is `paid` with a non-zero `refunded`
  amount (today it is dropped as a status mismatch), and gate the pull on the refund
  covering the full quoted `payment_amount`.
- **Where payment state shows up in the dashboard:** the pipeline list and kanban drop
  both `pending_payment` and `refunded` (neither is claimable), so a refunded card on
  the board can only be the still-assigned case — it gets a red **"needs a decision"**
  flag under the title, which is the one thing standing between an unpaid script and a
  reader who keeps working. The **All submissions** tab carries a **Payment** column
  (paid / awaiting payment / abandoned after 48h / refunded, with the amount); the
  Deliveries tab deliberately doesn't, since a delivered report is paid by definition.
  "Abandoned" is only a label — nothing expires an unpaid checkout, **by decision**
  (2026-07-28), not by omission. Expiring them to a terminal status and letting the
  writer resume a stale checkout were both considered and deferred: labelling loses no
  data and answers the only question staff actually had ("who hasn't paid?"). Revisit
  if abandoned rows pile up enough to clutter All submissions. Do **not** add an expiry
  sweep on the assumption it was simply missed.
- **Roles:** `admin`, `super_admin`, `lead_reader`, `senior_reader`, `junior_reader`.
  Staff = admin/super_admin; readers = lead/senior/junior.
- **Lead Reader (`lead_reader`) — a reader with ONE extra power, not a junior admin.**
  It is deliberately **absent from `is_staff()`**, and must stay that way: `is_staff`
  is what opens "All submissions", "Deliveries", the kanban board, admin management,
  reassignment, and unrestricted coverage/script access. A lead gets none of those.
  What they get instead:
  - **Quality review.** They approve or bounce coverages written by *other* readers,
    which is the same `/api/review-coverage` path staff use (same writer email, same
    `delivered_by` stamp). Admins keep the action too — a lead **replaces** them in
    routine QA rather than locking them out.
  - **Their own coverages**, claimed from the same pool as any reader, with the same
    one-active-assignment limit. They are **senior-equivalent** for claiming: no
    special case exists anywhere in `api/claim-script.js`, because only
    `junior_reader` is level-restricted or opens a co-reader slot.
  The whole boundary is **`can_qa_review(uid, sub_id)`**: true only when the caller is
  a lead, is **not** that script's assignee, and the coverage is in **`submitted`**.
  It gates both the coverage body and the script file (`can_read_script`), so a lead's
  view of another reader's script **opens when they submit and closes on approval** —
  there is no standing window. `js/admin.js` filters the QA queue the same way, but
  that is UI convenience; RLS is the real gate.
  - **A lead's own coverage skips QA entirely and is delivered by them.** Their submit
    button reads "Send Coverage to Writer" and calls `review-coverage` directly
    (`selfDeliver` branch), so it never enters `submitted` and never appears in
    anyone's queue. **This is the one delivery path with no second pair of eyes** —
    a deliberate trust decision (2026-08-12), not an oversight. A lead can never
    QA-review their own work either way: `can_qa_review` excludes assignees, and the
    API refuses `request_revision` on the self-deliver path. If this ever needs
    reversing, make `selfDeliver` set `submitted` instead and let staff approve it.
- **Coverage SCHEMAS live in `js/report-render.js` — one per product.**
  `SCRIPT_SCHEMA` (8 evaluation points, 8 glance rows, 6 market notes) and
  `TREATMENT_SCHEMA` (9 points, 9 glance rows, 5 market notes) each hold three
  ordered lists: `glance`, `eval`, `market`. **`schemaFor(film_type)` picks between
  them** — anything starting `treatment` is a treatment, everything else (including
  an empty/unknown type, and every row that predates treatments) is a script
  coverage. That one function is the whole switch: the reader workspace
  (`js/coverage.js` calls `setSchema()` once the submission loads), the writer's
  report, and the PDF (which just loads `/report`) all build from the lists.
  - **Point names are canonical English KEYS stored in `coverages.data`**, never
    the translated labels — same rule as `review_comments`. Labels for every key
    live in `T.ar/T.en`'s `eval`, `glance_l` and `market_l`; a missing label falls
    back to the raw key rather than failing.
  - The two schemas **share keys where they ask the same question**
    (`Premise & Theme`, `Hook`, `Overall presentation`, `audience`, `genreDemand`)
    and diverge where they don't. Sharing a key means sharing a label — that is
    the point, not an accident.
  - **Dialogue («الحوار») was added to the script schema 2026-08-19**, after
    Character because the two are read together.
  - **Older coverages simply have no entry for a newer point**, and
    `mergeCoverage()` fills it as `{score: null, text: ""}` — so `render()` **drops
    any point with neither a score nor text** from both the glance table and the
    evaluation list. Without that, every already-delivered report would grow an
    empty section. The rule is general, so the next added point behaves the same.
  - `mergeCoverage(stored, schema)`, `autoScore(c, schema)` and
    `render(s, c, lang, schema)` all take an optional schema and **default to the
    script one**; `render` will also read `submission.filmType`, which
    `mapSubmission()` now carries, so most callers pass nothing.
  - **`sample-treatment-report.html` still has its own miniature renderer** rather
    than using these schemas — it predates them by a few hours and renders
    strengths/to-develop as bullet lists, which the shared renderer does not do.
    Worth folding into the shared path; until then, changing a treatment label
    means changing it in both places.
- **Reader attachment for the writer (2026-08-25).** A reader may attach ONE
  resource to a coverage — a screenwriting guide, a formatting reference — from
  section 04 of the workspace. It travels with the delivered report: **named in
  the writer's approval email** and **downloadable from their report page**.
  - **Stored in its own private `attachments` bucket**, never in `scripts`: that
    one holds the writer's IP under per-assignment RLS, this holds Scene One's own
    material with a different owner and rule. Readers/staff upload and read it via
    RLS (`is_admin`); **the writer never touches the bucket** — `/api/report`
    mints a **600s signed URL** against their report token and returns only that.
    The storage **path is stripped from the API response** either way, so a
    signing failure cannot leak it.
  - **Who can attach: the assignee AND reviewers** (admin / super_admin /
    lead_reader). Two different write paths, because RLS forbids anyone but the
    assignee from touching the coverage row — the assignee's change rides their
    normal autosave, a reviewer's goes through
    **`/api/review-coverage` `action: "set_attachment"`** on the service role.
    Attaching a shared resource is not editing the coverage being judged, which is
    why the rule bends here and nowhere else. The endpoint **pins the path to that
    submission's own folder** (and rejects traversal), so a reviewer cannot point
    one coverage at another's file, and it **merges into `data`** rather than
    replacing it. `applyReadOnly()` disables every button in the workspace, so the
    two attachment controls are re-enabled after it explicitly — check that when
    touching either.
  - **No new column:** the reference lives in `coverages.data.attachment`
    (`{name, path}`), so it rides along with every existing save. `mergeCoverage()`
    passes unknown keys through untouched, which is what makes that work.
  - **The email names the file but never links to it** — a signed URL expires, so
    emailing one would age into a dead link. It points at the report page instead.
  - **Removing an attachment clears the reference, not the object.** A coverage
    already delivered may still link to it; an orphaned file is cheaper than a
    broken link in a writer's inbox.
  - **SQL applied 2026-08-25** — the bucket and its two policies are live.
- **Per-point review notes (`coverages.review_comments`).** A reviewer can attach a
  note to an individual **evaluation point** on top of the one overall `review_note`.
  Each point shows a collapsed "Add comment" link; clicking it reveals a box for that
  point alone. **The synopsis and the verdict deliberately have none** — the boxes are
  built inside the `EVAL` loop in `js/coverage.js` and nowhere else, so there is no
  second list to keep in sync. The reader sees each note read-only under the exact
  point it is about when the coverage comes back.
  Two things follow from RLS, and neither is optional:
  - **Nothing is saved until "Request Revision" is clicked.** The reviewer is not the
    assignee and the row is locked while `submitted`, so they cannot write it at all;
    the whole set rides along with the revision request and the API persists it.
    **Known cost:** notes typed and then abandoned are lost. Fixing that needs a
    separate reviewer-scoped endpoint, deliberately not built.
  - **Keyed by the canonical English point name** (`"Hook"`, not the Arabic label), so
    a note written in Arabic still lands against the right point for a reader viewing
    in English. Do not key these off the translated label.
  Approving clears them (`null`), mirroring `review_note`. The payload is
  browser-supplied and is rendered back into the reader's workspace, so
  `sanitizeComments()` caps the count/key/body length and drops non-strings.
- **Assignment:** a reader claims a script (primary assignee). If the primary is a
  **junior** reader, a **co-reader** slot opens for a second reader.
- **Assignment notice window: ONE HOUR** (changed 2026-08-25; was 3h real with
  readers told 2h). Claiming a script pops a confirm dialog — *"the writer will be
  notified that you started working after 1 hour; you can release it before then"* —
  and starts a grace period in which the reader may still release it. **The copy and
  the enforcement now state the same number**, in four places that must agree:
  `ASSIGNMENT_WINDOW_MS` in `lib/assignment-notices.js` (the source, re-exported to
  `api/claim-script.js`), `ASSIGNMENT_WINDOW_MS` in `js/admin.js`, the
  `enforce_assignment_lock()` trigger's `interval '1 hour'`, and the `claimConfirm` /
  `releaseHint` strings. **The old hidden buffer is deliberately gone** — over an
  hour, a reader needs to know exactly how long they have; the cost is that a release
  attempted at minute 59 can lose a race with the sweep and be refused. When the
  window closes the writer is
  emailed that work has started **and that the submission can no longer be cancelled
  or refunded**, and the assignment is locked — staff may hand it to a **different**
  reader, but it can never return to unassigned.
  **Implemented as a SWEEP, not a scheduled email** (`lib/assignment-notices.js`):
  nothing is queued at claim time and nothing is cancelled on release. The sweep
  emails scripts that are *still assigned* once `assigned_at` is older than the
  window, claiming each row with an UPDATE filtered on `writer_notified_at is null`
  **and** `assigned_to is not null` **and** the cutoff — so a reader who releases
  between the SELECT and the UPDATE loses the row and no email goes out.
  `writer_notified_at` is stamped immediately **before** sending, so two concurrent
  sweeps can't double-email; the trade is that a Resend failure after a successful
  stamp drops that one notice instead of retrying, which is the safer way round.
  It is **not** inferred from elapsed time anywhere — doing that would mark a script
  notified and make the sweep skip it, so the writer would never hear anything.
  **This replaced Resend scheduled sending** (`scheduled_at` at claim, `POST
  /emails/:id/cancel` on release), which shipped a real bug: the cancel was
  best-effort and its failure only logged, so a release could leave the email queued
  and the writer would be told work had begun — and their refund window closed — for
  a script sitting back in the pool. A reassign followed by a release orphaned it the
  same way.
  **Triggers (three):** **`/api/log-access` on every dashboard load** — it records
  the visit AND runs the sweep on the same authenticated request, which is what
  makes "one hour" mean one hour, since readers open the dashboard far more often
  than they claim — plus `/api/claim-script` on every claim/release/reassign, and
  `/api/send-notices` daily via Vercel Cron as a backstop.
  ⚠️ **`/api/sweep-notices` existed for a day and was folded into `log-access`
  (2026-08-25).** Not a design change — the same trigger, auth and behaviour — but
  **Vercel Hobby caps a project at 12 serverless functions** and the repo had
  reached 13, so a deploy would have failed outright. Anything new under `/api`
  now needs an existing route to hang off, or a function retired in exchange.
  Count them before adding one.
  **The dashboard trigger was added 2026-08-25 after two scripts sat 12h unnotified**
  — claimed in the evening, nobody claimed anything else afterwards, and the daily
  cron had already run before they fell due. Their readers' deadlines stayed blank
  the whole time, because the deadline clock starts at `writer_notified_at`.
  `/api/sweep-notices` requires a signed-in reader — not open like a public endpoint,
  since forcing notices early closes writers' cancellation windows — but needs no
  CRON_SECRET, because the sweep can only ever send what is already due.
  **Vercel Hobby caps cron at once per day — a more frequent expression fails
  deployment** — which is why the piggyback exists at all; on Pro the cron could be
  the sole trigger. **The team now shows Pro (2026-10-20), so that simplification may
  be available**: a frequent cron could replace the piggyback in `/api/claim-script`
  entirely. Nobody has tried it. Confirm the plan first, and treat it as a deliberate
  change with its own testing, not a tidy-up — the piggyback is what currently keeps
  writers notified. Sending *late* is harmless (the reader's cancellation window only
  widens); sending *early* would be damaging and is impossible, since the cutoff is
  enforced in both the query and the claiming UPDATE. The writer is notified **once
  per script** — a later reassignment leaves `assigned_at` alone, so the notice still
  fires at the original window's end and never twice. All primary claims/releases go
  through `/api/claim-script`; `enforce_assignment_lock()` rejects client-side claims
  outright (`ASSIGNMENT_VIA_API_ONLY`) so the notice can never be skipped, and rejects
  any release once locked (`ASSIGNMENT_LOCKED`). **Co-reader slots have no window and
  no notice.**
- **Staff can correct a wrong film type** (`/api/change-film-type`, 2026-08-25).
  Writers pick the product themselves and sometimes pick wrong — feature coverage
  for a 12-page short, say — and the type drives the report header, the deadline
  and the coverage schema, so a wrong one makes the delivered report describe the
  work incorrectly. A `<select>` in the **All submissions** film-type column,
  staff-only, going through the API rather than a direct table write.
  - **Same family only.** script ↔ script and treatment ↔ treatment; the endpoint
    **refuses 409 across the families**, because the coverage schema follows
    `film_type` — a reader's saved 8-point evaluation would still be in the row
    but would stop appearing under the 9-point treatment schema, silently. That
    conversion is a data migration, not a dropdown.
  - **`payment_amount` is never touched.** It records what was actually charged
    and must keep matching the real Moyasar invoice; a correction describes the
    work, it does not re-price it. Any refund or top-up is a human decision in the
    Moyasar dashboard. The change is logged with both types and the actor.
  - The PATCH is filtered on the type that was read, so two staff correcting the
    same row cannot overwrite each other (the loser gets 409 and a reload prompt).
  - Retired types (`short_under_30`) get **no picker at all** — no family, so the
    cell stays a plain label.
- **Claim eligibility** is enforced **in `/api/claim-script`, not the DB.** That is
  sufficient for PRIMARY claims precisely because `enforce_assignment_lock()` already
  rejects client-side ones (`ASSIGNMENT_VIA_API_ONLY`), so the API is the only way in.
  Two rules, readers only (staff exempt):
  - **Junior readers cannot claim `professional` / `veteran` writers**
    (`RESTRICTED_LEVELS` in claim-script.js; mirrored as `JUNIOR_BLOCKED_LEVELS` in
    admin.js). Rejects 403 `JUNIOR_LEVEL_RESTRICTED:`.
    **Exempt: treatment submissions** (`film_type` starting `treatment`, checked
    2026-08-19 in both files) — a junior may claim a treatment from any writer
    level. The reasoning: a treatment coverage always goes through the normal
    submit → QA review path regardless of who claimed it (see Coverage lifecycle
    below), so that review is the safety net instead of the level gate. The gate
    still applies to script coverage. **`film_type` had to be added to
    claim-script.js's submission `select=`** — it wasn't fetched before this
    change, so the exemption would otherwise silently never fire.
  - **One active assignment per reader** — any submission where they are
    `assigned_to` **or** `co_reader_id` and the coverage has no `delivered_at`.
    Rejects 409 `READER_HAS_ACTIVE_ASSIGNMENT:`. Both messages carry that leading
    marker so `js/admin.js` swaps in localised copy instead of echoing the Arabic.
  - ⚠️ **Co-reader claims bypass both rules**: `assignCo()` writes `co_reader_id`
    straight through the Supabase client, never touching `/api/claim-script`. Holding
    a co-reader slot *counts against* the limit but taking one is not itself gated.
    Deliberate for now — gating it could deadlock the junior-mentorship pairing when
    every senior is busy.
- **Staff reassignment:** staff (admin/super_admin) get a reader picker on each
  kanban card (`action: "reassign"`). It is the only way to move a locked
  assignment, and deliberately offers **no "unassign"** — once claimed, a script
  always has someone responsible. Reassigning **keeps the original window and
  scheduled notice**: "work started on your script" is still true under a new
  reader, so the writer isn't re-notified and the clock isn't restarted. A
  co-reader is dropped unless the incoming primary is a junior reader.
- **Coverage lifecycle (quality-controlled):** `in_progress` (reader drafting) →
  `submitted` (reader hit **"Submit Coverage for Approval"**; locked from reader edits;
  NOT writer-visible) → `approved` (staff signed off, report sent to the writer) OR
  `revision_requested` (staff bounced it back with a required note; reader revises and
  resubmits). **Readers can never send to the writer or self-approve** — the DB trigger
  `enforce_coverage_reader_transitions()` restricts client (reader) writes to
  `in_progress`/`submitted` and locks a submitted/approved coverage. **Only staff
  (admin/super_admin)** approve or request revision, and only via the service-role
  endpoint `/api/review-coverage` (`action: approve | request_revision`). Approval
  stamps `coverages.delivered_at`/`delivered_by` and emails the writer.
- **Coverage access:** the assignee edits while drafting; staff get a read-only view
  plus the review actions when `submitted`; an **approved** coverage is the
  writer-visible report, viewable read-only by any authenticated staff/reader.
- **Writer visibility:** the writer sees the report **only when `status = 'approved'`**
  (`/api/report` and `/api/report-pdf` gate on it; RLS SELECT exposes only `approved`).
- **Dashboard coverage label:** approved → "View report"; submitted → staff "Review
  coverage" / others "Awaiting approval"; revision_requested → assignee "Revise
  coverage" / others "Revision requested"; unassigned → "Awaiting assignment";
  assigned-to-me drafting → "Start/Continue coverage"; claimed-by-another → "In review".
- **Role-specific dashboard:** the main "Submissions" view differs by role.
  **Readers** get the detailed table (assign "+", writer info, open the workspace).
  **Staff (admin/super_admin)** get a **kanban board** — three columns *Awaiting
  assignment / In review / Awaiting approval* with cards (title, deadline badge,
  read-only assignee avatar, action) and **no writer PII** — since they only act on
  review/approval and care about deadlines. Staff also get two full-detail tabs:
  **All submissions** (every script, all columns, coverage→View report) and
  **Deliveries** (approved/delivered only). Readers keep **Delivered by me**;
  super-admins keep **Manage admins**.
- **Report gating:** "Generate report" (preview) needs a 1–5 score on **every**
  evaluation point in that coverage's schema (8 for a script, 9 for a treatment); "Submit Coverage for Approval" additionally needs every written section filled.
- **Deadline: the clock starts at `writer_notified_at`, NOT `created_at`** (changed
  2026-08-10). Deadline = `writer_notified_at` + the max turnaround for the type —
  **features 28 days (up to 4 weeks), shorts 15 days (typically 10–15)** — shown as a
  colour-coded days-left/overdue badge (derived, never stored; delivered submissions
  leave the main list, so no "delivered" badge appears there).
  `writer_notified_at` is stamped only when the "work has started" email actually goes
  out, i.e. once the release window has closed and the reader is locked in — which is
  exactly what the landing-page card promises: *"سيتم احتساب مدة التسليم بعد اسناد نصك
  الى احد القراء وستصلك رسالة عبر الايميل حين الاسناد."*
  Deliberately **not** `created_at` (would charge readers for however long a script sat
  unclaimed in the pool) and **not** `assigned_at` (inside the release window the reader
  can still drop it, so there is no commitment to miss yet). Until it is stamped the
  badge reads **"لم تبدأ بعد" / "Not started"** (`.adm-due--idle`, dashed + neutral —
  it is not a warning state) with the due date shown as `—`.
  All of this lives in `deadlineParts()` in `js/admin.js`, the single source for both
  the table cell and the kanban badge. Still mirrors the public promise, so "Overdue"
  means the commitment was missed — **keep `deadlineDays()` and `index.html` in sync.**
- **Report delivery:** delivery is the side effect of **staff approval** (there is no
  reader "Send to writer" anymore). Approving via `/api/review-coverage` emails the
  writer a **private link** to the hosted report page (`/report?t=<report_token>`,
  Resend). The writer opens it in any browser (native rendering → correct Arabic, no
  account) and can Save-as-PDF (server-generated PDF via `/api/report-pdf`). **Why a
  link, not a PDF attachment:** client-side rasterisation can't reliably render Arabic.
  Approval stamps `coverages.delivered_at` / `delivered_by` (the approving admin), which powers the
  reader's **"Delivered by me"** dashboard tab (readers only) — the scripts they
  reviewed (assignee/co-reader) whose report was sent to the writer — and the
  super-admin **"Deliveries"** oversight tab (all delivered reports + the reviewing
  reader). Once delivered, a submission **leaves the main Scripts list** (which shows
  only the active pipeline: unassigned / in review / submitted-awaiting-approval) and
  appears in those delivery tabs instead. The move happens live (realtime + on
  return to the dashboard).
- **Post-delivery Q&A:** the report email's second button ("طلب توضيح/ استفسار حول
  التقرير") sends the writer to `/ask?t=<report_token>`. Submitting stores a
  `report_questions` row and emails the **assigned reader** (+ co-reader, + the Scene
  One inbox) a link to `/answer?q=<answer_token>`, where the reader types the reply;
  saving emails it to the writer. Both ends are **token-gated, no sign-in** — the same
  model as the report itself. `answer_token` is deliberately separate from
  `report_token` so forwarding a reply link never exposes the report. Answering is
  **one-shot** (see `/api/answer-question`); a link that's already been answered
  renders the thread read-only instead of a fresh form.
- **PDF page count:** counted in the browser at upload (pdf.js); the coverage panel
  shows **page count − 1** (skips the title page). Non-PDF files keep the manual
  duration.
- **Default theme:** dark for both readers and admins (toggle still available).

---

## Security Rules

- Validate and sanitize every input **server-side**; never trust client validation.
- Guard against XSS (escape all interpolated user content), IDOR, and privilege
  escalation. Follow OWASP Top 10.
- **Service Role Key is server-only** — never in client JS. Client uses the anon key.
- Keep RLS enabled with least-privilege policies; never disable RLS.
- Secrets only in Vercel env vars; never log passwords/tokens/secrets or leak stack
  traces / DB errors to clients.
- Every API: validate input, authenticate (verify the bearer token), authorize the
  action, return safe messages and proper status codes.
- File uploads: validate extension, size, and reject unsafe files; never trust the
  filename.
- **Script files are IP-protected — never expose them.** The `scripts` bucket MUST
  stay **private** (`public = false`); **never** use a public bucket or
  `getPublicUrl`. Every view/download MUST be a **short-lived signed URL**
  (`createSignedUrl`, ≤120s) minted **only after** Storage RLS verifies the caller
  (currently `is_admin(auth.uid())`). Never return `file_path` to unauthenticated
  callers (e.g. the public report page/API must omit it).

---

## Coding Standards

- Match the surrounding code's style (this is ES5-ish browser JS: `var`, function
  declarations, no modules). Keep it readable and simple.
- No dead/duplicate code, magic numbers, or oversized functions. Factor shared logic
  into helpers.
- Escape user content in all HTML string building (`esc()`/`escapeHtml()`).
- Bilingual: all user-facing text goes through the i18n dictionaries (see below) —
  never hardcode a single language in the UI.
- **Internal links use the clean, root-relative path — never `.html`, never relative.**
  `cleanUrls` means `/privacy.html` 308-redirects to `/privacy`, so the `.html` form
  costs an extra round trip on every click. Relative links (`readers.html`) work only
  from whichever directory the linking page happens to sit in. So:
  - `/privacy` · `/terms` · `/about-coverage` · `/readers` · `/submit` · `/admin`
  - with a query string too: `/coverage?id=…` · `/report?t=…`
  - the writer's report link is built server-side as `SITE_URL + "/report?t=…"`
    (`api/review-coverage.js`) — keep it that way; it is the one link that reaches
    paying customers.
  All 17 remaining `.html` links were converted on 2026-08-07: 12 footer links across
  the six public pages, and 5 in `js/admin.js`.

---

## Development Workflow

- **Push discipline:** make the change → verify in the preview → the user says
  **"push it"** → then commit + push. **Never push without an explicit "push it".**
- Commit straight to `main` (solo dev); no PR flow unless asked. End commit messages
  with the `Co-Authored-By` trailer.
- Validate JS with `node --check <file>` before committing.
- When a change needs a schema/Supabase change, provide the exact SQL and tell the
  user to run it in the Supabase SQL Editor.

---

## Important Design Decisions

- **Buildless vanilla stack** on purpose — simplicity and zero build tooling.
- **`coverages` is the single source of truth for approval and delivery.**
  `submissions.status` stops at `in_review` and is never advanced to `approved` — the
  dashboard reads `coverages.status` / `delivered_at` instead. Considered and rejected
  (2026-07-28) mirroring approval onto the submission: two columns tracking one fact
  drift apart, and it would mean re-auditing every claim, refund, RLS and trigger
  branch that reads `submissions.status`, all with quiet failure modes. The schema
  comment previously described a pipeline ending in `approved` that no code ever wrote;
  the comment was corrected rather than the code changed.
- **Native rendering over rasterization** — the report is delivered as a hosted link
  the writer opens (and can browser-Save-as-PDF), *not* an html2canvas PDF, because
  client-side rasterization can't reliably render Arabic. `report-render.js` is the
  single source of truth for the report, shared by the workspace and the public page.
- **Script file access is per-assignment for readers** (changed from the earlier
  all-staff model): **staff** (admin/super_admin) may download any script for quality
  review; a **reader** may download only a script that is **unassigned** (so they can
  preview before claiming) or that they're **assigned to** (primary or co-reader) — never
  one another reader is working on. Enforced by the Storage RLS policy "staff read all
  scripts, readers read unassigned or their own" via `can_read_script(uid, object_name)`,
  which maps the storage object back to `submissions.file_path`; the dashboard and
  coverage workspace mirror it with a "Locked" label. Still a private bucket +
  short-lived signed URLs. IP monitoring is **passive + flagged, never blocking**
  (`IP_FLAG_THRESHOLD = 4`).
- **"Delivered" means actually sent** (stamped `coverages.delivered_at`), not merely
  a completed coverage.
- **coverage.html / report.html are intentionally self-contained** (own styles +
  no-flash theme/lang script) to avoid a flash of unstyled/wrong-language content.
- **Font is one-per-language site-wide, settled 2026-08-12: Arabic is always
  Tajawal, English is always IBM Plex Sans.** (Briefly unified everything to
  Tajawal earlier the same day; superseded by this once English-reading
  visitors found Tajawal's Latin rendering harder to read than a dedicated
  Latin face.) `IBM Plex Sans Arabic` — previously used for headings on the
  marketing pages and for everything on the six self-contained pages — is
  gone from the codebase entirely; grep for it before assuming it's still
  around.
  - **Marketing pages** (link `css/styles.css`): `--font-body`/`--font-head`
    both default to Tajawal on `:root`; `html[dir="ltr"] { --font-body:
    'IBM Plex Sans'; --font-head: 'IBM Plex Sans'; }` swaps both the moment
    `js/i18n.js` flips the page to English. One rule covers every element
    site-wide because custom properties re-resolve wherever `var()` is used,
    not just where they're declared.
  - **Self-contained pages** (`coverage`, `report`, `sample-report`, `ask`,
    `answer`, `payment-status` — no `css/styles.css`, own inline `<style>`)
    each carry their own copy: `--font: 'Tajawal'...` on `:root`,
    `html[dir="ltr"] { --font: 'IBM Plex Sans'... }` beneath it. Google Fonts
    `<link>` on every page (all 13) requests both families now.
  - **`payment-status.html` is the one exception to the `html[dir]` pattern**
    — it shows Arabic and English *simultaneously* (`#ar-body` + `#en-body`),
    never toggles `<html dir>`. A custom property set on an ancestor doesn't
    reach a descendant's already-inherited `font-family`, so `[dir="ltr"]`
    there sets `font-family` directly (not through `--font`) to reach
    `#en-body` specifically.
  - Marketing pages' Tajawal request grew a `600` weight
    (`Tajawal:wght@400;500;600;700`) because headings use `font-weight:600`
    and, unlike before, headings now actually render in Tajawal for Arabic —
    without it the browser would silently substitute the nearest loaded
    weight instead of true Tajawal SemiBold.
- **⚠️ THE TWO REPORT PAGES SET DIFFERENT BASE FONT SIZES** — `report.html` is
  **16px**, `coverage.html` is **21px** — while `report-render.js` emits the *same*
  markup into both. So **any element the report CSS doesn't give an explicit
  `font-size` renders at two different scales**, and looks wrong in at least one.
  This produced three separate "the text is too big" reports on 2026-08-05, all the
  same root cause: the logline (`.logline > div`), the synopsis (`.rep-sec > p`, §01)
  and the verdict text (`.verdict > p`) were all bare elements inheriting the page
  base. Every paragraph the renderer emits now has an explicit size (13.5px/1.62,
  matching `.rep-item p`) **in both files** — the rules are duplicated, so keep them
  in step. **If you add markup to `report-render.js`, give it a size.**
- **The coverage workspace's pulled panel distinguishes prose from fields.**
  `.meta-grid .v` is 20px for the short scannable values; the two long-form rows
  (الملخص المختصر / رؤية الكاتب) carry a `prose` flag from `renderPulled` and drop to
  15px. Keyed on `.prose`, **not `.full`** — the script title is full-width too and
  must keep its size.
- **Recurring CSS pitfall: a media query above a base rule loses to it.** Equal
  specificity means source order decides, so `@media (max-width: 768px) { .x { … } }`
  placed *before* `.x { … }` never applies. Hit twice on 2026-08-05/06 — the
  submission card's narrow-screen padding had been silently dead (mobile was using
  desktop padding), and the desktop `.menu-btn { display: none }` didn't take. Both
  now sit **after** their base rules with a comment saying why.
- **Renaming an asset is the only reliable way to retire a cached one.** The readers
  hero photo was first replaced in place, so returning visitors kept serving the old
  cached file — which still had SCENE ONE burned in — *underneath* the new overlay,
  showing the wordmark twice. Caught locally before it shipped. Hence
  `aboutus-hero-v2.jpg`. Same applies to any image whose content changes.
- **Writers have no accounts** — all writer interaction is the public form + email.
- **Deadline is derived** from `created_at` (no stored deadline column) so it can't
  drift.
- **i18n via JS dictionaries** and `data-i18n` / `data-i18n-ph` / `data-i18n-title`
  attributes; `applyLang()` (admin) and `applyUILang()` (coverage) swap text +
  `dir`/`lang`. Language persists in `localStorage` key `sceneone-admin-lang`.

---

## Current TODOs

- **⚠️ Nothing accepts a script between 41 and 79 pages.** The short tier stops at
  40 and the feature tier starts at 80, so a 55-page script is refused by both — and
  each refusal points at the other tier, which will refuse it too. Known since the
  per-page switch (2026-08-25) and left open deliberately, but a writer in that band
  currently has no route in. Options when it matters: widen one range, add a
  mid-tier, or word the refusal so it says "contact us" rather than naming a tier
  that will also say no.
- **The treatment coverage's own SQL, buckets and columns are all applied**, but no
  treatment has been through the full pipeline in production yet — intake, payment,
  claim, the 9-point workspace, delivery. Worth one real run.
- **Public-site i18n covers every public page except `submit`**
  (`index`, `readers`, `about-coverage` 2026-08-11/12; `privacy`, `terms`
  2026-08-12) — same `data-i18n` + `[dir="ltr"]` treatment, see
  "Public-site i18n" above for the pattern and pitfalls (especially the
  `dict()`-before-use ordering bug).
  ~~The three coverage-type card images have their body copy baked into the
  PNG~~ — **done 2026-08-11**, English exports (`card_*-en.png`) swapped in
  via `data-i18n-src`.
  ~~`sample-report.html`'s report content was Arabic-only regardless of its
  toggle~~ — **done 2026-08-12**: `sampleSubmission_AR/EN` and
  `sampleCoverage_AR/EN` now carry a full parallel translation (logline,
  synopsis, every evaluation note, market analysis, strengths/to-develop,
  verdict), and `applyLang()` picks the matching pair. This page has its own
  toggle (`sceneone-report-lang` in localStorage, a `.langseg` control) —
  separate from `js/i18n.js` and `sceneone-lang`, since it's one of the
  self-contained pages.
- ~~Set the Supabase Site URL / redirect allow-list~~ and ~~configure custom SMTP~~ —
  **both done 2026-08-04.** See the auth notes below; left here only as a pointer,
  since together they were why no reader could ever reset a password.
- ~~Set `CRON_SECRET`~~ — **done 2026-08-04**, confirmed by `/api/send-notices`
  answering 401 rather than 500 to an unauthenticated call. **Still worth one glance:**
  check a Vercel log around 06:00 (Hobby cron has ±59 min precision; Pro is punctual,
  and the team now shows Pro) shows
  `{"ok":true,"sent":N}` and not a 401. If it 401s the daily backstop is silently dead
  and nobody would notice, because the piggyback in `/api/claim-script` keeps working.
- **Hero photo resolution.** `assets/aboutus-hero-v2.jpg` is 1672×941 — a **1.72×
  upscale** on a Retina screen at 1440 wide, so it renders soft. If a larger export
  turns up (~2880 wide) it is a drop-in swap; only the mobile `aspect-ratio` needs a
  look if the shape differs. Rename it again (`-v3`) rather than replacing in place.
- ~~Internal links using the `.html` form~~ — **all converted 2026-08-07.** See the
  clean-URL rule under Coding Standards.
- **The "work started" notice is now Arabic-only.** Its English half was dropped with
  the 2026-08-06 rewrite. The payment confirmation and the coverage report are still
  bilingual, so that email is the odd one out — decide which way they should all go.
- ~~**Registration lost prominence 2026-08-07.**~~ **Registration no longer exists
  on the public site at all.** Not the hero, not a menu, not the `#register`
  banner (its CTA went first, then the whole section was hidden 2026-09-07), and
  not `/?register` — no JS reads that query and `/api/registrations` is deleted.
  The modal markup and every `.modal*` rule are gone too. There is nothing to
  "watch"; bringing sign-ups back means building the flow again, endpoint
  included.
- ~~Test the refund path~~ — **done 2026-08-05, on live Moyasar.** A full refund of the
  1 SAR payment on `9ad52050-…` took the `pulled` branch exactly as designed: status →
  terminal **`refunded`**, `refunded_at` stamped, `paid_at` preserved, and the staff
  alert **"Refunded - script pulled from the queue"** arrived. **Every path in the
  payment gate has now executed for real.**
  **Still never exercised:** a refund on a script a reader has already CLAIMED — the
  branch that leaves the assignment untouched and sends the "ACTION NEEDED" alert
  instead. That is the expensive case (a reader keeps drafting a script the writer was
  paid back for), and testing it needs a claimed script, so it will realistically only
  be proven the first time it happens. Watch for that email.
- ~~Clean up the smoke test~~ — **done 2026-08-05.** `submissions` and `coverages` were
  emptied and the `scripts` bucket cleared, so **the next row to appear is a real
  writer**. Note `delete from submissions` does NOT remove the uploaded file: Storage is
  a separate system and `file_path` is just text, so deleting rows orphans the PDFs.
  Find orphans with:
  ```sql
  select o.name, o.created_at from storage.objects o
  where o.bucket_id = 'scripts'
    and not exists (select 1 from public.submissions s where s.file_path = o.name);
  ```
  Delete those through the **Storage UI**, not SQL — removing rows from
  `storage.objects` can leave the file in the backing store.
- **Clear Haifa's `access_log` rows** if the "⚠ 4 IPs" badge is still showing. The flag
  was accurate — her account was being shared — but she has her own password now, so
  the history is noise. Nothing gates on it; it is a dashboard badge only.
- ~~**Run these once in the Supabase SQL Editor**~~ — **all applied as of 2026-08-13**,
  including the Lead Reader block and `review_comments` + its trigger. Kept here as the
  canonical record of the schema: the block is idempotent, so re-run it whenever you
  need to confirm a database matches the code (a fresh project, or after a restore).
  Anything **new** still gets appended here and run before the deploy that needs it:
  ```sql
  -- The whole block is idempotent: safe to paste and run in full, any number of
  -- times, whatever has already been applied.
  alter table public.submissions add column if not exists pages int;

  -- Realtime publication (ALTER PUBLICATION ... ADD errors if already present).
  do $$
  begin
    if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
      if not exists (select 1 from pg_publication_tables
                     where pubname='supabase_realtime' and schemaname='public' and tablename='submissions') then
        alter publication supabase_realtime add table public.submissions;
      end if;
      if not exists (select 1 from pg_publication_tables
                     where pubname='supabase_realtime' and schemaname='public' and tablename='coverages') then
        alter publication supabase_realtime add table public.coverages;
      end if;
    end if;
  end $$;

  -- Hosted report link: unguessable per-submission token (backfills existing rows).
  alter table public.submissions add column if not exists report_token uuid not null default gen_random_uuid();
  create index if not exists submissions_report_token_idx on public.submissions (report_token);

  -- Access log (detect shared reader accounts). Also in supabase/schema.sql §5.
  create table if not exists public.access_log (
    id bigint generated always as identity primary key,
    admin_id uuid references public.admins(id) on delete cascade,
    ip text, user_agent text,
    created_at timestamptz not null default now()
  );
  create index if not exists access_log_admin_created_idx on public.access_log (admin_id, created_at desc);
  alter table public.access_log enable row level security;
  drop policy if exists "super admins read access log" on public.access_log;
  create policy "super admins read access log" on public.access_log for select
    to authenticated using ( public.is_super_admin(auth.uid()) );
  grant select on public.access_log to authenticated;
  grant all on public.access_log to service_role;

  -- Post-delivery Q&A between the writer and the assigned reader.
  -- Also in supabase/schema.sql §6.
  create table if not exists public.report_questions (
    id uuid primary key default gen_random_uuid(),
    submission_id uuid not null references public.submissions(id) on delete cascade,
    reader_id uuid references public.admins(id) on delete set null,
    answer_token uuid not null unique default gen_random_uuid(),
    question text not null,
    answer text,
    created_at timestamptz not null default now(),
    answered_at timestamptz,
    -- {name, path} of a file the reader attached to their reply (2026-09-10),
    -- mirroring coverages.data.attachment. One column so the pair is written
    -- and cleared atomically and a half-set row is not representable.
    answer_attachment jsonb
  );
  create index if not exists report_questions_submission_idx
    on public.report_questions (submission_id, created_at desc);
  create index if not exists report_questions_answer_token_idx
    on public.report_questions (answer_token);
  alter table public.report_questions enable row level security;
  drop policy if exists "staff+assigned read report questions" on public.report_questions;
  create policy "staff+assigned read report questions" on public.report_questions for select
    to authenticated using (
      public.is_staff(auth.uid()) or public.is_assigned(auth.uid(), submission_id)
    );
  grant select on public.report_questions to authenticated;
  grant all on public.report_questions to service_role;

  -- "Delivered by me": stamp the coverage when its report is sent to the writer.
  alter table public.coverages add column if not exists delivered_at timestamptz;
  alter table public.coverages add column if not exists delivered_by uuid references public.admins(id) on delete set null;

  -- Quality-control coverage flow: new statuses + review_note, migrate old data,
  -- writer sees only 'approved', and a trigger that stops readers approving their
  -- own work or editing a locked coverage. Full bodies in supabase/schema.sql.
  alter table public.coverages add column if not exists review_note text;
  alter table public.coverages drop constraint if exists coverages_status_check;
  update public.coverages set status = 'approved'  where status = 'completed' and delivered_at is not null;
  update public.coverages set status = 'submitted' where status = 'completed' and delivered_at is null;
  alter table public.coverages add constraint coverages_status_check
    check (status in ('in_progress','submitted','revision_requested','approved'));

  drop policy if exists "staff+assigned read, everyone reads completed" on public.coverages;
  drop policy if exists "staff+assigned read, everyone reads approved" on public.coverages;
  create policy "staff+assigned read, everyone reads approved" on public.coverages for select
    to authenticated using (
      public.is_staff(auth.uid()) or public.is_assigned(auth.uid(), submission_id) or status = 'approved');

  create or replace function public.enforce_coverage_reader_transitions()
  returns trigger language plpgsql security definer set search_path = public as $$
  begin
    if auth.uid() is null then return new; end if; -- service role (review API) trusted
    if tg_op = 'UPDATE' and old.status in ('submitted','approved') then
      raise exception 'COVERAGE_LOCKED' using errcode = 'check_violation';
    end if;
    if new.status not in ('in_progress','submitted') then
      raise exception 'COVERAGE_FORBIDDEN_STATUS' using errcode = 'check_violation';
    end if;
    new.delivered_at := case when tg_op = 'UPDATE' then old.delivered_at else null end;
    new.delivered_by := case when tg_op = 'UPDATE' then old.delivered_by else null end;
    new.review_note  := case when tg_op = 'UPDATE' then old.review_note  else null end;
    return new;
  end; $$;
  drop trigger if exists trg_coverage_reader_transitions on public.coverages;
  create trigger trg_coverage_reader_transitions
    before insert or update on public.coverages
    for each row execute function public.enforce_coverage_reader_transitions();

  -- Script files are per-assignment for readers: staff read any; a reader reads a
  -- script only if it's unassigned (preview before claiming) or assigned to them.
  create or replace function public.can_read_script(uid uuid, object_name text)
  returns boolean language sql stable security definer set search_path = public as $$
    select exists (
      select 1 from public.submissions s
      where s.file_path = object_name
        and (s.assigned_to is null or s.assigned_to = uid or s.co_reader_id = uid)
    );
  $$;
  drop policy if exists "admins can read scripts" on storage.objects;
  drop policy if exists "staff read all scripts, readers read unassigned or their own" on storage.objects;
  create policy "staff read all scripts, readers read unassigned or their own"
    on storage.objects for select to authenticated
    using (
      bucket_id = 'scripts' and public.is_admin(auth.uid())
      and (public.is_staff(auth.uid()) or public.can_read_script(auth.uid(), name))
    );

  -- 2-hour assignment window: a reader may release a script they just claimed until
  -- the writer is told work started, after which the assignment is locked.
  alter table public.submissions
    add column if not exists assigned_at timestamptz,
    add column if not exists notice_email_id text,
    add column if not exists writer_notified_at timestamptz;

  create or replace function public.enforce_assignment_lock()
  returns trigger language plpgsql security definer set search_path = public as $$
  declare window_closed boolean;
  begin
    if new.assigned_to is not distinct from old.assigned_to then return new; end if;
    if auth.uid() is null then return new; end if; -- claim API (service role) is trusted
    if old.assigned_to is null and new.assigned_to is not null then
      raise exception 'ASSIGNMENT_VIA_API_ONLY' using errcode = 'check_violation';
    end if;
    -- 3 hours is the REAL window (readers are only TOLD 2h in the dashboard copy).
    window_closed := old.writer_notified_at is not null
      or (old.assigned_at is not null and now() >= old.assigned_at + interval '3 hours');
    if window_closed then
      raise exception 'ASSIGNMENT_LOCKED' using errcode = 'check_violation';
    end if;
    return new;
  end; $$;
  drop trigger if exists trg_assignment_lock on public.submissions;
  create trigger trg_assignment_lock
    before update on public.submissions
    for each row execute function public.enforce_assignment_lock();

  -- The one-active-assignment limit is NOT a DB trigger. It was one, was dropped,
  -- and is now enforced in /api/claim-script instead (safe because
  -- enforce_assignment_lock() already blocks client-side primary claims). Keep
  -- these drops: re-creating the trigger would double-enforce and break the
  -- co-reader path, which is intentionally ungated.
  drop trigger if exists trg_single_active_assignment on public.submissions;
  drop function if exists public.enforce_single_active_assignment();

  -- Writer's self-declared experience level (required on the submission form).
  -- MUST be applied before the code that writes it deploys, or every insert fails
  -- on an unknown column.
  alter table public.submissions add column if not exists writer_level text;

  -- Payment gate (payment before assignment). The column was first shipped as
  -- `payment_id`, so rename in place rather than growing a second empty column.
  do $$
  begin
    if exists (select 1 from information_schema.columns
               where table_schema='public' and table_name='submissions' and column_name='payment_id') then
      alter table public.submissions rename column payment_id to payment_invoice_id;
    end if;
  end $$;
  alter index if exists public.submissions_payment_id_idx
    rename to submissions_payment_invoice_id_idx;
  alter table public.submissions
    add column if not exists payment_invoice_id text,
    add column if not exists payment_url text,
    add column if not exists payment_amount int,
    add column if not exists paid_at timestamptz,
    -- Refunds: stamped on every refund; `refunded` status only when unclaimed.
    add column if not exists refunded_at timestamptz,
    -- Claims the paid emails, so exactly one delivery ever sends them.
    add column if not exists confirmation_sent_at timestamptz;
  create index if not exists submissions_payment_invoice_id_idx
    on public.submissions (payment_invoice_id);
  -- Pre-gate rows are grandfathered into the pool; new rows start behind the gate.
  update public.submissions set status = 'unassigned' where status = 'new';
  alter table public.submissions alter column status set default 'pending_payment';

  -- Lead Reader role: a READER with one extra power (quality review). Deliberately
  -- NOT added to is_staff() — every staff-gated policy must keep excluding it.
  alter table public.admins drop constraint if exists admins_role_check;
  alter table public.admins add constraint admins_role_check
    check (role in ('admin','super_admin','lead_reader','senior_reader','junior_reader'));

  create or replace function public.is_lead_reader(uid uuid)
  returns boolean language sql security definer stable set search_path = public as $$
    select exists (select 1 from public.admins where id = uid and role = 'lead_reader');
  $$;

  -- The whole Lead security boundary: read access to a coverage (and its script
  -- file) opens only while that coverage is 'submitted' — i.e. actually awaiting
  -- review — and never for the lead's own assignment.
  create or replace function public.can_qa_review(uid uuid, sub_id uuid)
  returns boolean language sql security definer stable set search_path = public as $$
    select public.is_lead_reader(uid)
       and not public.is_assigned(uid, sub_id)
       and exists (select 1 from public.coverages
                   where submission_id = sub_id and status = 'submitted');
  $$;

  drop policy if exists "staff+assigned read, everyone reads approved" on public.coverages;
  create policy "staff+assigned read, everyone reads approved" on public.coverages for select
    to authenticated using (
      public.is_staff(auth.uid())
      or public.is_assigned(auth.uid(), submission_id)
      or public.can_qa_review(auth.uid(), submission_id)
      or status = 'approved');

  create or replace function public.can_read_script(uid uuid, object_name text)
  returns boolean language sql stable security definer set search_path = public as $$
    select exists (
      select 1 from public.submissions s
      where s.file_path = object_name
        and (s.assigned_to is null or s.assigned_to = uid or s.co_reader_id = uid
             or public.can_qa_review(uid, s.id))
    );
  $$;

  -- Per-point review notes: { "<evaluation point>": "<note>" }. Written ONLY by
  -- /api/review-coverage (service role) with a revision request, and cleared on
  -- approval — the reviewer can't write the row themselves (RLS restricts
  -- coverage writes to the assigned reader).
  alter table public.coverages add column if not exists review_comments jsonb;

  -- Pin it in the reader trigger exactly like review_note, or the reader could
  -- blank the reviewer's notes when they resubmit the revised coverage.
  create or replace function public.enforce_coverage_reader_transitions()
  returns trigger language plpgsql security definer set search_path = public as $$
  begin
    if auth.uid() is null then return new; end if; -- service role (review API) trusted
    if tg_op = 'UPDATE' and old.status in ('submitted','approved') then
      raise exception 'COVERAGE_LOCKED' using errcode = 'check_violation';
    end if;
    if new.status not in ('in_progress','submitted') then
      raise exception 'COVERAGE_FORBIDDEN_STATUS' using errcode = 'check_violation';
    end if;
    new.delivered_at := case when tg_op = 'UPDATE' then old.delivered_at else null end;
    new.delivered_by := case when tg_op = 'UPDATE' then old.delivered_by else null end;
    new.review_note  := case when tg_op = 'UPDATE' then old.review_note  else null end;
    new.review_comments := case when tg_op = 'UPDATE' then old.review_comments else null end;
    return new;
  end; $$;
  ```
  ⚠️ **Run this WITH the deploy, not before it.** The currently-deployed
  `api/submissions.js` inserts `status: 'new'` explicitly, so the new default never
  applies to it; the one-time `new → unassigned` backfill above has already passed by
  then, and every submission taken on the old code after the migration would sit at
  `'new'` forever — invisible to the pool and unclaimable (`claim-script` requires
  `unassigned`), with no error anywhere. There is no status check constraint on
  `submissions` to catch it. Apply the SQL, then push, in that order and close together.
- **Payment gate and writer level are DEPLOYED** (2026-08-04, `main` at `1fddb9d`).
  Moyasar onboarding was approved the same morning; live key and live webhook
  `8353cb62-d412-4120-b6be-0cfcae7b863e` (→ `https://sceneone.info/api/payment-webhook`)
  are registered, `MOYASAR_SECRET_KEY` + `MOYASAR_WEBHOOK_SECRET` are set at
  **Production** scope, both migrations are applied, and the post-push backfill has
  been run. Post-deploy checks: the webhook route answers **401** to a bad token —
  which also proves the Production env vars are visible, since a missing one returns
  500 — and `/submit`, `/payment-status`, `/` all serve 200.
- **The payment gate is fully proven on live Moyasar (2026-08-04/05).** A real card
  payment moved `pending_payment → paid → unassigned` with `paid_at` and
  `confirmation_sent_at` stamped and both emails delivered; a full refund the next day
  moved it to terminal `refunded` with `refunded_at` stamped and the staff alert
  delivered. The **one branch still unexercised** is a refund on a script a reader has
  already claimed — see Current TODOs.
- **Testing with a smaller amount, without touching `PRICES`.** Editing the price
  constants would mis-charge any real writer who submits during the window. Instead:
  submit normally, create a 1 SAR invoice by hand
  (`POST /v1/invoices` with `callback_url` set to the production `/payment-status`),
  then repoint the row — **both** `payment_invoice_id` and `payment_amount`, or the
  webhook's amount guard rejects the payment as a mismatch. Everything downstream then
  runs exactly as it would for a real writer.
- **Deploy-day lesson: three stacked env-var faults, each masking the next** (all on
  2026-08-04, all surfaced from Vercel's runtime **Logs**, none guessable from the
  writer-facing error): (1) the Production `MOYASAR_SECRET_KEY` held a key that had
  since been regenerated — every regeneration invalidates the last, so **regenerate
  once and update Vercel immediately**; (2) a remove-then-add landed the variable on
  the wrong scope, so it was absent entirely (`MOYASAR_SECRET_KEY is not configured`
  rather than a 401 — the two errors distinguish *missing* from *wrong*); (3) the
  pasted value didn't match what worked in curl. Transfer with
  `printf '%s' 'KEY' | pbcopy` and paste, never retype. **Every fix needs a redeploy**
  — env vars are baked in at build time. Symptom throughout: the submission form
  returns `تعذّر بدء عملية الدفع` and inserts an orphan `pending_payment` row.
- **The sandbox is retired.** Webhook `356c6eea` (→ preview) was deleted when the live
  one was created, because the registry is account-wide (see above) and leaving it
  registered would have sent real payment events to a preview sitting behind Vercel
  Authentication. To test in the preview again: turn Vercel Authentication off, delete
  the production webhook, create one pointing at the branch alias — and put it back
  afterwards. Never leave both registered.
- **What the sandbox run actually proved (2026-07-28).** Two test submissions paid with
  `4111 1111 1111 1111` on the preview: invoice created and `payment_invoice_id` /
  `payment_amount` stored; Moyasar delivered `payment_paid` unaided; the row moved
  `pending_payment → paid → unassigned`; `paid_at` and `confirmation_sent_at` stamped;
  **both** emails (writer confirmation + team notification) arrived. Test 1 needed a hand
  replay because its build predated the env fixes — test 2 ran untouched, which is the
  run that proves delivery and the registered secret. **Still unexercised:** refunds,
  every `unreconciled` branch, and anything on the live Moyasar environment.
- Before deploying to production: (1) ~~run the payment-gate SQL~~ **done 2026-07-28**;
  (2) check that `MOYASAR_SECRET_KEY` and the registered webhook are in the **same**
  Moyasar environment; (3) ~~rotate `MOYASAR_WEBHOOK_SECRET`~~ — **done for test on
  2026-07-28**, still owed for live. Note the **test secret key was regenerated on
  2026-07-28**, which invalidated the previous one.
- **Moyasar TEST mode works today — onboarding gates LIVE only.** An earlier note here
  claimed the business bank account also gated the test environment; that was wrong and
  it held the sandbox up. Verified 2026-07-28 by creating a test invoice from the
  terminal with the `sk_test_` key (`POST /v1/invoices`, 1 SAR) — it came back
  `status: initiated` with a real `checkout.moyasar.com` URL. Test webhook management
  with the same key had already been working, which was the clue. So the sandbox can be
  exercised now; the bank account is only needed for `sk_live_` and settlement.
- **The test webhook points at PRODUCTION, which is wrong for sandbox testing.** Webhook
  `47fa5798-…` POSTs to `https://sceneone.info/api/payment-webhook`, but the `sk_test_`
  key and `MOYASAR_WEBHOOK_SECRET` are **Preview**-scoped and production still runs the
  pre-gate code — that route 404s there, and a preview never sees the delivery. Before
  the sandbox run: push the gate to a **non-`main` branch** (main deploys to production),
  take the branch's stable preview alias, then **delete and recreate** the test webhook
  against `<preview-url>/api/payment-webhook` — the API has no update endpoint. Also set
  **`SITE_URL` in Preview scope** to that URL: it defaults to `https://sceneone.info`
  (`api/submissions.js`), so the Moyasar `callback_url` would otherwise bounce test
  payers to production's non-existent `/payment-status`. Check `SUPABASE_URL`,
  `SUPABASE_SERVICE_ROLE_KEY` and `RESEND_API_KEY` are Preview-scoped too.
- **The sandbox run needs the payment SQL, and there is only ONE Supabase project** — so
  migrating for the preview migrates production. **Chosen 2026-07-28: accept that, and
  hold the `main` push until the bank account is ready.** Applying the SQL early is safe
  for the live code, verified rather than assumed: the deployed `/api/claim-script`
  gates on **`assigned_to`** (null = claimable) and never reads `submissions.status`,
  and the deployed `admin.js` status checks are all against `coverages.status`. So
  `submissions.status` is **inert in production today** — the new columns and the
  rename are unused there, the backfill is a no-op for behaviour, and the new
  `pending_payment` default never applies because the old code inserts `'new'`
  explicitly.
- **THEREFORE, at push time: re-run the backfill AFTER pushing `main`.**
  ```sql
  update public.submissions set status = 'unassigned' where status = 'new';
  ```
  Every submission taken during the waiting window lands at `'new'`, and the push is the
  moment `'new'` stops being understood — that is when those rows go invisible and
  unclaimable, not before. The line is idempotent, and running it *after* the push is
  what matters: run it before and anything arriving in between is missed.
- **Sandbox test data lands in the production database.** The preview writes real rows
  into the live Supabase project, and once paid in test mode they enter the reader pool
  where readers can claim them. Use obviously-fake titles, run it outside reading hours,
  and delete the rows afterwards.
- **Repeat the whole Moyasar setup for live at deploy time.** Everything done so far is
  test-only: (a) regenerate the live secret key, store it in a password manager, and add
  `MOYASAR_SECRET_KEY` scoped to **Production**; (b) list live webhooks — none has ever
  been confirmed to exist; (c) create one (or delete + recreate, there being no update
  endpoint) with a fresh `shared_secret` and
  `events: ["payment_paid","payment_refunded"]`; (d) set that secret as
  `MOYASAR_WEBHOOK_SECRET` scoped to **Production**. The commands are under Deployment &
  Environment.
- ~~Register `payment_refunded` on the Moyasar webhook~~ — **done for test on
  2026-07-28**, as part of the secret rotation (see Deployment & Environment). Still owed
  for live.
- **Verify the payment column against real rows** — it was built against injected sample
  data (the dashboard needs Supabase auth, which the local preview can't run), so the
  badge logic is only proven on the deploy.
- ~~**Upload the Scene One logo in the Moyasar dashboard**~~ — **done 2026-09-01**,
  with the new brand logo. The hosted checkout had shown a grey "company logo"
  placeholder since 2026-07-28 (`logo_url: .../default-logo.png`); it is the one
  screen in the paid flow we don't style, reached straight from a fully branded
  form, so an unbranded page there reads as a redirect to the wrong site. Kept
  here as the record that it is a **dashboard setting, no code**, configured
  **separately for the test and live environments** exactly like keys and
  webhooks — so a future rebrand has to be done twice again.
  ⚠️ **`MOYASAR_LOGO_URL` can silently override the dashboard.** When that Vercel
  variable is non-blank, `lib/moyasar.js` puts it on every invoice as `logo_url`,
  which takes precedence over the dashboard's company logo. If it is still set and
  still points at a pre-rebrand asset, the checkout keeps showing the OLD logo no
  matter what the dashboard says. It is optional and may well be unset — but check
  it, and if it is set, repoint it at
  `https://sceneone.info/assets/scene-one-email-logo.png` — a PNG, because a
  payment provider is not a place to bet on SVG support, and that file is already
  the black lockup on a white plate, which suits a light checkout page. Never blank it to an empty
  string in place: an empty `logo_url` is a malformed URI that Moyasar rejects,
  taking the whole checkout down. Delete the variable instead.
- **Confirm the production domain** — report-email links use `https://sceneone.info`
  (`SITE_URL` in `api/review-coverage.js`); update if the live domain differs.
- **Verify on the deploy** (can't run locally): send a report → open the link on
  iPhone/Safari (Arabic, logo, dark banner) → Save-as-PDF; confirm the email renders
  in a real inbox; check the Pages column, film-type deadlines, Manage-admins IP
  flags, and the "Delivered by me" tab after a real send.
- **Optional:** host a dark clapperboard PNG for the email logo (currently a wordmark);
  tune `IP_FLAG_THRESHOLD` once real login data accumulates.

---

## Future Development Roadmap

- **Payment gating** for submissions (schema comments already anticipate restricting
  access to paid submissions).
- Optional server-generated PDF export (e.g. headless Chrome) if writers want a file
  without using their browser's Save-as-PDF from the hosted report page.

---

## Known Limitations

- PDF page count works for **PDF only** (via pdf.js CDN); other formats store no page
  count and fall back to the writer's manual duration.
- `/api` serverless functions and Supabase Auth **do not run in the local preview** —
  the dashboard/report can only be exercised end-to-end on the deployed site.
- Report delivery emails a **tokenized link** to the hosted `report.html`; the writer
  Saves-as-PDF from their browser. There is no server-generated PDF attachment (Arabic
  can't be reliably rasterised client-side).
- **A refund on an already-claimed script is resolved manually** — by design. The
  webhook stamps `refunded_at` and emails staff, but never touches the assignment, so
  someone has to decide whether the reader keeps going. Refunds on *unclaimed* scripts
  are fully automatic.
- **Partial refunds are treated as full ones.** The handler acts on Moyasar's
  `refunded` payment status; the alert email reports the actual refunded amount, but a
  partially-refunded unclaimed script is still pulled from the pool outright.
- The payment gate cannot be exercised locally at all — it needs the deployed
  functions **and** a real Moyasar environment on both ends.

---

## API Structure

All handlers are plain `module.exports = async (req, res) => {...}`, use native
`fetch`, verify the caller's Supabase bearer token, and use the service-role key for
privileged reads/writes.
- **`POST /api/submissions`** — validates + inserts a submission as
  `pending_payment` (service role), creates the Moyasar invoice, stores
  `payment_invoice_id`/`payment_url`/`payment_amount`, and returns `paymentUrl` for
  the browser to redirect to, and emails the writer that same link as a fallback.
  Sends **no confirmation** — see the payment gate in Business Rules.
- **`POST /api/payment-webhook`** — **public**, called by Moyasar (the shared
  `MOYASAR_WEBHOOK_SECRET` is the auth). Re-reads the payment from Moyasar's API
  before trusting anything, then `pending_payment` → `paid` → `unassigned` and sends
  the writer confirmation + team alert. Also handles **`payment_refunded`**: unclaimed
  scripts are pulled to the terminal status `refunded`, claimed ones keep their
  assignment, and either way `refunded_at` is stamped and staff are alerted. Idempotent;
  ignores every other event with a 200 so Moyasar stops retrying. The **only** path
  that may mark a submission paid or refunded.
- **`POST /api/claim-script`** — signed-in reader/staff; `action: "claim"` requires
  status `unassigned` (the payment gate), assigns the caller, sets `in_review`, stamps
  `assigned_at`, and schedules the writer's "work started" email (+3h, Resend
  `scheduled_at`); `action: "release"` (assignee, window still open) cancels that
  email, frees the script and returns it to `unassigned`; `action: "reassign"`
  (**staff only**) hands it to another reader without re-notifying. The only path that
  may claim — a client-side claim is rejected by the DB trigger.
- **`POST /api/review-coverage`** — **staff-only** (admin/super_admin); `action:
  "approve"` sets the coverage `approved`, stamps delivery, and emails the writer the
  tokenized report link; `action: "request_revision"` (with a required `note`) sets it
  `revision_requested`. The only path that can approve — readers can't reach it.
- **`GET /api/report?t=<report_token>`** — **public** (the token is the auth); returns
  the report-safe fields (no email/file) of a submission with an *approved* coverage.
- **`GET /api/report-pdf?t=<report_token>`** — **public**, same token gate; renders the
  live report page to a real PDF with headless Chrome (`@sparticuz/chromium` +
  `puppeteer-core`) and returns it as a download. Needs the `vercel.json`
  `includeFiles` glob, `engines.node` = 20, and `AWS_LAMBDA_JS_RUNTIME=nodejs20.x` set
  before the require — see the comment atop `api/report-pdf.js`.
- **`/api/questions`** — **public** (tokens are the auth); the whole post-delivery
  Q&A. Four behaviours in **one function** — see the function-count note below.
  The reply attachment's DOWNLOAD is not here: it is `/api/report?t=<report_token>
  &file=answer&q=<question id>`, which reuses that function's token gate and its
  already-hardened streaming path, and keeps the reader's `answer_token` out of
  the writer's hands. Adding it there is also why this feature cost **no new
  Vercel function** (still 11 of 12).
  - `GET ?q=<answer_token>` — the thread for the reader's reply page. Returns the
    title only, never the writer's email.
  - `POST { t: <report_token>, question }` — the writer asks. Same gate as
    `/api/report` (approved coverage only), capped at 10 per submission. Inserts a
    `report_questions` row and emails the assigned reader (+ co-reader, + the Scene
    One inbox) a link to `/answer?q=<answer_token>`.
  - `POST { q: <answer_token>, answer, attachment? }` — the reader replies.
    **One-shot**: the PATCH is conditioned on `answer=is.null`, so a double-submit
    or a forwarded link can't overwrite a sent reply or email the writer twice.
    Emails the answer to the writer (cc the Scene One inbox).
  - `POST { q: <answer_token>, upload: {name, size, type} }` — mints a **signed
    upload URL** for a reply attachment (2026-09-10). `answer.html` has no
    Supabase session, so it cannot satisfy the `attachments` bucket's admin-only
    RLS; and a 10MB body would not survive Vercel's 4.5MB request limit. The
    service role signs, the browser PUTs straight to Storage, the file never
    passes through a function. The path is ours and namespaced
    `questions/<question id>/`; at send time the path is re-checked to be one
    minted for THAT question and the object is confirmed to exist, so a reply
    cannot claim another's file or promise a download that 404s.
  - The POST branch is chosen by which token is present; sending both is a 400
    rather than a guess.
- **`POST /api/log-access`** — any signed-in admin/reader; records their dashboard
  visit with the **server-read client IP** (`x-forwarded-for`) to `access_log`.
  Fire-and-forget from the client on sign-in; never blocks the UI.
- **`POST|DELETE /api/admin/admins`** — super-admin only; create/delete admin accounts
  (creates the auth user + `admins` row).
- **`/api/registrations`** — interest/registration intake.

---

## Authentication & Authorization

- **Supabase Auth** (email/password). Client uses the anon key + session; the browser
  sends `Authorization: Bearer <access_token>` to protected API routes.
- Server verifies the token via `/auth/v1/user`, then checks the `admins` table for
  role. Authorization is **always** re-checked server-side (never trust the frontend).
- Admin pages/routes are role-gated; RLS enforces row access at the DB layer too.
- **Password reset (self-service, added 2026-08-04).** "Forgot your password?" under the
  sign-in button calls `resetPasswordForEmail` with the email already typed in the form
  (no second prompt), `redirectTo: <origin>/admin`. The reply is **identical whether or
  not the address has an account** — a different message would let anyone enumerate who
  holds a reader account. Supabase mails a link back to `admin.html` carrying a recovery
  token; supabase-js exchanges it for a **real session**, which is why `boot()` checks
  for recovery **before** deciding what to render: otherwise the link would silently
  sign the reader in and never offer them a password, defeating the email. Recovery is
  detected two ways — the `type=recovery` marker read off `location.hash` at script
  start (supabase-js consumes the hash once it exchanges the token) and the
  `PASSWORD_RECOVERY` auth event. A recovery URL with no valid session means an expired
  or already-used link, and says so rather than showing a form that cannot work. On
  success the existing session carries straight into the dashboard — no second sign-in
  with the password just chosen.
- **Two Supabase dashboard settings this depends on — both were wrong, and together
  they meant no reader could ever reset a password. Fixed 2026-08-04.**
  1. **Authentication → URL Configuration.** Site URL must be `https://sceneone.info`,
     with `https://sceneone.info/**` in the Redirect URLs allow-list. It sat on the
     default `http://localhost:3000`, so **every auth email was dead on arrival** —
     recovery, invite and confirmation links all build from that setting. That is how
     a reader got a recovery link pointing at localhost.
  2. **Authentication → Emails → SMTP Settings** (NOT Project Settings, and not under
     Add-ons). Supabase's built-in mailer **only delivers to members of the Supabase
     project** and is capped at ~2/hour — so a reader who isn't in the Supabase org
     never receives anything, with no bounce and no error anywhere. Now on **Resend
     SMTP**: `smtp.resend.com:465`, username `resend`, password = a Resend API key
     (a separate key from the one in Vercel, so rotating either doesn't silently break
     the other), sender `no-reply@sceneone.info`. Custom SMTP also raises the cap to
     30/hour, adjustable under Authentication → Rate Limits.
  **If an invited reader ever says they got no email, check these two first** — the
  symptom is silence, not an error.

---

## Storage Structure

- Private Supabase Storage bucket **`scripts`**. The browser uploads the file directly
  to a validated object path, then POSTs the path to `/api/submissions`.
- Object path format: `<digits>-<base36>/<sanitized-filename>` (enforced server-side).
- Reads use short-lived signed URLs. Allowed extensions: pdf, fdx, fountain, docx, txt.
  Max size 25 MiB.
- Private bucket **`attachments`** holds Scene One's own material for the writer,
  never the writer's IP. Two prefixes, same bucket:
  - `<submission id>/…` — the resource a reader attaches to a COVERAGE.
  - `questions/<question id>/…` — a file attached to a REPLY (2026-09-10).
  Neither side touches the bucket directly: the reader uploads through a signed
  upload URL minted by `/api/questions`, and the writer's download is streamed by
  `/api/report` against their report token. That is why the reply attachment
  needed no new storage policy.

---

## Deployment & Environment

- **Vercel**, `vercel.json` sets `cleanUrls` (so `/admin` serves `admin.html`, etc.).
  **The `.html` form still resolves, but via a 308 redirect** — so linking it costs
  every visitor an extra round trip. Every internal link was converted on 2026-08-07;
  see the rule under Coding Standards.
- **⚠️ THE 12-FUNCTION CAP IS A *HOBBY* LIMIT, AND THE TEAM IS NOW ON PRO.**
  Observed 2026-10-20: the **SceneOne** Vercel team displays **Pro**. Pro's function
  allowance is far higher than 12, so the hard cap described below **probably no
  longer binds** — but this was read off the dashboard sidebar, not from billing, and
  nobody has tested it by adding a thirteenth function. **Check Vercel → Settings →
  Billing before relying on either answer.** Everything from here to the end of this
  bullet is the Hobby-era rule, kept because it explains why several handlers are
  shaped the way they are:
  Every `.js` file under `/api` is one function — **the count, not the traffic, is what
  fails the build**, with `No more than 12 Serverless Functions can be added to a
  Deployment on the Hobby plan`. The project sits at **11** (2026-08-08), so there was
  **one slot left**.
  **Even with the cap lifted, do not go and split the folded handlers back apart.**
  `api/questions.js` and the booth game's single handler are coherent units — they
  share their auth, their token checks and their data access — and splitting them
  would mean several copies of that and several places for it to drift. The cap forced
  a shape that turned out to be the right one; keep it on its merits.
  Adding a feature that needs several endpoints means **folding them into one
  handler** that branches on method/payload, the way `api/questions.js` carries the
  whole writer↔reader Q&A (GET thread + POST ask + POST answer). This bit once: the
  Q&A shipped as three files, hit 13, and failed the production build. Check
  `find api -name '*.js' | wc -l` before adding to `/api`.
- **Env vars (Vercel project settings):** `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`,
  `RESEND_API_KEY`, `MOYASAR_SECRET_KEY`, `MOYASAR_WEBHOOK_SECRET`, **`CRON_SECRET`**
  (Vercel Cron sends it as `Authorization: Bearer`; `/api/send-notices` fails closed
  without it — an open endpoint there would let anyone force notices out early and
  close writers' refund windows). Resend sender
  domain `sceneone.info` is verified; notifications go to `sceneone.info@gmail.com`.
- **Moyasar keys are per-environment, but the WEBHOOK REGISTRY IS ACCOUNT-WIDE.**
  Verified 2026-08-04: a `sk_live_` key listed webhook `356c6eea`, which had been
  created with the `sk_test_` key. An earlier note here claimed test and live keep
  separate webhooks — that was wrong and it is a dangerous thing to get wrong. It
  means **every registered webhook receives events from both environments**, so a
  webhook pointing at a preview URL will be sent real, live payment notifications.
  Distinguish them by the `live` boolean in the webhook payload, not by which
  webhook received it. **Re-confirmed 2026-08-10**, more directly: the Live and Test
  dashboard views list the *same single webhook* — identical URL and identical
  `created_at`, both "Showing 1 of 1". **The Live/Test toggle does not filter
  webhooks at all**; it only filters the data views (Invoices, Payments,
  Settlements). So it makes no difference which toggle position you are in when you
  add one. The webhook for production is registered at
  `https://sceneone.info/api/payment-webhook` (POST) and its Secret Token must equal
  `MOYASAR_WEBHOOK_SECRET` exactly, or every delivery 401s.
- **Cross-environment deliveries are handled in code, so BOTH webhooks may safely be
  registered at once** (added 2026-08-10, replacing the old "only one webhook at a
  time" rule — that rule pre-dated production taking real money, and following it now
  would mean *deleting the production webhook to run a sandbox test*, which strands
  every real payment made during the test window).
  `api/payment-webhook.js` compares the re-fetched `payment.live` against what its own
  `MOYASAR_SECRET_KEY` implies (`sk_live_` prefix) and returns **200
  `ignored: wrong_environment`** on a mismatch — 200 rather than an error so Moyasar
  stops retrying; a wrong-environment event is not a failure, it is simply not ours.
  **Why this is more than log hygiene:** production and preview share ONE Supabase. If
  production could read a test payment it would match the invoice, mark the submission
  paid, release it to the pool and email the REAL readers — and `READER_NOTICE_TEST_TO`
  is Preview-scoped, so it would not protect them. Guarded with `typeof` so an absent
  `live` flag never blocks a genuine payment (**fails open**). **Exercised for real on
  2026-08-11:** production received the sandbox payment event alongside the preview and
  ignored it, so both webhooks could stay registered throughout and real payments were
  never at risk.
- **`MOYASAR_SECRET_KEY` is split by Vercel environment** (set 2026-07-28): **Preview**
  holds the `sk_test_` key, **Production** holds `sk_live_`. A test key scoped to
  Production would point live checkouts at test Moyasar, where no real money moves. The
  split is also the only realistic way to exercise the payment gate at all, since it
  can't run locally: deploy a preview and it talks to test Moyasar end to end.
  **Production key CONFIRMED LIVE 2026-08-10** (launch day). It was set 2026-08-04 and
  could not be read back to check (Sensitive vars are write-only in Vercel — both the
  dashboard and `vercel env pull` return the literal `[SENSITIVE]`). Verified
  **behaviourally instead**: submitted a script through production `/submit`, stopped at
  checkout without paying, and the invoice (`4af117e67cec`, SAR 1,200, description
  `Scene One coverage — …`) appeared in Moyasar's **Live** invoice list. A `sk_test_`
  key cannot create a Live invoice, so that is conclusive. **Re-use this check after any
  key rotation** — it is the only way to confirm a Sensitive key's environment, and the
  failure it catches is silent: with a test key everything looks normal end to end
  (checkout, webhook, emails) while no money ever arrives.
- **Test-environment webhook** (recreated 2026-07-28): id
  `356c6eea-128f-40b8-8608-ba96a3953bbe`, POST to
  `https://sceneone-site-git-payment-gate-scene-one.vercel.app/api/payment-webhook`,
  events `payment_paid` + `payment_refunded`. Its `shared_secret` is in Vercel as
  `MOYASAR_WEBHOOK_SECRET`, **Preview** scope. It replaced `47fa5798-…`, which pointed
  at **production** — wrong for a sandbox run, since the test key is Preview-scoped and
  production still runs the pre-gate code. Before it, `7901eb37-…` (all 16 events,
  screenshot-exposed secret).
- **LIVE webhook CONFIRMED 2026-08-10** (launch day), replacing the earlier "whether
  live has a webhook at all is still unknown". Moyasar → Settings → Webhooks with the
  **Live Environment** toggle ON shows **exactly one** (`Showing 1 of 1`): POST to
  `https://sceneone.info/api/payment-webhook`, events `payment_paid` +
  `payment_refunded`, created 2026-08-04 — the same day `MOYASAR_WEBHOOK_SECRET` was
  added at Production scope, which is why deliveries authenticate rather than 401. The
  old preview-alias webhook is gone from the Live list. **This is the single most
  destructive thing to get wrong:** pointed anywhere else, a writer pays, sees "تم
  استلام الدفع", and nothing else ever happens — no confirmation, and not even an
  `unreconciled` alert, because the function never runs. Nothing sweeps stuck
  `pending_payment` rows, so it is invisible on both sides. Re-check after any change.
- **The sandbox rig (validated end to end 2026-07-28).** Branch `payment-gate` → Vercel
  **Preview**, reached at the stable branch alias
  `sceneone-site-git-payment-gate-scene-one.vercel.app` (pattern:
  `<project>-git-<branch>-<team>`). Use the alias, never the per-deploy hash URL — the
  hash changes on every push and would break the registered webhook. Three things have
  to be true for a sandbox run, and all three bit us in order:
  1. **Vercel Authentication OFF.** Standard Protection 302s every request to
     `vercel.com/sso-api`, so Moyasar's POST never reaches the function. Settings →
     Deployment Protection → the **Require Log In** toggle (none of the dropdown options
     make previews public). **Turn it back ON after testing** — with it off, the public
     preview `/submit` writes into the *production* database.
  2. **`SITE_URL` set at Preview scope** to the alias. It does not exist otherwise and
     the code falls back to `https://sceneone.info`, so `callback_url` sends test payers
     to production's non-existent `/payment-status`. Confirmed by reading `callback_url`
     back off the created invoice.
  3. **`MOYASAR_WEBHOOK_SECRET` must match, and a redeploy must finish before paying.**
     Env vars are baked in at build time, so a payment made against a build that predates
     the change hits the old secret and 401s. Editing a **Sensitive** var did not take —
     remove the entry and add it fresh. Copy with `printf '%s' "$SECRET" | pbcopy` so no
     trailing newline sneaks in; the compare is `timingSafeEqual` and length-checks first.
  Redeploy via `git commit --allow-empty && git push` on the branch — the dashboard's
  Redeploy dialog offers the deployments of whichever branch you opened it from, which is
  `main` by default and silently gives you a preview of the pre-gate code.
- **Re-validated end to end 2026-08-11**, this time with production live and taking real
  money. Full run: preview `/submit` → test card → webhook → `paid` → `unassigned` →
  all four emails. Additions and corrections from that run:
  - **`payment-gate` is now just a pointer, fast-forwarded from `main` per run.** Do NOT
    roll it back to the "known good" July commit: you would be testing code that is not
    in production, and `READER_NOTICE_TEST_TO` would not exist, so the broadcast would
    hit every real reader. Fast-forward, run, done.
  - **Register BOTH webhooks — never re-point the production one.** The old "one webhook
    at a time" rule is obsolete (see the account-wide entry above); deleting the live
    webhook to run a sandbox strands every real payment made during the window.
  - **`READER_NOTICE_TEST_TO` at Preview scope is mandatory**, or the sandbox payment
    emails every real reader about a fake script.
  - **`vercel ls` after pushing — pushed is not deployed.** A push to `main` produced no
    Production build at all: `payment-gate` pointed at the identical SHA and had already
    built as a Preview, and Vercel appears to have de-duplicated. Production silently
    stayed on the previous commit. Caught by checking what production was actually
    serving, fixed with an empty commit. **Always verify the deployment, not the push.**
  - **The protection toggle has a separate Save button**, and the browser will lie to you
    about whether it took (you are logged into Vercel, so the preview loads either way).
    Verify from outside:
    `curl -s -o /dev/null -w "%{http_code}\n" https://sceneone-site-git-payment-gate-scene-one.vercel.app/`
    — **200** = off, **302** = on.
  - **Deployment Protection Exceptions** would be the clean fix (exempt just the preview
    alias, leave everything else protected) but it is **Pro + $150/month**. Password
    Protection does not help — Moyasar cannot type a password either. The OPTIONS
    allowlist is irrelevant; the webhook is a POST.
- **Replaying a webhook by hand** (the fastest way to isolate handler bugs from delivery
  bugs — the endpoint re-reads the payment from Moyasar, so a hand-made POST is
  equivalent to a real one):
  ```bash
  curl -s -X POST "$PREVIEW/api/payment-webhook" -H 'Content-Type: application/json' \
    -d "{\"type\":\"payment_paid\",\"secret_token\":\"$WH_SECRET\",\"data\":{\"id\":\"$PAYMENT_ID\"}}"
  ```
  Get `$PAYMENT_ID` from `GET /v1/invoices/<invoice_id>` → `payments[0].id` (**not** the
  invoice id). A replay proves the handler; it does **not** prove Moyasar's own delivery
  or that the registered `shared_secret` matches — only an untouched payment does that.
- **Inspecting webhooks from the terminal.** `export MOYASAR_SECRET_KEY='sk_...'` (leading
  space keeps it out of `~/.zsh_history`), then
  `curl -s https://api.moyasar.com/v1/webhooks -u "$MOYASAR_SECRET_KEY:"`. The API has
  **no update endpoint** — create, fetch, list, delete only — so changing a webhook's
  events *or* rotating its `shared_secret` means deleting and recreating it.
- **The dashboard's "Secret Key ID" is not the secret key.** It's a ~22-char identifier
  that stays visible forever; the real key is ~48 chars and shown **once**, at
  regeneration. Authenticating with the ID returns "You provided your secret key ID
  instead of the full secret key". Copying the masked field yields literal `*`
  characters, which fail the same way — `printf '%s' "$KEY" | grep -c '[^a-zA-Z0-9_]'`
  returns 0 for a clean value. Vercel can't help either: `MOYASAR_SECRET_KEY` is marked
  **Sensitive** there, meaning non-readable after creation. So a lost key is lost —
  regenerate and store it in a password manager immediately.
- `js/config.js` holds only client-safe values (Supabase URL, anon key, bucket name).
- Schema changes are applied manually in Supabase (not automated).
- **No secrets in the repo.** `.env*` is gitignored — commits are made with
  `git add -A`, so an un-ignored `.env` from `vercel env pull` would carry the Moyasar,
  Supabase and Resend keys into history, where rotating them is the only cleanup. Keys
  live in Vercel env vars and a password manager, nowhere else.

---

## Testing Strategy

- **Static/syntax:** `node --check` on changed JS before committing.
- **Manual/preview:** run the local dev server via the Browser pane (launch config
  name `sceneone`, port 4599) and verify visible behavior. Note: serverless functions
  and Supabase auth don't run locally, so login/dashboard/report often can't be fully
  exercised in the sandbox — verify layout/CSS/i18n locally and the server flows on the
  deploy.
- There is no automated test suite; rely on `node --check` + preview verification +
  careful self-review.

---

## Instructions for Future Claude Code Sessions

1. **Respect the buildless vanilla architecture** — no frameworks/bundlers/npm build.
2. **Only push when the user explicitly says "push it."** Verify first.
3. **Keep everything bilingual** via the i18n dictionaries; never hardcode one language
   in the UI, and mind RTL.
4. **Remember `coverage.html` and `report.html` are self-contained** (inline styles +
   own theme/lang script) — shared CSS changes there must be duplicated, not linked.
   The report markup itself lives in the shared `js/report-render.js`.
5. **Server is the source of truth** — validate/authorize in `/api`; never move
   privileged logic or the service-role key into the browser.
6. **For schema/Supabase changes**, hand the user exact SQL to run manually.
7. **The local preview can't run serverless functions or Supabase auth** — plan
   verification accordingly.
8. Match existing code style (ES5-ish browser JS), escape user content, and reuse
   existing helpers and CSS classes.
9. **Real money is live.** The payment gate takes real cards. Never test with `PRICES`
   edited — that mis-charges any writer who submits during the window. Test by
   submitting normally, creating a 1 SAR invoice by hand, then repointing the row's
   **`payment_invoice_id` AND `payment_amount`** (both, or the webhook's amount guard
   rejects it as a mismatch). See the note under Deployment & Environment.
10. **When CSS "doesn't apply", check source order before specificity.** Media queries
   at equal specificity lose to base rules that come later in the file. This has cost
   time twice.
11. **When something renders at the wrong size in the report or workspace**, suspect the
   two different page base font sizes (16px vs 21px) before anything else — see
   Important Design Decisions.
12. **Verify by measuring, not by eye.** The browser preview's screenshots capture at an
   inconsistent scale and its programmatic scrolling is throttled; `getBoundingClientRect`
   and `getComputedStyle` are reliable when a screenshot looks wrong. Also bust caches
   explicitly (`?v=` on the stylesheet, and on `background-image` URLs) — a stale CSS or
   image file has repeatedly looked like a broken change. **This bites `.js` too:** a
   stale `js/i18n.js` / `js/coverage.js` made correct edits look like they hadn't
   applied, twice on 2026-08-13. Confirm what the server actually holds with
   `fetch(src, {cache:'reload'})` before debugging code that is already right.
13. **`is_staff()` is the staff boundary — do not widen it.** `lead_reader` is a reader
   with one scoped extra power and must keep failing `is_staff`. If a lead needs to see
   something new, extend `can_qa_review()` (narrow, self-closing) or add a fresh
   predicate; adding the role to `is_staff` would silently hand them All submissions,
   Deliveries, the kanban, admin management and reassignment in one line.
14. **A reviewer cannot write the coverage row.** RLS restricts coverage writes to the
   assigned reader, and the row locks at `submitted`. Anything a reviewer needs to
   persist (approval, revision note, per-point notes) goes through
   `/api/review-coverage` on the service role — never by relaxing the policy.
15. **The client-side role checks are conveniences, not the gate.** `js/admin.js` and
   `js/coverage.js` decide what to *offer*; RLS and the API re-check independently and
   are what actually protect anything. Keep them mirrored, but never move a decision
   out of the server and into the browser.
