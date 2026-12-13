/* ============================================================
   HARKNESS TRAINING SOLUTIONS — SITE CONFIG
   Every external link and the Open Lab schedule live here.
   Paste a link between the quotes and save; nothing else to edit.
   ============================================================ */
var HTS = {
  // Luma calendar. Session buttons use lumaEvents when a date has its own page.
  // Anything else (a later date, the "see every date" link) uses this calendar.
  luma: "https://luma.com/harknesstraining",

  // Upcoming Open Lab sessions on Luma. Key is ISO date + "|" + online|inperson.
  // id is the evt- id Luma's checkout modal requires. url is the public fallback.
  lumaEvents: {
    "2027-01-21|online":   { url: "https://luma.com/eqaklyb2", id: "evt-blltQcw13uicC9g" },
    "2027-02-11|online":   { url: "https://luma.com/f1zqhpht", id: "evt-MWEWhJvisIaKLCG" },
    "2027-02-11|inperson": { url: "https://luma.com/1b4garxy", id: "evt-VBGwwcnM5o6kC1z" },
    "2027-03-04|online":   { url: "https://luma.com/stajwwco", id: "evt-NyZ6n1DAP8gfDgC" },
    "2027-03-04|inperson": { url: "https://luma.com/nfmo0u7p", id: "evt-37xDp4WDfmW2Mdn" }
  },

  // Google Calendar appointment schedule (demo; set to 30 minutes in Google Calendar).
  demoBooking: "https://calendar.app.google/77uHPkoSyX5W1MKw6",

  // Optional: the long "Embed" URL from Google Calendar appointment
  // schedules (ends in ?gv=true). Empty = the demo page shows a button.
  demoEmbed: "https://calendar.google.com/calendar/appointments/schedules/AcZssZ3EdYHwfuEEwZ0ZN2ZwWxwG23qJciAb7PH6grsOXrHDO4EazEDlNWmb66nxCWDYFcECcO7CaWjk?gv=true",

  // Formspree form ID (the part after formspree.io/f/). Empty = forms
  // open an email to hello@ with the details filled in.
  formspree: "",

  // Google Apps Script web app URL (ends in /exec). When set, every form
  // adds a row to the Harkness Google Sheet and emails hello@.
  sheetHook: "https://script.google.com/macros/s/AKfycbw3aS7Oo1EQxCYNcoiulnnb9To3fZLwzPn9pJxin917fWLGlcNr1jACo_WDErk1jCEmjw/exec",

  // Team rate: % off Kickoff, Pilot and Full Program (never Practice Lab)
  // once a team reaches `min` people. Above `max`, the site invites a quote.
  teamRate: { min: 15, max: 20, off: 0.10 },

  // Social profiles. Empty = icon stays hidden.
  social: { linkedin: "https://www.linkedin.com/company/144037123", youtube: "https://www.youtube.com/@harknesstraining", x: "https://x.com/harknesstrainin" },

  email: "hello@harknesstraining.com",
  phone: "(310) 896-5379",

  // Open Lab: every 3 weeks from the first date, two sessions each day.
  openNight: {
    first: "2026-10-29",        // a Thursday
    everyWeeks: 3,
    show: 4,                    // how many upcoming dates to list
    skip: ["2026-12-10", "2026-12-31"], // Dec 10 cancelled; Dec 31 is the holiday week
    online:   { label: "Online", time: "12:00–1:30 PM PT", where: "Meeting link after you register" },
    inPerson: { label: "El Segundo, CA", time: "6:00–7:30 PM PT", where: "In person" },
    // In person: the first Open Lab of each month, starting from this date.
    // Every other Open Lab is online only.
    inPersonFrom: "2026-12-01",
    // One-off moves, scheduled date -> new date. The 3-week cadence carries on unchanged.
    move: {},
    // Dates that are online only, even if they'd be the month's in-person session.
    // January 2027 stays on Thursday, Jan 21, and is online only.
    onlineOnly: ["2027-01-21"]
  }
};

/* ---------------- schedule ---------------- */
/* every scheduled Open Lab, in order: a 3-week series from `first`, minus `skip`, with `move` applied */
HTS.allDates = function () {
  var o = HTS.openNight, mv = o.move || {}, out = [], d = new Date(o.first + "T12:00:00");
  function iso(x) { return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); }
  for (var i = 0; i < 80; i++) {
    var x = iso(d);
    if (o.skip.indexOf(x) === -1) { var y = mv[x] || x; out.push({ iso: y, date: new Date(y + "T12:00:00") }); }
    d.setDate(d.getDate() + 7 * o.everyWeeks);
  }
  return out.sort(function (p, q) { return p.iso < q.iso ? -1 : p.iso > q.iso ? 1 : 0; });
};
HTS.dates = function (count) {
  var today = new Date(); today.setHours(0, 0, 0, 0);
  return HTS.allDates().filter(function (d) { return new Date(d.iso + "T23:59:00") >= today; }).slice(0, count);
};
HTS.fmtDate = function (d, long) {
  return d.toLocaleDateString("en-US", { weekday: long ? "long" : "short", month: "short", day: "numeric" });
};
HTS.sessionKind = function (s) {
  return s === HTS.openNight.online ? "online" : "inperson";
};
HTS.lumaFor = function (d, s) {
  var key = d.iso + "|" + HTS.sessionKind(s);
  var ev = (HTS.lumaEvents || {})[key];
  if (ev && ev.url) return ev;
  return { url: HTS.luma || "https://luma.com/harknesstraining", id: "" };
};
HTS.registerLink = function (d, s) {
  return HTS.lumaFor(d, s).url;
};
HTS.escapeAttr = function (value) {
  return String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
};
/* Chip scans keep their UTMs on the Luma link itself, so a click that
   leaves the site (script blocked, open in a new tab) still attributes. */
HTS.withForwardedUtms = function (url) {
  var a = HTS.chipAttribution && HTS.chipAttribution();
  if (!a) return url;
  var u;
  try { u = new URL(url); } catch (e) { return url; }
  [["utm_source", a.source], ["utm_medium", a.medium], ["utm_campaign", a.campaign], ["utm_content", a.content], ["utm_term", a.term]].forEach(function (pair) {
    if (pair[1] && !u.searchParams.get(pair[0])) u.searchParams.set(pair[0], pair[1]);
  });
  return u.toString();
};
HTS.seatAnchor = function (d, s, text) {
  var ev = HTS.lumaFor(d, s);
  var session = HTS.fmtDate(d.date, true) + " · " + s.label + " · " + s.time;
  var chip = HTS.chipAttribution && HTS.chipAttribution();
  var attrs = ' class="btn btn-hot" href="' + HTS.escapeAttr(HTS.withForwardedUtms(ev.url)) + '" target="_blank" rel="noopener"';
  attrs += ' data-session="' + HTS.escapeAttr(session) + '"';
  attrs += ' data-session-date="' + HTS.escapeAttr(d.iso) + '"';
  attrs += ' data-session-format="' + HTS.escapeAttr(s.label) + '"';
  attrs += ' data-luma-url="' + HTS.escapeAttr(ev.url) + '"';
  if (ev.id) attrs += ' data-luma-action="checkout" data-luma-event-id="' + HTS.escapeAttr(ev.id) + '"';
  if (chip && chip.source) attrs += ' data-luma-utm-source="' + HTS.escapeAttr(chip.source) + '"';
  attrs += ' aria-label="' + HTS.escapeAttr(text + ", " + s.label + ", " + HTS.fmtDate(d.date, true)) + '"';
  return "<a" + attrs + ">" + text + "</a>";
};
HTS.mountCalendarLink = function (el) {
  if (!el || !el.parentNode || !HTS.luma) return;
  var next = el.nextElementSibling;
  if (next && next.classList.contains("luma-cal")) return;
  var p = document.createElement("p");
  p.className = "luma-cal";
  p.innerHTML = '<a href="' + HTS.escapeAttr(HTS.luma) + '" target="_blank" rel="noopener">See every Open Lab date</a>';
  el.insertAdjacentElement("afterend", p);
};
/* Luma's checkout script reads utm_* from the host page URL at click time.
   A chip visitor often reaches this page without those params still in the
   address bar (they live in storage). Put them on the URL for the click,
   then put the address bar back so a refresh is not a second chip scan. */
