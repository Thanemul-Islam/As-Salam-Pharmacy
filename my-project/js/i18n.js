/* As-Salam Pharmacy — language switching (English / Español / বাংলা)

   How it works
   • The HTML stays in English. On load (and whenever the visitor switches language) this script walks the page,
     remembers every piece of English text, and swaps in the translation from js/lang-es.js or js/lang-bn.js.
   • A translation is looked up by its English text, so a string with no entry simply stays English.
   • Headings / sentences that contain markup (<em>, <b>, <a>) are translated as a whole, markup included.
   • Dictionaries load only for the chosen language (a tiny inline snippet in each page's <head> does that).
*/
(function () {
  "use strict";

  var SUPPORTED = ["en", "es", "bn"];
  var ATTRS = ["placeholder", "aria-label", "alt", "title"];
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, SVG: 1, IFRAME: 1, CODE: 1, TEXTAREA: 1 };
  var records = [];
  var lang = "en";
  var DICT = (window.I18N_DICT = window.I18N_DICT || {});

  try {
    var saved = localStorage.getItem("lang");
    if (SUPPORTED.indexOf(saved) > -1) lang = saved;
  } catch (e) {}

  function norm(s) {
    return String(s).replace(/\s+/g, " ").trim();
  }
  function hasLetters(s) {
    return /[A-Za-zÀ-ɏঀ-৿]/.test(s);
  }
  function isIcon(el) {
    return el.tagName === "I" && /(^|\s)ri-/.test(el.className);
  }
  function hasText(el) {
    return /\S/.test(el.textContent);
  }

  /* ---------- collect everything translatable (called once, on the pristine English DOM) ---------- */
  function collect(el) {
    if (SKIP_TAGS[el.tagName] || el.hasAttribute("data-no-i18n")) return;

    // never let translation change what a <select> submits
    if (el.tagName === "OPTION" && !el.hasAttribute("value")) el.setAttribute("value", el.textContent.trim());

    ATTRS.forEach(function (a) {
      var v = el.getAttribute(a);
      if (v && hasLetters(v) && !(a === "title" && el === document.documentElement)) {
        records.push({ t: "attr", el: el, attr: a, key: norm(v), orig: v });
      }
    });

    var mixed = false,
      directText = false;
    Array.prototype.forEach.call(el.childNodes, function (c) {
      if (c.nodeType === 3 && /\S/.test(c.nodeValue)) directText = true;
      if (c.nodeType === 1 && !isIcon(c) && (hasText(c) || c.tagName === "BR")) mixed = true;
    });

    if (el.hasAttribute("data-split") || (directText && mixed)) {
      var html = norm(el.innerHTML);
      if (hasLetters(html)) records.push({ t: "html", el: el, key: html, orig: el.innerHTML });
      return;
    }

    Array.prototype.forEach.call(el.childNodes, function (c) {
      if (c.nodeType === 3) {
        var k = norm(c.nodeValue);
        if (k && hasLetters(k)) records.push({ t: "text", node: c, key: k, orig: c.nodeValue });
      } else if (c.nodeType === 1) {
        collect(c);
      }
    });
  }

  function init() {
    records = [];
    collect(document.body);
    // page title + meta description
    records.push({ t: "title", key: norm(document.title), orig: document.title });
    var meta = document.querySelector('meta[name="description"]');
    if (meta) records.push({ t: "meta", el: meta, key: norm(meta.content), orig: meta.content });
    apply();
  }

  /* Bengali glyphs aren't in the site fonts — load Noto Sans Bengali only when it's needed */
  function ensureFont() {
    if (lang !== "bn" || document.getElementById("bn-font")) return;
    var l = document.createElement("link");
    l.id = "bn-font";
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;500;600;700;800&display=swap";
    document.head.appendChild(l);
  }

  /* ---------- apply the current language ---------- */
  function apply() {
    var d = lang === "en" ? null : DICT[lang] || {};
    records.forEach(function (r) {
      var val = d ? d[r.key] : undefined;
      if (r.t === "text") {
        if (val === undefined) r.node.nodeValue = r.orig;
        else {
          var lead = /^\s/.test(r.orig) ? " " : "";
          var trail = /\s$/.test(r.orig) ? " " : "";
          r.node.nodeValue = lead + val + trail;
        }
      } else if (r.t === "html") {
        r.el.innerHTML = val === undefined ? r.orig : val;
        if (r.el.hasAttribute("data-split") && window.SITE) window.SITE.splitEl(r.el);
      } else if (r.t === "attr") {
        r.el.setAttribute(r.attr, val === undefined ? r.orig : val);
      } else if (r.t === "title") {
        document.title = val === undefined ? r.orig : val;
      } else if (r.t === "meta") {
        r.el.setAttribute("content", val === undefined ? r.orig : val);
      }
    });
    document.documentElement.lang = lang;
    ensureFont();
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      var on = b.getAttribute("data-lang") === lang;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
    });
  }

  /* ---------- translate a dynamic string (templates use {name} placeholders) ---------- */
  function t(key, vars) {
    var d = lang === "en" ? null : DICT[lang];
    var s = d && d[key] !== undefined ? d[key] : key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(vars[k]); });
    return s;
  }

  /* ---------- switch language (loads the dictionary on first use) ---------- */
  function set(next) {
    if (SUPPORTED.indexOf(next) < 0 || next === lang) return;
    function done() {
      lang = next;
      try { localStorage.setItem("lang", next); } catch (e) {}
      apply();
      if (window.SITE && window.SITE.paintStatus) window.SITE.paintStatus();
      document.dispatchEvent(new CustomEvent("langchange", { detail: next }));
    }
    if (next === "en" || DICT[next]) return done();
    var s = document.createElement("script");
    s.src = "js/lang-" + next + ".js?v=20261210";
    s.onload = done;
    s.onerror = function () { console.error("Could not load language file for " + next); };
    document.head.appendChild(s);
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-lang]");
    if (b) set(b.getAttribute("data-lang"));
  });

  /* debug helper: list every English string on this page that has no translation yet */
  function missing(l) {
    var d = DICT[l] || {};
    return records
      .filter(function (r) { return d[r.key] === undefined; })
      .map(function (r) { return r.key; })
      .filter(function (k, i, a) { return a.indexOf(k) === i; });
  }

  window.I18N = {
    init: init,
    t: t,
    set: set,
    lang: function () { return lang; },
    keys: function () { return records.map(function (r) { return r.key; }); },
    missing: missing,
  };
})();
