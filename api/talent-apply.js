// POST /api/talent-apply   — a public expression of interest in a project
// GET  /api/talent-apply?p=<slug> — the project + department list the form draws
//
// ONE function for both, deliberately. Every .js under /api is a serverless
// function and the project sits at 11; the Hobby cap is 12 and the Pro ceiling
// has never been tested here, so a feature gets one file and branches on the
// method — the shape api/questions.js already uses for the writer/reader Q&A.
//
// ⚠️ THIS IS THE ONLY PUBLIC WRITE PATH IN THE TALENT SYSTEM, and it is the
// only thing standing between the open internet and a table of people's phone
// numbers. Two rules hold it:
//   1. There is NO anon RLS policy on any talent table. Everything here runs on
//      the service role, so a forged request cannot reach the data by going
//      round this file to PostgREST.
//   2. The GET branch returns a project and a department list and nothing else
//      — never an applicant, never a count. A closed project returns 404 so a
//      stale link cannot be used to probe which projects exist.
//
// Required env: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
// Optional:     RESEND_API_KEY (no key = the notification is skipped, the
//               application is still saved — losing a notice must never lose
//               the applicant).

const crypto = require("crypto");
const { brandHeader, emailDocument } = require("../lib/email-brand");

const NOTIFY_TO = "sceneone.info@gmail.com";
const NOTIFY_FROM = "Scene One <no-reply@sceneone.info>";
const SITE_URL = process.env.SITE_URL || "https://sceneone.info";

const EXPERIENCE = ["professional", "independent", "beginner"];
const AVAILABILITY = ["soon", "depends", "later"];

// A form a human filled in cannot have been submitted this fast.
const MIN_FILL_MS = 4000;
// …and a token older than this is stale; a bot replaying one all day is not.
const MAX_FILL_MS = 6 * 60 * 60 * 1000;

function svc() {
  return { url: process.env.SUPABASE_URL, key: process.env.SUPABASE_SERVICE_ROLE_KEY };
}

async function sb(path, init) {
  const { url, key } = svc();
  const r = await fetch(url + "/rest/v1/" + path, Object.assign({}, init, {
    headers: Object.assign({
      apikey: key,
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    }, (init && init.headers) || {}),
  }));
  return r;
}

/* ---- the fill-time token -------------------------------------------------
   The form asks for a token on load and sends it back on submit; a submission
   faster than MIN_FILL_MS is refused. It is HMAC-SIGNED, so a bot cannot mint
   an old timestamp and skip the wait — an unsigned one would be worth nothing.
   Keyed on the service-role key: it is server-only and already required here,
   which beats a new env var that would fail silently if nobody set it (this
   project has lost a day to exactly that). The key is never sent anywhere; only
   the digest leaves. */
function signToken(ts) {
  const k = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  return ts + "." + crypto.createHmac("sha256", k).update(String(ts)).digest("hex").slice(0, 32);
}
function tokenAgeMs(tok) {
  const parts = String(tok || "").split(".");
  if (parts.length !== 2) return null;
  const ts = Number(parts[0]);
  if (!Number.isFinite(ts)) return null;
  const expect = signToken(ts);
  const a = Buffer.from(tok), b = Buffer.from(expect);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return Date.now() - ts;
}

/* Digits only, local form. 00966/+966/966 and a leading 0 all collapse to the
   same key, so one person is one profile however they typed it. */