HTS.stampLumaSearch = function () {
  var a = HTS.chipAttribution && HTS.chipAttribution();
  if (!a) return;
  var before = location.pathname + location.search + location.hash;
  var url;
  try { url = new URL(location.href); } catch (e) { return; }
  var changed = false;
  [["utm_source", a.source], ["utm_medium", a.medium], ["utm_campaign", a.campaign], ["utm_content", a.content], ["utm_term", a.term]].forEach(function (pair) {
    if (!pair[1] || url.searchParams.get(pair[0])) return;
    url.searchParams.set(pair[0], pair[1]);
    changed = true;
  });
  if (!changed) return;
  var next = url.pathname + url.search + url.hash;
  if (next === before) return;
  try { history.replaceState(null, "", next); } catch (e2) { return; }
  HTS._lumaRestore = before;
};
HTS.restoreLumaSearch = function () {
  if (!HTS._lumaRestore) return;
  var back = HTS._lumaRestore;
  HTS._lumaRestore = "";
  try { history.replaceState(null, "", back); } catch (e) {}
};
HTS.ensureLumaCheckout = function () {
  function init() {
    if (window.luma && window.luma.initCheckout) window.luma.initCheckout();
  }
  var existing = document.getElementById("luma-checkout");
  if (existing) { init(); return; }
  var s = document.createElement("script");
  s.id = "luma-checkout";
  s.src = "https://embed.lu.ma/checkout-button.js";
  s.async = true;
  s.onload = init;
  document.head.appendChild(s);
};
HTS.fireSeatSaved = function (a) {
  if (!a) return;
  var seat = {
    session: a.getAttribute("data-session") || "",
    session_date: a.getAttribute("data-session-date") || "",
    session_format: a.getAttribute("data-session-format") || "",
    luma_url: a.getAttribute("data-luma-url") || ""
  };
  Object.keys(seat).forEach(function (k) { if (!seat[k]) delete seat[k]; });
  if (HTS.isChipVisit()) seat.source = "chip";
  htsEvent("seat_saved", HTS.withChipTags(seat));
};
/* in person: the first scheduled Open Lab of each month, from inPersonFrom on */
HTS.hasInPerson = function (iso) {
  var o = HTS.openNight;
  if (!o.inPersonFrom || iso < o.inPersonFrom) return false;
  if ((o.onlineOnly || []).indexOf(iso) !== -1) return false;
  var all = HTS.allDates(), first = null;
  for (var i = 0; i < all.length; i++) { if (all[i].iso.slice(0, 7) === iso.slice(0, 7)) { first = all[i].iso; break; } }
  return first === iso;
};
HTS.renderSchedule = function (el) {
  var n = parseInt(el.getAttribute("data-count") || HTS.openNight.show, 10);
  var dates = HTS.dates(n);
  if (!dates.length) { el.outerHTML = '<p class="dates-empty">New dates are coming soon. Email ' + HTS.email + ' to hear first.</p>'; return; }
  el.innerHTML = dates.map(function (d, i) {
    var o = HTS.openNight;
    var list = HTS.hasInPerson(d.iso) ? [o.online, o.inPerson] : [o.online];
    var sess = list.map(function (s) {
      return '<div class="session ' + (s === HTS.openNight.online ? "s-online" : "s-inperson") + '"><span class="fmt">' + s.label + '</span><span class="when">' + s.time + '</span><span class="where">' + s.where + '</span>' +
        HTS.seatAnchor(d, s, "Save a seat") + "</div>";
    }).join("");
    return '<li class="date' + (i === 0 ? " next" : "") + '"><div class="date-head">' + (i === 0 ? '<span class="date-tag">Next</span>' : "") +
      '<span class="date-day">' + HTS.fmtDate(d.date, false) + '</span></div><div class="sessions' + (list.length === 1 ? " one" : "") + '">' + sess + "</div></li>";
  }).join("");
  HTS.mountCalendarLink(el);
};

/* Poker-chip scans. ?s=qr (the QR on the chip) or utm_source=chip counts.
   A typed /chip visit does not. Incoming UTMs win. The defaults below are
   used only when the landing URL has none of utm_source, utm_medium,
   utm_campaign, utm_content, or utm_term (the generic chip QR).
   chip.html sets the same rule on the page_view config, before this file
   runs. This file saves the person slug and fires chip_scan.
   Nothing here is a fingerprint: no raw user agent, no canvas, no
   third-party script besides the GA4 tag already on the page.
   GA4 custom dimensions (property properties/562003988, measurement id
   G-5YFXNQWRPW) are listed with display names in README.md. Create those
   before expecting them in standard reports. They do not backfill.
   Event params, also the event-scoped dimension parameter names:
   person_slug, chip_source, chip_medium, chip_campaign, chip_term, chip_s,
   chip_visit, scan_count, first_scan_ts, landing_ts, chip_landing,
   timezone, screen_size, device_hint, ua_platform, ua_mobile, browser_lang,
   chip_referrer.
   User properties, also the user-scoped dimension parameter names:
   person_slug, first_scan_ts, chip_source, chip_medium, chip_campaign.
   Do not send source, medium, campaign, content, or term as event params.
   GA4 reads those names as campaign attribution. seat_saved and
   demo_request still send source=chip, as they did before.
   seat_saved fires when someone clicks a session's Save a seat link
   (the click that opens Luma). Params: session, session_date,
   session_format, luma_url, plus chip tags when a scan is on file. */
HTS.chipKey = "hts_utm_source";
HTS.chipStoreKey = "hts_chip";
HTS.CHIP_DEFAULTS = { source: "chip", medium: "qr", campaign: "poker-chip" };
HTS.clipParam = function (value, max) {
  var s = String(value == null ? "" : value).replace(/\s+/g, " ").trim();
  if (s.length > max) s = s.slice(0, max);
  return s;
};
HTS.isChipScan = function () {
  try {
    var q = new URLSearchParams(location.search || "");
    return (q.get("s") || "").toLowerCase() === "qr" || (q.get("utm_source") || "").toLowerCase() === "chip";
  } catch (e) { return false; }
};
/* Resolved UTMs for this URL. `any` is false only when none of the five
   utm_* params are present, which is when the defaults apply. */
HTS.utmFromSearch = function (search) {
  var q;
  try { q = new URLSearchParams(search || ""); } catch (e) { q = new URLSearchParams(); }
  var names = ["source", "medium", "campaign", "content", "term"];
  var utm = {};
  var any = false;
  names.forEach(function (k) {
    var v = HTS.clipParam(q.get("utm_" + k) || "", 100);
    if (v) { utm[k] = v; any = true; }
  });
  if (!any) utm = { source: HTS.CHIP_DEFAULTS.source, medium: HTS.CHIP_DEFAULTS.medium, campaign: HTS.CHIP_DEFAULTS.campaign };
  return { any: any, utm: utm, s: HTS.clipParam(q.get("s") || "", 40).toLowerCase() };
};
HTS.parseChipStore = function (raw) {
  if (!raw) return null;
  try {
    var o = JSON.parse(raw);
    return o && typeof o === "object" ? o : null;
  } catch (e) { return null; }
};
HTS.readChipCookie = function () {
  try {
    var parts = String(document.cookie || "").split("; ");
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].indexOf("hts_chip=") !== 0) continue;
      return HTS.parseChipStore(decodeURIComponent(parts[i].slice("hts_chip=".length)));
    }
  } catch (e) {}
  return null;
};
HTS.readChipStore = function () {
  var session = null, local = null, cookie = null;
  try { session = HTS.parseChipStore(sessionStorage.getItem(HTS.chipStoreKey)); } catch (e) {}
  try { local = HTS.parseChipStore(localStorage.getItem(HTS.chipStoreKey)); } catch (e) {}
  cookie = HTS.readChipCookie();
  var best = null;
  [session, local, cookie].forEach(function (o) {
    if (!o) return;
    if (!best || (!best.slug && o.slug)) best = o;
  });
  if (best) return best;
  try {
    if (sessionStorage.getItem(HTS.chipKey) === "chip") {
      return { source: "chip", medium: "qr", campaign: "poker-chip", content: "", term: "", slug: "", s: "qr" };
    }
  } catch (e2) {}
  return null;
};
HTS.chipAttribution = function () {
  var o = HTS.readChipStore();
  if (!o) return null;
  if (!o.slug && !o.source && !o.first_scan_ts) return null;
  return {
    slug: o.slug || "",
    source: o.source || "",
    medium: o.medium || "",
    campaign: o.campaign || "",
    content: o.content || o.slug || "",
    term: o.term || "",
    s: o.s || "",
    first_scan_ts: o.first_scan_ts || "",
    landing_ts: o.landing_ts || "",
    landing_page: o.landing_page || ""
  };
};
HTS.writeChipStore = function (o) {
  var json = JSON.stringify(o);
  try { localStorage.setItem(HTS.chipStoreKey, json); } catch (e) {}
  try { sessionStorage.setItem(HTS.chipStoreKey, json); } catch (e2) {}
  try { sessionStorage.setItem(HTS.chipKey, "chip"); } catch (e3) {}
  try {
    var slim = {
      v: 1,
      slug: o.slug || "",
      source: o.source || "",
      medium: o.medium || "",
      campaign: o.campaign || "",
      content: o.content || "",
      term: o.term || "",
      s: o.s || "",
      first_scan_ts: o.first_scan_ts || "",
      landing_ts: o.landing_ts || "",
      landing_page: HTS.clipParam(o.landing_page || "", 500)
    };
    var secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = "hts_chip=" + encodeURIComponent(JSON.stringify(slim)) + "; Path=/; Max-Age=15552000; SameSite=Lax" + secure;
  } catch (e4) {}
};
HTS.chipUserProperties = function (attr) {
  var a = attr || HTS.chipAttribution();
  if (!a) return null;
  var props = {};
  if (a.slug) props.person_slug = HTS.clipParam(a.slug, 36);
  if (a.first_scan_ts) props.first_scan_ts = HTS.clipParam(a.first_scan_ts, 36);
  if (a.source) props.chip_source = HTS.clipParam(a.source, 36);
  if (a.medium) props.chip_medium = HTS.clipParam(a.medium, 36);
  if (a.campaign) props.chip_campaign = HTS.clipParam(a.campaign, 36);
  return Object.keys(props).length ? props : null;
};
/* Put user properties ahead of the queued page_view when gtag.js has not
   drained dataLayer yet. After it has, set them for later events. */
