/* /talent — the public expression-of-interest form.
   ES5-ish browser JS to match the rest of /js: var, function declarations, no
   modules, no build step.

   The page ships EMPTY and fills from /api/talent-apply?p=<slug>, for three
   reasons: the department list is a table rather than a hardcoded list, a
   closed project must not render a form at all, and the fill-time token has to
   be minted server-side or it would be worth nothing.

   ⚠️ Validation here is UX ONLY. Every rule below is enforced again in
   api/talent-apply.js, which is the one that counts — this exists so nobody
   gets a round trip to be told they missed a field. */
(function () {
  "use strict";

  var API = "/api/talent-apply";
  var DEFAULT_SLUG = "laysa-haraj";

  function $(id) { return document.getElementById(id); }
  function slug() {
    var m = /[?&]p=([^&]+)/.exec(location.search);
    return m ? decodeURIComponent(m[1]) : DEFAULT_SLUG;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function show(el, on) { if (el) el.hidden = !on; }

  var token = "";
  var STAGE_AR = {
    development: "التطوير",
    pre_production: "ما قبل التصوير",
    production: "التصوير",
    post_production: "ما بعد الإنتاج",
    distribution: "العرض والتوزيع"
  };

  /* ---- load ------------------------------------------------------------ */
  function boot() {
    var xhr = new XMLHttpRequest();
    xhr.open("GET", API + "?p=" + encodeURIComponent(slug()), true);
    xhr.onload = function () {
      show($("loading"), false);
      var data = null;
      try { data = JSON.parse(xhr.responseText); } catch (e) { data = null; }
      if (xhr.status !== 200 || !data || !data.project) {
        var g = $("gate");
        g.textContent = (data && data.message) ||
          "هذا الرابط غير متاح حاليًا. تأكد من الرابط أو تواصل معنا.";
        show(g, true);
        return;
      }
      token = data.token || "";
      paintHead(data.project);
      paintDepartments(data.departments || []);
      show($("form"), true);
    };
    xhr.onerror = function () {
      show($("loading"), false);
      $("gate").textContent = "تعذّر الاتصال. تحقق من اتصالك وأعد المحاولة.";
      show($("gate"), true);
    };
    xhr.send();
  }

  function paintHead(p) {
    if (p.kicker_ar) $("kicker").textContent = p.kicker_ar;
    $("title").textContent = p.title_ar || "";
    if (p.blurb_ar) $("blurb").textContent = p.blurb_ar;
    document.title = "المشاركة في " + (p.title_ar || "مشاريع سين ون") + " | Scene One";
    show($("head"), true);
  }

  /* Grouped by stage, in the order the server sent them (sort asc), so the
     five stages read as a pipeline rather than one flat list of sixteen. */
  function paintDepartments(list) {
    var host = $("depts"), seen = {}, html = "";
    for (var i = 0; i < list.length; i++) {
      var d = list[i];
      if (d.stage !== seen.last) {
        if (i) html += '<div style="height:14px"></div>';
        html += '<p class="tl-hint" style="margin:0 0 2px;font-weight:500">' +
                esc(STAGE_AR[d.stage] || d.stage) + "</p>";
        seen.last = d.stage;
      }
      html += '<label class="tl-check"><input type="checkbox" name="dept" value="' +
              esc(d.id) + '"><span>' + esc(d.name_ar) + "</span></label>";
    }
    host.innerHTML = html;
  }

  /* ---- submit ---------------------------------------------------------- */
  function chosen() {
    var out = [], n = document.querySelectorAll('#depts input[name="dept"]:checked');
    for (var i = 0; i < n.length; i++) out.push(n[i].value);
    return out;
  }
  function mark(name, bad) {
    var f = document.querySelector('.tl-field[data-f="' + name + '"]');
    if (f) f.classList.toggle("tl-field--bad", !!bad);
  }
  function fail(name, msg) {
    mark(name, true);
    var e = $("err");
    e.textContent = msg;
    show(e, true);
    e.scrollIntoView({ block: "center", behavior: "smooth" });
    var f = document.querySelector('.tl-field[data-f="' + name + '"]');
    var input = f && f.querySelector("input, select, textarea");
    if (input) input.focus({ preventScroll: true });
    return false;
  }

  function submit(ev) {
    ev.preventDefault();
    ["fullName","city","phone","email","departments","experience","availability","consent"]
      .forEach(function (n) { mark(n, false); });
    show($("err"), false);

    var body = {
      p: slug(),
      token: token,
      fullName: $("f-name").value.trim(),
      city: $("f-city").value.trim(),
      phone: $("f-phone").value.trim(),
      email: $("f-email").value.trim(),
      departments: chosen(),
      experience: $("f-exp").value,
      availability: $("f-avail").value,
      portfolio: $("f-portfolio").value.trim(),
      intro: $("f-intro").value.trim(),
      consent: $("f-consent").checked,
      futureConsent: $("f-future").checked,
      company: $("f-company").value
    };

    if (!body.fullName) return fail("fullName", "الاسم الكامل مطلوب.");
    if (!body.city) return fail("city", "المدينة مطلوبة.");
    if (body.phone.replace(/\D+/g, "").length < 8) return fail("phone", "أدخل رقم جوال صحيح.");
    if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(body.email))
      return fail("email", "البريد الإلكتروني غير صحيح.");
    if (!body.departments.length) return fail("departments", "اختر مجال اهتمام واحدًا على الأقل.");
    if (!body.experience) return fail("experience", "اختر مستوى الخبرة.");
    if (!body.availability) return fail("availability", "اختر مدى التوفر.");
    if (!body.consent) return fail("consent", "الموافقة على التواصل مطلوبة لإتمام التسجيل.");

    var btn = $("submit");
    btn.disabled = true;
    btn.textContent = "جارٍ الإرسال…";

    var xhr = new XMLHttpRequest();
    xhr.open("POST", API, true);
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.onload = function () {
      var data = null;
      try { data = JSON.parse(xhr.responseText); } catch (e) { data = null; }
      if (xhr.status === 200 && data && data.ok) {
        show($("form"), false);
        show($("head"), false);
        show($("done"), true);
        window.scrollTo(0, 0);
        return;
      }
      btn.disabled = false;
      btn.textContent = "إرسال التسجيل";
      var e2 = $("err");
      e2.textContent = (data && data.message) || "تعذّر إرسال التسجيل. حاول مرة أخرى.";
      show(e2, true);
      e2.scrollIntoView({ block: "center", behavior: "smooth" });
    };
    xhr.onerror = function () {
      btn.disabled = false;
      btn.textContent = "إرسال التسجيل";
      $("err").textContent = "تعذّر الاتصال. تحقق من اتصالك وأعد المحاولة.";
      show($("err"), true);
    };
    xhr.send(JSON.stringify(body));
    return false;
  }

  document.addEventListener("DOMContentLoaded", function () {
    $("form").addEventListener("submit", submit);
    boot();
  });
})();