function phoneKey(raw) {
  let d = String(raw || "").replace(/\D+/g, "");
  if (d.startsWith("00966")) d = d.slice(5);
  else if (d.startsWith("966")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  return d;
}

function clean(v, max) {
  return String(v == null ? "" : v).trim().replace(/\s+/g, " ").slice(0, max);
}
function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
// http/https only — the same rule the reader's reference link follows, for the
// same reason: this string is rendered as an href in the dashboard.
function safeUrl(v) {
  const s = String(v || "").trim();
  return /^https?:\/\/[^\s]+$/i.test(s) && s.length <= 500 ? s : "";
}

module.exports = async (req, res) => {
  const { url, key } = svc();
  if (!url || !key) {
    console.error("[talent] Supabase env vars are not configured");
    return res.status(500).json({ message: "الخادم غير مهيأ" });
  }

  /* ------------------------------- GET ---------------------------------- */
  if (req.method === "GET") {
    const slug = clean((req.query && req.query.p) || "", 80);
    if (!slug) return res.status(400).json({ message: "معرّف المشروع مطلوب" });

    const pr = await sb("talent_projects?slug=eq." + encodeURIComponent(slug) +
      "&is_open=is.true&select=id,slug,title_ar,title_en,kicker_ar,blurb_ar");
    const rows = pr.ok ? await pr.json() : [];
    // A closed or unknown project is the SAME answer: a link that has been
    // closed should not confirm it ever existed.
    if (!rows.length) return res.status(404).json({ message: "هذا الرابط غير متاح حاليًا" });

    const dp = await sb("talent_departments?active=is.true&select=id,stage,name_ar,name_en,sort&order=sort.asc");
    const departments = dp.ok ? await dp.json() : [];

    res.setHeader("Cache-Control", "public, max-age=60");
    return res.status(200).json({ project: rows[0], departments, token: signToken(Date.now()) });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ message: "Method not allowed" });
  }

  /* ------------------------------- POST --------------------------------- */
  const b = req.body || {};

  // Honeypot: a field positioned off-screen and hidden from assistive tech, so
  // only something filling every input reaches this. Answer 200 — telling a bot
  // it was caught just teaches it to try again.
  if (clean(b.company, 200)) {
    console.warn("[talent] honeypot tripped");
    return res.status(200).json({ ok: true });
  }

  const age = tokenAgeMs(b.token);
  if (age === null || age < MIN_FILL_MS || age > MAX_FILL_MS) {
    return res.status(400).json({ message: "يرجى إعادة تحميل الصفحة والمحاولة مرة أخرى" });
  }

  const slug = clean(b.p, 80);
  const fullName = clean(b.fullName, 120);
  const city = clean(b.city, 80);
  const phoneRaw = clean(b.phone, 40);
  const pKey = phoneKey(phoneRaw);
  const email = clean(b.email, 160).toLowerCase();
  const experience = EXPERIENCE.indexOf(b.experience) > -1 ? b.experience : "";
  const availability = AVAILABILITY.indexOf(b.availability) > -1 ? b.availability : "";
  const portfolio = safeUrl(b.portfolio);
  const intro = String(b.intro == null ? "" : b.intro).trim().slice(0, 2000);
  const depts = Array.isArray(b.departments)
    ? b.departments.filter((d) => typeof d === "string").map((d) => d.slice(0, 40)).slice(0, 20)
    : [];

  if (!fullName) return res.status(400).json({ message: "الاسم الكامل مطلوب" });
  if (!city) return res.status(400).json({ message: "المدينة مطلوبة" });
  if (pKey.length < 8 || pKey.length > 15) return res.status(400).json({ message: "رقم الجوال غير صحيح" });
  if (email && !isEmail(email)) return res.status(400).json({ message: "البريد الإلكتروني غير صحيح" });
  if (!depts.length) return res.status(400).json({ message: "اختر مجال اهتمام واحدًا على الأقل" });
  if (!experience) return res.status(400).json({ message: "اختر مستوى الخبرة" });
  if (!availability) return res.status(400).json({ message: "اختر مدى التوفر" });
  // Consent is the one field that cannot be defaulted: it is the lawful basis
  // for holding the rest of this row.
  if (b.consent !== true) return res.status(400).json({ message: "الموافقة على التواصل مطلوبة" });
  const futureConsent = b.futureConsent === true;

  // The project must exist AND still be open — re-checked here, never trusted
  // from the posted body, so a stale tab cannot write into a closed project.
  const pr = await sb("talent_projects?slug=eq." + encodeURIComponent(slug) +
    "&is_open=is.true&select=id,title_ar");
  const projects = pr.ok ? await pr.json() : [];
  if (!projects.length) return res.status(410).json({ message: "التسجيل في هذا المشروع مغلق حاليًا" });
  const project = projects[0];

  // Departments must be ones we offer; anything else is dropped rather than
  // failing the submission — a stale form should not cost someone their entry.
  const dp = await sb("talent_departments?active=is.true&select=id,name_ar");
  const known = dp.ok ? await dp.json() : [];
  const knownIds = known.map((d) => d.id);
  const chosen = depts.filter((d) => knownIds.indexOf(d) > -1);
  if (!chosen.length) return res.status(400).json({ message: "اختر مجال اهتمام واحدًا على الأقل" });

  /* ---- the person, once ------------------------------------------------- */
  const profileBody = {
    full_name: fullName, city, phone: phoneRaw, phone_key: pKey,
    email: email || null, portfolio_url: portfolio || null,
    intro: intro || null, experience, future_consent: futureConsent,
  };
  // Upsert on the phone key: a second application updates the person rather
  // than creating a twin, which is the whole reason the person and the
  // application are separate tables.
  const up = await sb("talent_profiles?on_conflict=phone_key", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=representation" },
    body: JSON.stringify(profileBody),
  });
  if (!up.ok) {
    console.error("[talent] profile upsert failed:", up.status, await up.text());
    return res.status(502).json({ message: "تعذّر حفظ التسجيل" });
  }
  const profile = (await up.json())[0];

  /* ---- the application -------------------------------------------------- */
  const appUp = await sb("talent_applications?on_conflict=project_id,profile_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=representation" },
    body: JSON.stringify({
      project_id: project.id, profile_id: profile.id,
      availability, consent: true,
    }),
  });
  if (!appUp.ok) {
    console.error("[talent] application upsert failed:", appUp.status, await appUp.text());
    return res.status(502).json({ message: "تعذّر حفظ التسجيل" });
  }
  const application = (await appUp.json())[0];

  // Replace the department set rather than adding to it, so an edited
  // resubmission does not leave the old choices behind.
  await sb("talent_application_departments?application_id=eq." + application.id, { method: "DELETE" });
  await sb("talent_application_departments", {
    method: "POST",
    headers: { Prefer: "resolution=ignore-duplicates" },
    body: JSON.stringify(chosen.map((d) => ({ application_id: application.id, department_id: d }))),
  });

  /* ---- tell the team ---------------------------------------------------- */
  // AFTER the row is safe, and never allowed to fail the request: the applicant
  // has done their part, and an unsent notice is a problem for us, not them.
  try {
    await notify({
      project, fullName, city, phone: phoneRaw, email, experience, availability,
      portfolio, intro, futureConsent,
      departmentNames: chosen.map((id) => (known.find((k) => k.id === id) || {}).name_ar || id),
    });
  } catch (e) {
    console.error("[talent] notification failed (application WAS saved):", e && e.message);
  }

  return res.status(200).json({ ok: true });
};