HTS.queueChipUserProperties = function (attr) {
  var props = HTS.chipUserProperties(attr);
  if (!props || typeof window.gtag !== "function") return;
  var dl = window.dataLayer = window.dataLayer || [];
  if (dl.push !== Array.prototype.push) {
    window.gtag("set", "user_properties", props);
    return;
  }
  var args = ["set", "user_properties", props];
  var idx = -1;
  for (var i = 0; i < dl.length; i++) {
    if (dl[i] && dl[i][0] === "config") { idx = i; break; }
  }
  if (idx === -1) dl.push(args);
  else dl.splice(idx, 0, args);
};
HTS.chipContext = function () {
  var width = window.innerWidth || (screen && screen.width) || 0;
  var hint = "desktop";
  if (width && width < 768) hint = "mobile";
  else if (width && width < 1024) hint = "tablet";
  var platform = "";
  var mobile = hint === "mobile" ? "1" : "0";
  try {
    var ua = navigator.userAgentData;
    if (ua) {
      if (ua.platform) platform = HTS.clipParam(ua.platform, 40);
      if (typeof ua.mobile === "boolean") mobile = ua.mobile ? "1" : "0";
    }
  } catch (e) {}
  if (!platform) {
    var u = navigator.userAgent || "";
    if (/Android/i.test(u)) platform = "Android";
    else if (/iPhone|iPad/i.test(u)) platform = "iOS";
    else if (/Mac OS X/i.test(u)) platform = "macOS";
    else if (/Windows/i.test(u)) platform = "Windows";
    else if (/CrOS/i.test(u)) platform = "ChromeOS";
    else if (/Linux/i.test(u)) platform = "Linux";
    else platform = "other";
  }
  var tz = "";
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e2) {}
  var sw = (screen && screen.width) || window.innerWidth || 0;
  var sh = (screen && screen.height) || window.innerHeight || 0;
  return {
    device_hint: hint,
    ua_platform: platform,
    ua_mobile: mobile,
    screen_size: sw && sh ? (sw + "x" + sh) : "",
    browser_lang: HTS.clipParam(navigator.language || "", 40),
    timezone: HTS.clipParam(tz, 60),
    chip_referrer: HTS.clipParam(document.referrer || "", 100)
  };
};
HTS.noteChipArrival = function () {
  try {
    if (!HTS.isChipScan()) return;
    var prev = null;
    try { prev = HTS.parseChipStore(localStorage.getItem(HTS.chipStoreKey)); } catch (e) {}
    if (!prev) prev = HTS.readChipCookie();
    var now = new Date().toISOString();
    var read = HTS.utmFromSearch(location.search || "");
    var slugKey = read.utm.content || "(generic)";
    var counts = (prev && prev.counts && typeof prev.counts === "object") ? prev.counts : {};
    counts[slugKey] = (parseInt(counts[slugKey], 10) || 0) + 1;
    var repeat = !!(prev && prev.first_scan_ts);
    /* A generic rescan must not wipe a person already stored on this browser. */
    var keepPerson = !read.utm.content && !!(prev && prev.slug);
    var landing = HTS.clipParam(location.pathname + location.search, 500);
    var stored = {
      v: 1,
      slug: keepPerson ? prev.slug : (read.utm.content || ""),
      source: keepPerson ? (prev.source || "") : (read.utm.source || ""),
      medium: keepPerson ? (prev.medium || "") : (read.utm.medium || ""),
      campaign: keepPerson ? (prev.campaign || "") : (read.utm.campaign || ""),
      content: keepPerson ? (prev.content || prev.slug || "") : (read.utm.content || ""),
      term: keepPerson ? (prev.term || "") : (read.utm.term || ""),
      s: read.s || (prev && prev.s) || "",
      first_scan_ts: (prev && prev.first_scan_ts) || now,
      landing_ts: now,
      landing_page: keepPerson && prev.landing_page ? prev.landing_page : landing,
      counts: counts
    };
    HTS.writeChipStore(stored);
    HTS.queueChipUserProperties();
    var ctx = HTS.chipContext();
    var params = {
      chip_source: read.utm.source || "",
      chip_medium: read.utm.medium || "",
      chip_campaign: read.utm.campaign || "",
      chip_s: read.s || "",
      landing_ts: now,
      first_scan_ts: stored.first_scan_ts,
      chip_landing: HTS.clipParam(landing, 100),
      chip_visit: repeat ? "repeat" : "first",
      scan_count: String(counts[slugKey]),
      device_hint: ctx.device_hint,
      ua_platform: ctx.ua_platform,
      ua_mobile: ctx.ua_mobile,
      screen_size: ctx.screen_size,
      browser_lang: ctx.browser_lang,
      timezone: ctx.timezone
    };
    if (read.utm.content) params.person_slug = read.utm.content;
    else if (stored.slug) params.person_slug = stored.slug;
    if (read.utm.term) params.chip_term = read.utm.term;
    if (ctx.chip_referrer) params.chip_referrer = ctx.chip_referrer;
    Object.keys(params).forEach(function (k) {
      if (params[k] === "" || params[k] == null) delete params[k];
    });
    htsEvent("chip_scan", params);
  } catch (e3) {}
};
HTS.chipEventTags = function () {
  var a = HTS.chipAttribution();
  if (!a) return {};
  var tags = {};
  if (a.slug) tags.person_slug = HTS.clipParam(a.slug, 100);
  if (a.source) tags.chip_source = HTS.clipParam(a.source, 100);
  if (a.medium) tags.chip_medium = HTS.clipParam(a.medium, 100);
  if (a.campaign) tags.chip_campaign = HTS.clipParam(a.campaign, 100);
  return tags;
};
HTS.withChipTags = function (params) {
  var tags = HTS.chipEventTags();
  var out = {};
  var k;
  for (k in (params || {})) out[k] = params[k];
  for (k in tags) out[k] = tags[k];
  return out;
};
HTS.isChipVisit = function () {
  try {
    var q = new URLSearchParams(location.search || "");
    if ((q.get("utm_source") || "").toLowerCase() === "chip") return true;
    if ((q.get("s") || "").toLowerCase() === "qr") return true;
    if (sessionStorage.getItem(HTS.chipKey) === "chip") return true;
    return !!HTS.chipAttribution();
  } catch (e) { return false; }
};
/* On a per-person scan, chip.html already queued the URL slug before
   page_view. Don't put an older stored slug in front of that hit. */
if (!(HTS.isChipScan() && HTS.utmFromSearch(location.search || "").utm.content)) HTS.queueChipUserProperties();
HTS.CHIP_ATTR_FIELDS = [
  ["person_slug", "slug"],
  ["utm_source", "source"],
  ["utm_medium", "medium"],
  ["utm_campaign", "campaign"],
  ["utm_content", "content"],
  ["utm_term", "term"],
  ["first_scan_ts", "first_scan_ts"],
  ["landing_page", "landing_page"]
];
HTS.syncChipField = function () {
  var wrap = document.querySelector("[data-chip-field]");
  var input = document.getElementById("reg-chip");
  if (!wrap || !input) return;
  var on = HTS.isChipVisit();
  wrap.hidden = !on;
  if (on) input.setAttribute("name", "chip_where");
  else input.removeAttribute("name");
};
/* Hidden fields on signup and demo forms. Names are set only after a chip
   scan, so a normal visit does not add empty columns to the sheet. */
HTS.fillAttributionFields = function (root) {
  var attr = HTS.chipAttribution();
  var forms = [];
  if (root && root.tagName && root.tagName.toLowerCase() === "form") forms = [root];
  else {
    var scope = root && root.querySelectorAll ? root : document;
    forms = scope.querySelectorAll("form[data-hts], form#demo-heard");
  }
  Array.prototype.forEach.call(forms, function (form) {
    HTS.CHIP_ATTR_FIELDS.forEach(function (pair) {
      var name = pair[0];
      var input = form.querySelector('input[data-chip-attr="' + name + '"]');
      if (!input) {
        input = document.createElement("input");
        input.type = "hidden";
        input.setAttribute("data-chip-attr", name);
        form.appendChild(input);
      }
      input.value = attr ? String(attr[pair[1]] || "") : "";
      if (attr) input.name = name;
      else input.removeAttribute("name");
    });
  });
};
HTS.chipPersonNote = function (a) {
  return "chip-person: slug=" + (a.slug || "")
    + "; source=" + (a.source || "")
    + "; medium=" + (a.medium || "")
    + "; campaign=" + (a.campaign || "")
    + "; content=" + (a.content || "")
    + "; term=" + (a.term || "")
    + "; first_scan=" + (a.first_scan_ts || "")
    + "; landing=" + (a.landing_page || "");
};
/* The sheet script may ignore keys it does not already have a column for.
   The same line is appended to the message so the slug is still in the row. */
HTS.applyChipAttribution = function (data) {
  var a = HTS.chipAttribution();
  if (!data || !a) return;
  HTS.CHIP_ATTR_FIELDS.forEach(function (pair) {
    data[pair[0]] = String(a[pair[1]] || "");
  });
  var note = HTS.chipPersonNote(a);
  var key = Object.prototype.hasOwnProperty.call(data, "conversation") ? "conversation"
    : (Object.prototype.hasOwnProperty.call(data, "message") ? "message"
    : (Object.prototype.hasOwnProperty.call(data, "conversations") ? "conversations" : ""));
  if (!key) return;
  var cur = String(data[key] || "").trim();
  if (cur.indexOf("chip-person:") === -1) data[key] = cur ? cur + "\n" + note : note;
};
/* Optional "How did you hear about us?" on the demo page. GA4 params are
   capped, so the event gets a short copy. The sheet and the mailto fallback
   keep the full answer. Open Lab asks this on Luma, not on this site. */
HTS.clipHeard = function (value) {
  var h = String(value || "").replace(/\s+/g, " ").trim();
  if (h.length > 100) h = h.slice(0, 100);
  return h;
};
HTS.heardAboutValue = function () {
  var el = document.getElementById("demo-heard-input");
  return el ? String(el.value || "").trim() : "";
};
HTS.noteHeardAbout = function (data) {
  if (!data || data.heard_about == null) return;
  data.heard_about = String(data.heard_about).replace(/\s+/g, " ").trim();
  if (!data.heard_about) return;
  var note = "[heard about] " + data.heard_about;
  var key = Object.prototype.hasOwnProperty.call(data, "conversation") ? "conversation"
    : (Object.prototype.hasOwnProperty.call(data, "message") ? "message" : "");
  if (!key) return;
  var cur = String(data[key] || "").trim();
  if (cur.indexOf(note) === -1) data[key] = cur ? cur + "\n" + note : note;
};
/* The demo calendar lives in Google's frame, so this note is the part we
   can pass to the same sheet hook the other forms use. */