const EXP_AR = { professional: "لدي خبرة مهنية", independent: "تجارب مستقلة أو طلابية", beginner: "مبتدئ" };
const AVL_AR = { soon: "متاح قريبًا", depends: "يعتمد على الموعد", later: "في وقت لاحق" };

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"]/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

async function notify(d) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  /* The card is built the way lib/submission-emails.js builds every other
     Scene One email, and the structure is not cosmetic:
       - a 600px TABLE inside a centring table, not divs. Outlook renders
         through Word, which ignores max-width and most of flex/grid;
       - Arial/Helvetica, not the brand webfont. A webfont does not load in
         most clients, and naming one only changes WHICH fallback appears;
       - the button is a TABLE CELL carrying the background with the padding
         on the anchor inside it. Outlook drops padding on a bare <a>, which
         collapses the button to blue underlined text;
       - dir="rtl" on the data table, so Arabic keys and Latin values (a URL,
         a phone) sit on the right sides of each other.
     An earlier version of this function used none of that and would have
     arrived as unstyled text on the cream ground. */
  const keyCell = "padding:9px 12px;border-bottom:1px solid #ece7df;font-size:13px;color:#8a8178;font-weight:700;white-space:nowrap;vertical-align:top;";
  const valCell = "padding:9px 12px;border-bottom:1px solid #ece7df;font-size:13.5px;color:#4a453f;line-height:1.7;";

  const rows = [
    ["الاسم", d.fullName],
    ["المدينة", d.city],
    ["الجوال", d.phone],
    ["البريد", d.email],
    ["المجالات", d.departmentNames.join("، ")],
    ["الخبرة", EXP_AR[d.experience]],
    ["التوفر", AVL_AR[d.availability]],
    ["أعمال سابقة", d.portfolio],
    ["نبذة", d.intro],
    ["مشاريع مستقبلية", d.futureConsent ? "موافق" : "غير موافق"],
  ];
  const body = rows.map(function (r) {
    const v = (r[1] == null || r[1] === "") ? "–" : r[1];
    return '<tr><td style="' + keyCell + '">' + esc(r[0]) + "</td>" +
           '<td style="' + valCell + '">' + esc(v) + "</td></tr>";
  }).join("");

  const inner =
    '<div style="background:#f5f1e9;padding:34px 14px;font-family:Arial,Helvetica,sans-serif;">' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f1e9;"><tr><td align="center">' +
        '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:20px;">' +
          '<tr><td style="padding:40px 36px;">' +
            brandHeader(26) +
            '<h1 style="margin:0 0 6px;font-size:22px;line-height:1.3;color:#15110f;font-weight:700;text-align:center;">تسجيل جديد في الكفاءات الإنتاجية</h1>' +
            '<p style="margin:0 0 26px;text-align:center;color:#8a8178;font-size:13px;">' +
              'المشروع: <strong style="color:#15110f;">' + esc(d.project.title_ar) + "</strong></p>" +
            '<table role="presentation" dir="rtl" width="100%" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">' +
              body +
            "</table>" +
            '<table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:28px auto 0;"><tr>' +
              '<td style="border-radius:12px;background:#111111;">' +
                '<a href="' + esc(SITE_URL) + '/admin" style="display:inline-block;padding:14px 34px;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;border-radius:12px;">فتح لوحة التحكم</a>' +
              "</td></tr></table>" +
          "</td></tr>" +
        "</table>" +
      "</td></tr></table>" +
    "</div>";

  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: NOTIFY_FROM,
      to: [NOTIFY_TO],
      // The applicant's address, so Reply goes to them rather than to no-reply.
      reply_to: d.email || undefined,
      subject: "تسجيل جديد · " + d.project.title_ar + " · " + d.fullName,
      html: emailDocument(inner),
    }),
  });
}