HTS.passDemoHeard = function (pagePath, heard) {
  var h = String(heard || "").trim();
  if (!h || !HTS.sheetHook) return;
  var data = {
    _subject: "Demo booking",
    _page: pagePath || (location.pathname.replace(/^\//, "") || "home"),
    heard_about: h,
    message: "[heard about] " + h
  };
  if (HTS.isChipVisit()) data.source = "chip";
  if (typeof HTS.applyChipAttribution === "function") HTS.applyChipAttribution(data);
  fetch(HTS.sheetHook, { method: "POST", mode: "no-cors", body: new URLSearchParams(data) }).catch(function () {});
};

/* ---------------- forms (Formspree, or email fallback) ---------------- */
HTS.sendForm = function (form, extra) {
  if (typeof HTS.syncChipField === "function") HTS.syncChipField();
  if (typeof HTS.fillAttributionFields === "function") HTS.fillAttributionFields(form);
  var status = form.querySelector(".form-status");
  var data = {};
  Array.prototype.forEach.call(form.elements, function (f) {
    if (!f.name) return;
    if (f.type === "checkbox") { data[f.name] = f.checked ? "yes" : "no"; return; }
    if (f.type === "radio") { if (f.checked) data[f.name] = f.value; return; }
    data[f.name] = f.value.trim();
  });
  for (var k in (extra || {})) data[k] = extra[k];
  if (typeof HTS.applyChipAttribution === "function") HTS.applyChipAttribution(data);
  if (typeof HTS.noteHeardAbout === "function") HTS.noteHeardAbout(data);
  if (!HTS.formspree && !HTS.sheetHook) {
    var lines = Object.keys(data).filter(function (k) { return k.charAt(0) !== "_"; }).map(function (k) { return k + ": " + data[k]; });
    location.href = "mailto:" + HTS.email + "?subject=" + encodeURIComponent(data._subject || "Website message") + "&body=" + encodeURIComponent(lines.join("\n"));
    status.textContent = "Your email app should open with this filled in. If it doesn't, write to " + HTS.email + ".";
    status.className = "form-status";
    return;
  }
  status.textContent = "Sending…"; status.className = "form-status";
  function done() {
    status.textContent = form.getAttribute("data-ok") || "Sent. We'll reply within one business day.";
    if (!document.getElementById("book")) {
      var nx = document.createElement("span");
      nx.innerHTML = ' Want to talk sooner? <a href="demo.html">Pick a time for a demo</a>.';
      status.appendChild(nx);
    }
    status.className = "form-status ok";
    /* Demo request: validation already passed in checkForm. A "Book a demo"
       click stays cta_click. The mailto fallback returns before done(), so it
       is not a confirmation. An Open Lab seat is seat_saved on the Luma
       click, and is not one of these forms. */
    if (htsIsDemoRequest(form, data)) htsDemoRequest(data._page, data.heard_about);
    form.reset();
  }
  function fail() {
    status.textContent = "That didn't go through. Please email " + HTS.email + " instead.";
    status.className = "form-status err";
  }
  if (HTS.sheetHook) {
    data._page = location.pathname.replace(/^\//, "") || "home";
    fetch(HTS.sheetHook, { method: "POST", mode: "no-cors", body: new URLSearchParams(data) }).then(done).catch(fail);
    return;
  }
  fetch("https://formspree.io/f/" + HTS.formspree, {
    method: "POST", headers: { "Accept": "application/json", "Content-Type": "application/json" }, body: JSON.stringify(data)
  }).then(function (r) { if (!r.ok) throw new Error(); done(); }).catch(fail);
};

/* required fields: name and a real-looking email before anything sends */
HTS.checkForm = function (form) {
  var first = null;
  form.querySelectorAll("[required]").forEach(function (el) {
    var v = (el.value || "").trim();
    var good = v !== "" && (el.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
    el.setAttribute("aria-invalid", good ? "false" : "true");
    if (!good && !first) first = el;
    if (!el.dataset.checkWired) {
      el.dataset.checkWired = "1";
      el.addEventListener("input", function () { if (el.getAttribute("aria-invalid") === "true") el.setAttribute("aria-invalid", "false"); });
    }
  });
  if (!first) return true;
  var st = form.querySelector(".form-status");
  if (st) { st.textContent = first.type === "email" ? "Please add a valid work email." : "Please add your name and work email."; st.className = "form-status err"; }
  first.focus();
  return false;
};

/* ---------------- wire up every page ---------------- */
document.addEventListener("DOMContentLoaded", function () {
  HTS.noteChipArrival();
  document.querySelectorAll("[data-demo]").forEach(function (a) { a.href = HTS.demoBooking; a.target = "_blank"; a.rel = "noopener"; });
  document.querySelectorAll("[data-email]").forEach(function (e) { e.textContent = HTS.email; });
  document.querySelectorAll("[data-phone]").forEach(function (e) { e.textContent = HTS.phone; });
  document.querySelectorAll("[data-schedule]").forEach(HTS.renderSchedule);
  if (document.querySelector("[data-luma-event-id], [data-luma-url]")) HTS.ensureLumaCheckout();
  document.querySelectorAll("[data-next-date]").forEach(function (e) {
    var d = HTS.dates(1)[0];
    e.textContent = d ? HTS.fmtDate(d.date, true) : "coming soon";
  });

  /* top bar: shadow once scrolled, current tab kept in view on phones */
  var bar = document.querySelector(".topbar"), tabs = document.querySelector(".tabs");
  if (bar) {
    var onScroll = function () { bar.classList.toggle("scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }
  /* land at the top of every new page; clicking the current page's tab or the logo scrolls back to top */
  var nav0 = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  if (!location.hash && !(nav0 && nav0.type === "back_forward")) window.scrollTo(0, 0);
  document.querySelectorAll('.tab[aria-current], .topbar a.mark[href="#top"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" });
      if (location.hash) try { history.replaceState(null, "", location.pathname + location.search); } catch (_) {}
    });
  });
  var cur = tabs && tabs.querySelector("[aria-current]");
  if (cur && tabs.scrollWidth > tabs.clientWidth) tabs.scrollLeft = cur.offsetLeft - (tabs.clientWidth - cur.offsetWidth) / 2;

  /* home page: highlight the tab for the section on screen */
  if (tabs && "IntersectionObserver" in window) {
    var links = {};
    tabs.querySelectorAll('a[href^="#"]').forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var ids = Object.keys(links).filter(function (id) { return document.getElementById(id); });
    if (ids.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var a = links[e.target.id];
          if (e.isIntersecting) { tabs.querySelectorAll(".active").forEach(function (x) { x.classList.remove("active"); }); a.classList.add("active"); }
          else a.classList.remove("active");
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      ids.forEach(function (id) { io.observe(document.getElementById(id)); });
    }
  }

  /* home: training → practice → performance, follows hover, focus and tap */
  document.querySelectorAll("[data-stages]").forEach(function (box) {
    var btns = box.querySelectorAll(".st"), ind = box.querySelector(".st-ind"), panel = box.querySelector(".st-panel");
    function pick(b) {
      btns.forEach(function (x) { x.setAttribute("aria-selected", String(x === b)); });
      var we = b.classList.contains("we");
      ind.style.width = b.offsetWidth + "px"; ind.style.transform = "translateX(" + b.offsetLeft + "px)";
      ind.classList.toggle("we", we);
      panel.innerHTML = '<span class="st-tag' + (we ? " we" : "") + '">' + b.dataset.tag + "</span><p>" + b.dataset.text + "</p>";
      panel.classList.remove("fade"); void panel.offsetWidth; panel.classList.add("fade");
    }
    btns.forEach(function (b) {
      b.addEventListener("mouseenter", function () { pick(b); });
      b.addEventListener("focus", function () { pick(b); });
      b.addEventListener("click", function () { pick(b); });
    });
    pick(btns[0]);
    window.addEventListener("resize", function () { var sel = box.querySelector('.st[aria-selected="true"]'); if (sel) pick(sel); });
  });

  /* arriving from another page with #section: land exactly on it once fonts and dates have rendered */
  if (location.hash.length > 1) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) {
      var settle = function () { target.scrollIntoView({ block: "start" }); };
      requestAnimationFrame(settle);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { requestAnimationFrame(settle); });
      window.addEventListener("load", function () { requestAnimationFrame(settle); }, { once: true });
    }
  }

  /* on the home page, links to home sections jump in place instead of reloading */
  if (document.getElementById("programs")) {
    document.querySelectorAll('a[href^="index.html#"]').forEach(function (a) { a.setAttribute("href", a.getAttribute("href").slice(10)); });
  }

  /* pricing: "Email this estimate" opens the form right below, prefilled with the live numbers */
  var openEst = document.querySelector("[data-open-estimate]"), estForm = document.getElementById("estimate");
  if (openEst && estForm) {
    function reveal() {
      var tb = document.querySelector("[data-tally]"), wasShut = tb && tb.querySelector(".tally-body") && !tb.classList.contains("open");
      if (wasShut) { tb.classList.add("open"); var cue = tb.querySelector(".tally-cue"); if (cue) cue.setAttribute("aria-expanded", "true"); }
      estForm.hidden = false; openEst.setAttribute("aria-expanded", "true");
      setTimeout(function () { estForm.scrollIntoView({ behavior: "smooth", block: "center" }); }, wasShut ? 650 : 0);
      setTimeout(function () { var f = estForm.querySelector("input:not([type=hidden])"); if (f) f.focus({ preventScroll: true }); }, 350);
    }
    openEst.addEventListener("click", reveal);
    if (location.hash === "#estimate") reveal();
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href="#estimate"]');
      if (a) { e.preventDefault(); reveal(); }
    });
    window.addEventListener("hashchange", function () { if (location.hash === "#estimate") reveal(); });
    estForm.htsExtra = function () {
      var rows = document.querySelectorAll(".vpath li"), lines = [];
      rows.forEach(function (li) {
        var name = li.querySelector("b").childNodes[0].textContent.trim(), tot = li.querySelector(".tot");
        lines.push(name + ": " + (tot ? tot.textContent.trim() : ""));
      });
      var n = document.getElementById("tally-n").value;
      var tr = +n >= HTS.teamRate.min ? "\nTeam rate: " + Math.round(HTS.teamRate.off * 100) + "% off Kickoff, Pilot and Full Program (included above)" : "";
      return { _subject: "Pricing estimate for " + n + " people", estimate: "Founding rates for " + n + " people\n" + lines.join("\n") + tr };
    };
  }

  /* home: per-person tally for the pricing path */
  document.querySelectorAll("[data-tally]").forEach(function (box) {
    var inp = box.querySelector("input"), tots = box.querySelectorAll("[data-pp]");
    function money(v) { return "$" + Math.round(v).toLocaleString("en-US"); }
    function draw() {
      var n = Math.max(1, Math.min(200, parseInt(inp.value, 10) || 1));
      var team = n >= HTS.teamRate.min, off = team ? HTS.teamRate.off : 0;
      tots.forEach(function (t) {
        var d = t.hasAttribute("data-disc") && team;
        t.textContent = money(n * +t.dataset.pp * (d ? 1 - off : 1)) + (t.dataset.suffix || "");
        t.classList.toggle("disc-on", d);
        t.classList.remove("tick"); void t.offsetWidth; t.classList.add("tick");
      });
      var full = box.querySelector("[data-full]"), sv = box.querySelector("[data-save]"), nn = box.querySelector("[data-n]");
      if (full && sv) { sv.textContent = money(n * (+full.dataset.next - +full.dataset.pp * (1 - off))) + " less"; nn.textContent = n === 1 ? "1 person" : n + " people"; }
      var note = box.querySelector("[data-team-note]");
      if (note) {
        var t = HTS.teamRate, pct = Math.round(t.off * 100) + "%";
        if (n > t.max) note.innerHTML = "<b>Team rate applied:</b> " + pct + " off Kickoff, Pilot and Full Program. Over " + t.max + " people? <a href=\"custom.html\">Ask us for a cohort quote</a>.";
        else if (team) note.innerHTML = "<b>Team rate unlocked:</b> " + pct + " off Kickoff, Pilot and Full Program for teams of " + t.min + "–" + t.max + ".";
        else if (n >= t.min - 5) note.innerHTML = "Add " + (t.min - n) + " more " + (t.min - n === 1 ? "person" : "people") + " to unlock the team rate: " + pct + " off Kickoff, Pilot and Full Program.";
        else note.innerHTML = "";
        note.hidden = !note.innerHTML;
        note.classList.toggle("on", team);
      }
      document.querySelectorAll(".est-lead [data-n]").forEach(function (e) { e.textContent = n === 1 ? "1 person" : n + " people"; });
    }
    box.querySelectorAll("[data-step]").forEach(function (b) {
      b.addEventListener("click", function () { inp.value = Math.max(1, Math.min(200, (parseInt(inp.value, 10) || 1) + +b.dataset.step)); draw(); });
    });
    inp.addEventListener("input", function () { if (inp.value !== "") draw(); });
    inp.addEventListener("change", function () { inp.value = Math.max(1, Math.min(200, parseInt(inp.value, 10) || 1)); draw(); });
    draw();
  });

  /* How it works: light the steps in order, then react to hover, focus and tap */
  document.querySelectorAll("[data-flow]").forEach(function (flow) {
    var cards = flow.querySelectorAll("li[data-step]");
    var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var byStep = {}; cards.forEach(function (c) { byStep[c.dataset.step] = c; });

    // 1 · prompt that types itself
    var tt = flow.querySelector(".typer-t");
    var asks = ["Telling my VP the date slipped", "Asking for two more engineers", "Saying no to a senior engineer", "My first performance review", "Asking him to stay late, again", "Pushing back on the customer"];
    if (tt && !still) {
      var ai = 0, ci = asks[0].length, dir = -1;
      setInterval(function () {
        var w = asks[ai];
        ci += dir; tt.textContent = w.slice(0, Math.max(0, ci));
        if (dir < 0 && ci <= 0) { ai = (ai + 1) % asks.length; dir = 1; }
        else if (dir > 0 && ci >= asks[ai].length) { dir = 0; setTimeout(function () { dir = -1; }, 1600); }
      }, 55);
    }

    // 2 · pushback bubble cycles while the card is active
    var actor = byStep.actor, pb = actor && actor.querySelector(".pb-pop"), pbT = null, pbI = 0;
    var lines = ["“Why am I only hearing about this now?”", "“That's not what you said last week.”", "“So what are you actually asking me?”", "“…”"];
    function pbOn() { if (!actor) return; actor.classList.add("show-pb"); if (still || pbT) return; pbT = setInterval(function () { pbI = (pbI + 1) % lines.length; pb.textContent = lines[pbI]; }, 1600); }
    function pbOff() { if (!actor) return; actor.classList.remove("show-pb"); clearInterval(pbT); pbT = null; }

    // 3 · each beat lights up its sentence in the ask
    var beats = flow.querySelectorAll(".quad em"), marks = flow.querySelectorAll(".story-p mark"), sp = flow.querySelector(".story-p");
    function beat(i) {
      beats.forEach(function (o) { o.classList.toggle("sel", +o.dataset.b === i); });
      marks.forEach(function (m) { m.classList.toggle("on", +m.dataset.b === i); });
      if (sp) sp.classList.toggle("focusing", i >= 0);
    }
    beats.forEach(function (q) {
      var i = +q.dataset.b;
      q.addEventListener("mouseenter", function () { beat(i); }); q.addEventListener("focus", function () { beat(i); });
      q.addEventListener("click", function (e) { e.stopPropagation(); beat(i); });
    });
    marks.forEach(function (m) { m.addEventListener("mouseenter", function () { beat(+m.dataset.b); }); });
    var story = byStep.story;
    if (story) story.addEventListener("mouseleave", function () { beat(-1); });

    // 4 · flip card
    var again = byStep.again;
    function flip(on) { if (again) again.classList.toggle("flipped", on); }

    // hover, focus and tap on each card
    cards.forEach(function (c) {
      c.addEventListener("mouseenter", function () { c.classList.add("focus"); if (c === actor) pbOn(); if (c === again) flip(true); });
      c.addEventListener("mouseleave", function () { c.classList.remove("focus"); if (c === actor) pbOff(); if (c === again) flip(false); });
      c.addEventListener("focus", function () { if (c === actor) pbOn(); if (c === again) flip(true); });
      c.addEventListener("blur", function () { if (c === actor) pbOff(); if (c === again) flip(false); });
      c.addEventListener("click", function () {
        if (c === actor) { actor.classList.contains("show-pb") ? pbOff() : pbOn(); }
        if (c === again) flip(!again.classList.contains("flipped"));
      });
    });

    // light up in order when the section scrolls into view
    function play() {
      flow.classList.add("played"); flow.style.setProperty("--p", 1);
      cards.forEach(function (c, i) { setTimeout(function () { c.classList.add("lit"); }, still ? 0 : 280 * i); });
      if (!still) {
        setTimeout(function () { pbOn(); setTimeout(pbOff, 2600); }, 600);
        setTimeout(function () { flip(true); setTimeout(function () { flip(false); }, 2200); }, 1300);
      }
    }
    if (still || !("IntersectionObserver" in window)) { play(); return; }
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { play(); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(flow);
  });

  /* Custom: scenario picker. Each tap previews the actor's opening line and adds the conversation to the request. */
  var sc = document.querySelector(".sc");
  if (sc) {
    var chipsEl = sc.querySelectorAll(".sc-chip"), msg = document.getElementById("cu-msg");
    var who = sc.querySelector("[data-sc-who]"), line = sc.querySelector("[data-sc-line]"), goal = sc.querySelector("[data-sc-goal]");
    var count = sc.querySelector("[data-sc-count]"), prev = sc.querySelector(".sc-preview");
    var custom = "";
    function preview(c) {
      who.textContent = c.dataset.who; line.textContent = "\u201C" + c.dataset.line + "\u201D"; goal.textContent = c.dataset.goal;
      prev.classList.remove("swap"); void prev.offsetWidth; prev.classList.add("swap");
    }
    function sync() {
      var picked = Array.prototype.filter.call(chipsEl, function (c) { return c.getAttribute("aria-pressed") === "true"; });
      count.textContent = picked.length ? picked.length + (picked.length === 1 ? " conversation" : " conversations") + " added to your request" : "Tap a conversation to add it";
      if (msg) {
        var listed = picked.map(function (c) { return "\u2022 " + c.textContent.trim(); }).join("\n");
        msg.value = listed + (listed && custom ? "\n\n" : "") + custom;
      }
    }
    chipsEl.forEach(function (c) {
      c.addEventListener("mouseenter", function () { preview(c); });
      c.addEventListener("focus", function () { preview(c); });
      c.addEventListener("click", function () {
        c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") === "true" ? "false" : "true");
        preview(c); sync();
      });
    });
    if (msg) msg.addEventListener("input", function () {
      custom = msg.value.split("\n").filter(function (l) { return l.indexOf("\u2022 ") !== 0; }).join("\n").replace(/^\n+/, "");
    });
  }

  /* the belief: underline "great storyteller" once it scrolls into view */
  document.querySelectorAll(".creed").forEach(function (c) {
    if (!("IntersectionObserver" in window)) { c.classList.add("seen"); return; }
    var o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { c.classList.add("seen"); o.disconnect(); } }, { threshold: 0.5 });
    o.observe(c);
  });

  /* rotating reason: width locked to the longest word so nothing else moves */
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".rot[data-words]").forEach(function (el) {
    var words = el.dataset.words.split("|"), i = 0, inner = el.firstElementChild;
    function lock() {
      var probe = document.createElement("span"); probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
      el.appendChild(probe); var w = 0;
      words.forEach(function (x) { probe.textContent = x + "."; w = Math.max(w, probe.getBoundingClientRect().width); });
      el.removeChild(probe); el.style.width = Math.ceil(w) + "px";
    }
    lock(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(lock);
    window.addEventListener("resize", lock);
    if (reduce) return;
    setInterval(function () {
      i = (i + 1) % words.length; inner.className = "out";
      setTimeout(function () { inner.textContent = words[i] + "."; inner.className = "in"; }, 200);
    }, 1050);
  });

  /* phone bar: the next step stays under the thumb once you scroll past the hero */
  (function () {
    if (document.body && document.body.hasAttribute("data-chip-page")) return;
    var seatHref = "open-lab.html#dates";
    if (document.getElementById("open-lab")) seatHref = "#open-lab";
    else if (document.getElementById("dates")) seatHref = "#dates";
    var bar = document.createElement("nav");
    bar.className = "mbar"; bar.setAttribute("aria-label", "Next step");
    bar.innerHTML = '<a class="btn btn-hot" href="' + seatHref + '">Save a seat</a>' +
                    (document.getElementById("book") ? '<a class="btn btn-blue" href="#book">Pick a time</a>' : '<a class="btn btn-blue" href="demo.html">Book a demo</a>');
    document.body.appendChild(bar);
    function scheduleInView() {
      var sched = document.getElementById("dates") || document.querySelector("[data-schedule]");
      if (!sched) return false;
      var box = sched.closest("section") || sched;
      var r = box.getBoundingClientRect();
      return r.top < window.innerHeight * 0.62 && r.bottom > 140;
    }
    function check() {
      var foot = Array.prototype.filter.call(document.querySelectorAll("footer"), function (f) { return f.offsetParent !== null; })[0];
      var past = window.scrollY > 480;
      var nearFoot = foot && foot.getBoundingClientRect().top < window.innerHeight - 40;
      /* Hide the bar while the session buttons are on screen, so it does not cover Save a seat. */
      bar.classList.toggle("up", past && !nearFoot && !scheduleInView());
    }
    window.addEventListener("scroll", check, { passive: true }); check();
  })();

  /* social icons: show the ones with a link */
  document.querySelectorAll("[data-social]").forEach(function (a) {
    var u = HTS.social && HTS.social[a.dataset.social];
    if (u) { a.href = u; a.hidden = false; } else { a.hidden = true; }
  });

  /* Save a seat stays on this page when the schedule is already here.
     Older links used #register for the on-site form. That form is retired.
     #register now lands on the dates. A page without dates goes to Open Lab. */
  (function () {
    var localDates = document.getElementById("open-lab") ? "#open-lab" : (document.getElementById("dates") ? "#dates" : "");
    document.querySelectorAll('a[href="open-lab.html"], a[href="open-lab.html#dates"], a[href="open-lab.html#register"], a[href="#register"]').forEach(function (a) {
      var t = (a.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
      var seat = a.classList.contains("seat") || t.indexOf("save") === 0 || t.indexOf("save a seat") !== -1 || t.indexOf("save my free") === 0;
      if (!seat) return;
      if (localDates) a.setAttribute("href", localDates);
      else if (a.getAttribute("href") === "#register" || a.getAttribute("href") === "open-lab.html" || a.getAttribute("href") === "open-lab.html#register") a.setAttribute("href", "open-lab.html#dates");
    });
    if (location.hash === "#register" && !document.getElementById("register")) {
      if (localDates) {
        var alias = document.querySelector(localDates);
        if (alias && !alias.querySelector("#register")) {
          var span = document.createElement("span");
          span.id = "register";
          span.className = "anchor-alias";
          span.setAttribute("aria-hidden", "true");
          alias.insertBefore(span, alias.firstChild);
        }
      } else {
        location.replace("open-lab.html#dates");
      }
    }
  })();

  /* Open a Luma checkout for the session. The real luma.com URL stays on
     the link, so the click still works if the widget script does not. */
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest("a[data-luma-url]");
    if (!a) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    HTS.stampLumaSearch();
  }, true);
  document.addEventListener("click", function (e) {
    HTS.restoreLumaSearch();
    var a = e.target && e.target.closest && e.target.closest("a[data-luma-url]");
    if (!a) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    HTS.fireSeatSaved(a);
  });

  var copy = document.getElementById("copy-email");
  if (copy) copy.addEventListener("click", function () {
    var btn = this, el = document.getElementById("email");
    function sel() { var r = document.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); btn.textContent = "Selected"; }
    try { navigator.clipboard.writeText(el.textContent).then(function () { btn.textContent = "Copied"; }, sel); } catch (e) { sel(); }
  });

  var demoHeard = document.getElementById("demo-heard");
  if (demoHeard) demoHeard.addEventListener("submit", function (ev) { ev.preventDefault(); });

  document.querySelectorAll("form[data-hts]").forEach(function (f) {
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!HTS.checkForm(f)) return;
      HTS.sendForm(f, typeof f.htsExtra === "function" ? f.htsExtra() : null);
    });
  });
  if (HTS.fillAttributionFields) HTS.fillAttributionFields(document);
});

/* rev 23: Kickoff request prefill + share */
(function () {
  document.addEventListener("click", function (e) {
    var k = e.target.closest && e.target.closest("[data-kickoff]");
    if (k) {
      var n = document.getElementById("tally-n"), m = document.getElementById("webs-msg");
      if (m) {
        var c = n ? parseInt(n.value, 10) || 1 : 1;
        m.value = "We'd like to start with a Kickoff for " + c + (c === 1 ? " person" : " people") + ". Please send available dates.";
        setTimeout(function () { var f = document.getElementById("webs-name"); if (f) f.focus({ preventScroll: true }); }, 600);
      }
    }
    var s = e.target.closest && e.target.closest("[data-share]");
    if (s && navigator.share && matchMedia("(pointer:coarse)").matches) {
      e.preventDefault();
      navigator.share({ title: "Harkness Training Solutions", text: "Live practice for hard conversations, with a trained actor.", url: "https://harknesstraining.com" }).catch(function () {});
    }
  });
})();

/* rev 27: Listen buttons appear only once the recording file exists */
(function () {
  var playing = null;
  document.querySelectorAll(".listen[data-audio]").forEach(function (b) {
    var a = new Audio(); a.preload = "metadata";
    a.addEventListener("loadedmetadata", function () { b.hidden = false; });
    a.addEventListener("ended", function () { b.classList.remove("on"); playing = null; });
    a.src = b.getAttribute("data-audio");
    b.addEventListener("click", function () {
      if (playing && playing !== a) { playing.pause(); document.querySelectorAll(".listen.on").forEach(function (x) { x.classList.remove("on"); }); }
      if (a.paused) { a.play(); b.classList.add("on"); playing = a; } else { a.pause(); b.classList.remove("on"); playing = null; }
    });
  });
})();

/* rev 28: recording players */
(function () {
  function init() {
  var cur = null;
  function fmt(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  document.querySelectorAll("[data-player]").forEach(function (card) {
    var au = card.querySelector("audio"), btn = card.querySelector(".play"), wf = card.querySelector(".wf"), tm = card.querySelector(".tm");
    var label = btn.getAttribute("aria-label"), total = tm.textContent;
    au.src = au.getAttribute("data-src");
    var bars = wf.getAttribute("data-peaks").split(",").map(function (v) {
      var b = document.createElement("b"); b.style.height = v + "%"; wf.appendChild(b); return b;
    });
    function paint() {
      var f = au.duration ? au.currentTime / au.duration : 0, k = Math.round(f * bars.length);
      bars.forEach(function (b, i) { b.classList.toggle("p", i < k); });
      wf.setAttribute("aria-valuenow", Math.round(f * 100));
      tm.textContent = au.currentTime > 0 && !au.ended ? fmt(au.currentTime) : (au.duration ? fmt(au.duration) : total);
    }
    function stop() { btn.classList.remove("on"); btn.setAttribute("aria-label", label); }
    au.addEventListener("timeupdate", paint);
    au.addEventListener("loadedmetadata", paint);
    au.addEventListener("pause", stop);
    au.addEventListener("ended", function () { stop(); au.currentTime = 0; paint(); });
    au.addEventListener("play", function () { btn.classList.add("on"); btn.setAttribute("aria-label", label.replace("Play", "Pause")); });
    btn.addEventListener("click", function () {
      if (cur && cur !== au) cur.pause();
      if (au.paused) { cur = au; au.play(); } else au.pause();
    });
    function seek(f) { if (!au.duration) return; au.currentTime = Math.min(au.duration, Math.max(0, f * au.duration)); paint(); }
    wf.addEventListener("click", function (e) {
      var r = wf.getBoundingClientRect(); seek((e.clientX - r.left) / r.width);
      if (au.paused) { if (cur && cur !== au) cur.pause(); cur = au; au.play(); }
    });
    wf.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); au.currentTime += e.key === "ArrowRight" ? 3 : -3; paint(); }
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); btn.click(); }
    });
  });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

/* rev 32: tapping anywhere on a Take card plays or pauses it */
(function () {
  function init() {
    document.querySelectorAll("[data-player]").forEach(function (card) {
      var btn = card.querySelector(".play"), au = card.querySelector("audio");
      au.addEventListener("play", function () { card.classList.add("is-playing"); });
      au.addEventListener("pause", function () { card.classList.remove("is-playing"); });
      card.addEventListener("click", function (e) {
        if (e.target.closest(".play, .wf, a, button")) return;
        if (window.getSelection && String(window.getSelection()).length) return;
        btn.click();
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

/* rev 39: pricing opens on hover (or tap); send-to-manager menu that works without a mail app */
(function () {
  function init() {
    document.querySelectorAll("[data-tally]").forEach(function (box) {
      var cue = box.querySelector(".tally-cue"), t = null;
      if (!box.querySelector(".tally-body")) return;
      box.classList.add("collapsible");
      function open() { box.classList.add("open"); if (cue) cue.setAttribute("aria-expanded", "true"); }
      function close() { box.classList.remove("open"); if (cue) cue.setAttribute("aria-expanded", "false"); }
      var canHover = window.matchMedia && matchMedia("(hover:hover) and (pointer:fine)").matches;
      // Hover opens it. It stays open after that, so the buttons below never jump while you move to them.
      var manual = false;
      if (canHover) box.addEventListener("mouseenter", function () { if (!manual) t = setTimeout(open, 120); });
      if (canHover) box.addEventListener("mouseleave", function () { clearTimeout(t); });
      if (cue) cue.addEventListener("click", function (e) { e.stopPropagation(); clearTimeout(t); manual = true; box.classList.contains("open") ? close() : open(); });
      box.querySelector(".tally-head").addEventListener("click", function (e) { if (!e.target.closest(".tally-cue")) open(); });
      box.addEventListener("focusin", function (e) { if (!e.target.closest(".tally-cue")) open(); });
      var inp = box.querySelector("input"); if (inp) inp.addEventListener("input", open);
      if (location.hash === "#programs" || location.hash === "#estimate") open();
    });

    var btn = document.querySelector("[data-share-menu]");
    if (!btn) return;
    var menu = document.getElementById("share-menu"), note = document.querySelector(".share-note");
    var subj = "Worth a look: Harkness Training";
    var body = "Harkness Training runs live practice for hard conversations, with a professional actor who pushes back. Free Open Lab every three weeks: https://harknesstraining.com";
    var enc = encodeURIComponent;
    var links = {
      gmail: "https://mail.google.com/mail/?view=cm&fs=1&su=" + enc(subj) + "&body=" + enc(body),
      outlook: "https://outlook.office.com/mail/deeplink/compose?subject=" + enc(subj) + "&body=" + enc(body),
      mailto: "mailto:?subject=" + enc(subj) + "&body=" + enc(body)
    };
    menu.querySelectorAll("a[data-share-to]").forEach(function (a) { a.href = links[a.dataset.shareTo]; });
    function show(on) { menu.hidden = !on; btn.setAttribute("aria-expanded", on ? "true" : "false"); }
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (navigator.share && matchMedia("(pointer:coarse)").matches) {
        navigator.share({ title: subj, text: body.replace(/: https:\/\/harknesstraining\.com$/, "."), url: "https://harknesstraining.com" }).catch(function () {});
        return;
      }
      show(menu.hidden);
    });
    menu.addEventListener("click", function (e) {
      var it = e.target.closest("[data-share-to]"); if (!it) return;
      if (it.dataset.shareTo === "copy") {
        var done = function () { note.textContent = "Link copied. Paste it into a message to your manager."; };
        var fail = function () { note.textContent = "Copy this link: https://harknesstraining.com"; };
        try { navigator.clipboard.writeText(subj + "\n\n" + body).then(done, fail); } catch (_) { fail(); }
      }
      show(false);
    });
    document.addEventListener("click", function (e) { if (!menu.hidden && !e.target.closest(".share-wrap")) show(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { show(false); btn.focus(); } });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

/* rev 43: hero rotators (consequence and verb) and the function cards */
(function () {
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function init() {
    document.querySelectorAll(".cyc[data-cycle]").forEach(function (el) {
      var words = el.dataset.cycle.split("|"), dot = el.dataset.dot || "", i = 0, inner = el.firstElementChild;
      var inline = !el.classList.contains("cyc-red");
      function measure(t) {
        var p = document.createElement("span"); p.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
        p.textContent = t; el.appendChild(p); var w = p.getBoundingClientRect().width; el.removeChild(p); return Math.ceil(w);
      }
      function fit() { if (inline) el.style.width = measure(inner.textContent) + "px"; }
      fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
      window.addEventListener("resize", function () { if (inline) el.style.width = measure(inner.textContent) + "px"; });
      if (still) return;
      function step() {
        i = (i + 1) % words.length;
        inner.classList.add("cyc-out");
        setTimeout(function () {
          inner.textContent = words[i] + dot;
          if (inline) el.style.width = measure(inner.textContent) + "px";
          inner.classList.remove("cyc-out"); inner.classList.add("cyc-pre");
          void inner.offsetWidth; inner.classList.remove("cyc-pre");
        }, 350);
      }
      setTimeout(function () { step(); setInterval(step, 2600); }, 2600 + (+el.dataset.offset || 0));
    });

    // function cards: hover flips on desktop; on touch the first tap flips, the second opens Custom
    var touch = window.matchMedia && matchMedia("(hover: none)").matches;
    document.querySelectorAll(".deck .dcard").forEach(function (c, _, all) {
      c.addEventListener("click", function (e) {
        if (!touch || c.classList.contains("flip")) return;
        e.preventDefault();
        Array.prototype.forEach.call(all, function (o) { o.classList.remove("flip"); });
        c.classList.add("flip");
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

/* rev 48: silent session loop. Fetch once it is near the viewport, play while at
   least half the frame is visible, pause when it scrolls away or the tab hides. */
(function () {
  function init() {
    var v = document.querySelector("[data-hts-video]");
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    if (window.matchMedia("(max-width: 600px)").matches) {
      v.poster = v.poster.replace("hts-session-loop-poster", "hts-session-loop-4x5-poster");
    }
    var sawPlay = false, sawEnd = false, furthest = 0;
    v.addEventListener("playing", function () {
      if (sawPlay) return;
      sawPlay = true;
      htsEvent("session_video_play");
    });
    function markComplete() {
      if (sawEnd) return;
      sawEnd = true;
      htsEvent("session_video_complete");
    }
    v.addEventListener("ended", markComplete);
    v.addEventListener("timeupdate", function () {
      if (sawEnd || !v.duration || !isFinite(v.duration)) return;
      if (v.currentTime > furthest) furthest = v.currentTime;
      if (furthest > v.duration - 0.5 && v.currentTime + 1 < furthest) markComplete();
    });
    var inView = false;
    function load() {
      if (v.dataset.loaded) return;
      v.dataset.loaded = "1";
      v.querySelectorAll("source[data-src]").forEach(function (s) { s.src = s.dataset.src; });
      v.load();
    }
    function play() {
      load();
      var p = v.play();
      if (p && p.catch) p.catch(function (err) {
        if (!err || err.name === "AbortError") return;
        v.controls = true;
      });
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.controls = true;
      v.preload = "metadata";
      v.autoplay = false;
      load();
      return;
    }
    if (!("IntersectionObserver" in window)) { play(); return; }
    var pre = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { load(); pre.disconnect(); }
    }, { rootMargin: "300px 0px" });
    pre.observe(v);
    var steps = [];
    for (var i = 0; i <= 20; i++) steps.push(i / 20);
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        inView = e.intersectionRatio >= 0.5;
        if (inView && !document.hidden) play();
        else if (!v.paused) v.pause();
      });
    }, { threshold: steps }).observe(v);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) v.pause();
      else if (inView) play();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

/* Hero film on Open Lab and Custom. Each page sets its own sources.
   Desktop 1280x720, phone 640x800. Not the homepage session loop. */
(function () {
  function init() {
    var v = document.querySelector("[data-ol-film]");
    if (!v) return;
    var mobile = window.matchMedia("(max-width: 600px)").matches;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.setAttribute("playsinline", "");
    if (mobile && v.getAttribute("data-poster-mobile")) v.poster = v.getAttribute("data-poster-mobile");
    if (reduce) return;
    v.querySelectorAll("source[data-src]").forEach(function (s) { s.src = s.dataset.src; });
    v.load();
    function play() {
      var pr = v.play();
      if (pr && pr.catch) pr.catch(function () {});
    }
    if (!("IntersectionObserver" in window)) { play(); return; }
    var seen = false;
    new IntersectionObserver(function (es) {
      var on = es.some(function (e) { return e.isIntersecting && e.intersectionRatio >= 0.25; });
      if (on && !document.hidden) { seen = true; play(); }
      else if (!v.paused) v.pause();
    }, { threshold: [0, 0.25, 0.6] }).observe(v);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) v.pause();
      else if (seen) play();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

/* rev 50: GA4 events. The gtag snippet lives in each page's head. If an ad
   blocker stops it, these calls do nothing and the page still works. */
function htsEvent(name, params) {
  try {
    if (typeof window.gtag !== "function") return;
    window.gtag("event", name, params || {});
  } catch (e) {}
}
function htsPagePath() {
  return location.pathname.replace(/^\//, "") || "home";
}
/* A site form is a demo request when its subject says so, or it is marked
   data-demo-request. Other forms (Open Lab, estimate, contact, custom) are not. */
function htsIsDemoRequest(form, data) {
  if (form && form.hasAttribute && form.hasAttribute("data-demo-request")) return true;
  return /\bdemo\b/i.test((data && data._subject) || "");
}
function htsDemoRequest(pagePath, heard) {
  var params = { page_path: pagePath || htsPagePath() };
  if (HTS.isChipVisit()) params.source = "chip";
  var heardAbout = HTS.clipHeard(heard);
  if (heardAbout) params.heard_about = heardAbout;
  htsEvent("demo_request", HTS.withChipTags(params));
}
/* The Book form on demo.html is Google's appointment schedule inside the
   embed. Validation and the Book button stay in that frame, so a click on
   our "Book a demo" link is not a submission. Count it only if the frame
   tells the page the booking was confirmed. */
function htsCalendarBookingConfirmed(data) {
  var s = "";
  if (typeof data === "string") s = data;
  else if (data && typeof data === "object") s = data.event || data.type || data.status || "";
  if (typeof s !== "string") return false;
  s = s.toLowerCase();
  return s === "booking_confirmed" || s === "appointment_booked" || s === "event_scheduled" || s.indexOf("booking confirmed") !== -1;
}
(function () {
  if (!/(^|\/)demo(\.html)?$/.test(location.pathname)) return;
  window.addEventListener("message", function (e) {
    try {
      if (e.origin !== "https://calendar.google.com") return;
      if (!htsCalendarBookingConfirmed(e.data)) return;
      var page = htsPagePath();
      var heard = HTS.heardAboutValue();
      htsDemoRequest(page, heard);
      HTS.passDemoHeard(page, heard);
    } catch (err) {}
  });
})();
(function () {
  var named = /^(save a seat|book a demo|book a 20-minute demo|book a 30-minute demo|try it free at open lab|pick a time|pick a time for a demo)$/i;
  function labelOf(el) {
    return (el.textContent || "").replace(/\s+/g, " ").trim();
  }
  function locationOf(el) {
    if (el.closest(".mbar")) return "sticky bar";
    if (el.closest("nav.tabs, .topbar nav")) return "nav";
    if (el.closest(".topbar")) return "header";
    if (el.closest("footer")) return "footer";
    if (el.closest(".hero")) return "hero";
    var sec = el.closest("section");
    if (!sec) return "page";
    if (sec.id) return sec.id;
    var eye = sec.querySelector(".eyebrow");
    if (eye) return eye.textContent.replace(/\s+/g, " ").trim().toLowerCase();
    return "page";
  }
  document.addEventListener("click", function (e) {
    try {
      var el = e.target && e.target.closest && e.target.closest("a, button");
      if (!el) return;
      if (el.hasAttribute("data-cta-label")) {
        htsEvent("cta_click", HTS.withChipTags({
          label: el.getAttribute("data-cta-label"),
          location: el.getAttribute("data-cta-location") || locationOf(el)
        }));
        return;
      }
      var label = labelOf(el);
      if (!el.hasAttribute("data-demo") && !named.test(label)) return;
      htsEvent("cta_click", HTS.withChipTags({ label: label, location: locationOf(el) }));
    } catch (err) {}
  });
})();
