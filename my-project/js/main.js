/* As-Salam Pharmacy — site behaviour (no dependencies)
   - shared header / footer (so every page stays in sync, works from file:// too)
   - live "open now" status
   - scroll reveals, count-ups, spotlight cards, tilt, slider, FAQ, filters, forms
*/
(function () {
  "use strict";

  var PHONE = "(718) 291-0717";
  var PHONE_HREF = "tel:+17182910717";
  var EMAIL = "assalamrxstore@gmail.com";
  var ADDRESS = "147-26 Hillside Ave, Jamaica, NY 11435";
  var MAPS_LINK =
    "https://www.google.com/maps/dir//147-26+Hillside+Ave.,+Jamaica,+NY+11435/@40.7058539,-73.8910078,12z/data=!4m8!4m7!1m0!1m5!1m1!1s0x89c260c36391d265:0xb47c919df1a0b2c8!2m2!1d-73.8086309!2d40.7059049";
  var MAP_EMBED =
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d6049.101826504588!2d-73.81118718804188!3d40.705887237869995!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c260c36391d265%3A0xb47c919df1a0b2c8!2sAs%20Salam%20Pharmacy%20Inc.!5e0!3m2!1sen!2sus!4v1739312550990!5m2!1sen!2sus";

  var NAV = [
    { id: "home", href: "index.html", label: "Home", n: "01" },
    { id: "about", href: "about-us.html", label: "About Us", n: "02" },
    { id: "team", href: "team.html", label: "Meet the Team", n: "03" },
    { id: "patient", href: "patient.html", label: "Patient Education", n: "04" },
    { id: "services", href: "services.html", label: "Services", n: "05" },
    { id: "pill", href: "pill.html", label: "Pill Identifier", n: "06" },
    { id: "refill", href: "refill.html", label: "Refill Medication", n: "07" },
  ];

  /* ---------- opening hours (America/New_York) ---------- */
  // JS getDay(): 0 = Sunday … 6 = Saturday. Times are decimal hours.
  var HOURS = { 0: [10.5, 18], 1: [10, 20], 2: [10, 20], 3: [10, 20], 4: [10, 20], 5: [10, 20], 6: [10, 18] };
  var FRIDAY_PRAYER = [12.5, 13.5];
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  function nyNow() {
    var parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      weekday: "short",
      hour: "numeric",
      minute: "numeric",
      hourCycle: "h23",
    }).formatToParts(new Date());
    var o = {};
    parts.forEach(function (p) {
      o[p.type] = p.value;
    });
    var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday);
    return { day: day, t: parseInt(o.hour, 10) + parseInt(o.minute, 10) / 60 };
  }
  function T(s, v) {
    return window.I18N ? window.I18N.t(s, v) : v ? s.replace(/\{(\w+)\}/g, function (_, k) { return v[k]; }) : s;
  }
  var BN_DIGITS = "০১২৩৪৫৬৭৮৯";
  function bnNum(s) {
    return String(s).replace(/\d/g, function (d) { return BN_DIGITS[d]; });
  }
  function fmt(t) {
    var h = Math.floor(t),
      m = Math.round((t - h) * 60);
    if (window.I18N && window.I18N.lang() === "bn") {
      // Bengali reads "সকাল ১০টা" (period of day first, then the hour)
      var part = h < 12 ? "সকাল" : h < 15 ? "দুপুর" : h < 19 ? "বিকাল" : "রাত";
      var h12 = h % 12 || 12;
      return part + " " + bnNum(h12) + (m ? ":" + bnNum(String(m).padStart(2, "0")) : "টা");
    }
    var ap = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return h + (m ? ":" + String(m).padStart(2, "0") : "") + " " + ap;
  }
  function getStatus() {
    var n = nyNow(),
      h = HOURS[n.day];
    if (n.t >= h[0] && n.t < h[1]) {
      if (n.day === 5 && n.t >= FRIDAY_PRAYER[0] && n.t < FRIDAY_PRAYER[1])
        return { open: false, text: T("Closed for Friday prayer · back {time}", { time: fmt(FRIDAY_PRAYER[1]) }) };
      if (n.day === 5 && n.t < FRIDAY_PRAYER[0]) return { open: true, text: T("Open now · until {time}", { time: fmt(FRIDAY_PRAYER[0]) }) };
      return { open: true, text: T("Open now · until {time}", { time: fmt(h[1]) }) };
    }
    if (n.t < h[0]) return { open: false, text: T("Closed · opens today {time}", { time: fmt(h[0]) }) };
    var next = (n.day + 1) % 7;
    return { open: false, text: T("Closed · opens tomorrow {time}", { time: fmt(HOURS[next][0]) }) };
  }

  /* ---------- shared header & footer ---------- */
  var page = document.body.getAttribute("data-page") || "";

  function navLinks(cls) {
    return NAV.map(function (l, i) {
        var active = l.id === page ? " active" : "";
        return cls === "desk"
          ? '<a href="' + l.href + '" class="' + active.trim() + '">' + l.label + "</a>"
          : '<li><a href="' + l.href + '" class="' + active.trim() + '" style="--i:' + i + '"><small data-no-i18n>' + l.n + "</small><span>" + l.label + "</span></a></li>";
      })
      .join("");
  }

  function langHTML() {
    return (
      '<div class="lang" id="lang">' +
      '<button class="lang-btn" id="langBtn" aria-haspopup="true" aria-expanded="false" aria-label="Language"><i class="ri-global-line"></i><span data-no-i18n id="langCode">EN</span><i class="ri-arrow-down-s-line caret"></i></button>' +
      '<div class="lang-menu" id="langMenu" role="menu" data-no-i18n>' +
      '<button role="menuitemradio" data-lang="en" lang="en">English</button>' +
      '<button role="menuitemradio" data-lang="es" lang="es">Español</button>' +
      '<button role="menuitemradio" data-lang="bn" lang="bn">বাংলা</button>' +
      "</div></div>"
    );
  }

  function headerHTML() {
    return (
      '<div class="progress" id="progress"></div>' +
      '<header class="site-header" id="siteHeader">' +
      '<div class="topbar"><div class="wrap">' +
      '<div class="topbar-links">' +
      '<a href="' + PHONE_HREF + '"><i class="ri-phone-fill"></i>' + PHONE + "</a>" +
      '<a class="addr" href="' + MAPS_LINK + '" target="_blank" rel="noopener"><i class="ri-map-pin-2-fill"></i>' + ADDRESS + "</a>" +
      "</div>" +
      '<div class="status" data-status><span class="dot"></span><span data-status-text data-no-i18n>Checking hours…</span></div>' +
      "</div></div>" +
      '<div class="masthead"><div class="wrap">' +
      '<span class="mast-line"></span>' +
      '<a class="mast-brand" href="index.html" aria-label="As-Salam Pharmacy home">' +
      '<img src="assets/img/logo.png" alt="" width="96" height="96">' +
      '<span class="mast-text"><b>As-Salam Pharmacy</b><small>Pharmacy Inc. &nbsp;·&nbsp; Jamaica, NY</small></span></a>' +
      '<span class="mast-line"></span>' +
      "</div></div>" +
      '<div class="wrap header-main">' +
      '<a class="brand" href="index.html" aria-label="As-Salam Pharmacy home">' +
      '<img src="assets/img/logo-256.png" alt="" width="56" height="56">' +
      '<span class="brand-text"><b>As-Salam</b><small>Pharmacy Inc.</small></span></a>' +
      '<nav class="nav" aria-label="Main">' + navLinks("desk") + "</nav>" +
      '<div class="header-cta">' + langHTML() +
      '<a class="btn btn-gold btn-sm" href="#footer-el"><i class="ri-time-line"></i>Opening Hours</a>' +
      '<button class="burger" id="burger" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>' +
      "</div></div></header>" +
      '<aside class="mnav" id="mnav" aria-label="Menu"><ul>' + navLinks("mob") + "</ul>" +
      '<div class="mnav-foot">' +
      '<div class="status" data-status><span class="dot"></span><span data-status-text data-no-i18n></span></div>' +
      '<a href="' + PHONE_HREF + '"><i class="ri-phone-fill"></i>' + PHONE + "</a>" +
      '<a href="' + MAPS_LINK + '" target="_blank" rel="noopener"><i class="ri-map-pin-2-fill"></i>' + ADDRESS + "</a>" +
      "</div></aside>"
    );
  }

  function footerHTML() {
    return (
      '<footer class="footer on-dark" id="footer-el">' +
      '<div class="wrap footer-grid">' +
      "<div>" +
      '<a class="brand" href="index.html"><img src="assets/img/logo-256.png" alt="" width="84" height="84">' +
      '<span class="brand-text"><b>As-Salam</b><small>Pharmacy Inc.</small></span></a>' +
      '<p class="footer-about">Your trusted local pharmacy, providing personalized care, multilingual support, and fast, reliable service for all your healthcare needs!</p>' +
      '<ul class="contact-lines">' +
      '<li><i class="ri-map-pin-2-fill"></i><a href="' + MAPS_LINK + '" target="_blank" rel="noopener">' + ADDRESS + "</a></li>" +
      '<li><i class="ri-mail-fill"></i><a href="mailto:' + EMAIL + '">' + EMAIL + "</a></li>" +
      '<li><i class="ri-phone-fill"></i><a href="' + PHONE_HREF + '">' + PHONE + "</a></li>" +
      "</ul>" +
      '<div class="socials"><a href="https://www.facebook.com/AsSalamPharmacyInc/" target="_blank" rel="noopener" aria-label="Facebook"><i class="ri-facebook-circle-fill"></i></a></div>' +
      "</div>" +
      "<div>" +
      "<h4>Opening Hours</h4>" +
      '<ul class="hours" id="hours">' +
      '<li data-days="1,2,3,4,5"><span>Mon – Fri</span><span>10:00 AM – 8:00 PM</span></li>' +
      '<li data-days="5"><span>Friday Prayer</span><span>Closed 12:30 – 1:30 PM</span></li>' +
      '<li data-days="6"><span>Saturday</span><span>10:00 AM – 6:00 PM</span></li>' +
      '<li data-days="0"><span>Sunday</span><span>10:30 AM – 6:00 PM</span></li>' +
      "</ul></div>" +
      "<div>" +
      "<h4>Find Us</h4>" +
      '<ul class="contact-lines">' + NAV.map(function (l) {
        return '<li><i class="ri-arrow-right-s-line"></i><a href="' + l.href + '">' + l.label + "</a></li>";
      }).join("") +
      '<li><i class="ri-robot-2-line"></i><a href="robot.html">Our Pharmacy Robot</a></li>' +
      '<li><i class="ri-chat-smile-3-fill"></i><a href="assistant.html">Ask Our Assistant</a></li></ul>' +
      '<div class="map"><iframe src="' + MAP_EMBED + '" title="Map to As-Salam Pharmacy" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe></div>' +
      "</div></div>" +
      '<div class="copyright"><div class="wrap"><span><span data-no-i18n>&copy; ' + new Date().getFullYear() + "</span> <span>As-Salam Pharmacy Inc. All rights reserved.</span></span>" +
      "<span>Made with care in Jamaica, NY</span></div></div>" +
      "</footer>" +
      '<button class="to-top" id="toTop" aria-label="Back to top"><i class="ri-arrow-up-line"></i></button>'
    );
  }

  var hdr = document.getElementById("header");
  var ftr = document.getElementById("footer");
  if (hdr) hdr.outerHTML = headerHTML();
  if (ftr) ftr.outerHTML = footerHTML();

  /* ---------- status + today's hours ---------- */
  function paintStatus() {
    var s = getStatus();
    document.querySelectorAll("[data-status]").forEach(function (el) {
      el.classList.toggle("open", s.open);
      el.classList.toggle("closed", !s.open);
      el.querySelector("[data-status-text]").textContent = s.text;
    });
    var d = nyNow().day;
    document.querySelectorAll("#hours li").forEach(function (li) {
      li.classList.toggle("today", li.getAttribute("data-days").split(",").indexOf(String(d)) > -1);
    });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- header scroll state, progress, back-to-top ---------- */
  var header = document.getElementById("siteHeader");
  var progress = document.getElementById("progress");
  var toTop = document.getElementById("toTop");
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle("scrolled", y > 24);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = "scaleX(" + (max > 0 ? Math.min(y / max, 1) : 0) + ")";
    if (toTop) toTop.classList.toggle("show", y > 700);
    ticking = false;
  }
  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(onScroll);
      }
    },
    { passive: true }
  );
  onScroll();
  if (toTop)
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

  /* ---------- mobile menu ---------- */
  var burger = document.getElementById("burger");
  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    document.body.style.overflow = open ? "hidden" : "";
    if (burger) {
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", T(open ? "Close menu" : "Open menu"));
    }
  }
  if (burger)
    burger.addEventListener("click", function () {
      setMenu(!document.body.classList.contains("menu-open"));
    });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });
  document.querySelectorAll("#mnav a").forEach(function (a) {
    a.addEventListener("click", function () {
      setMenu(false);
    });
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 1240) setMenu(false);
  });

  /* ---------- language picker ---------- */
  var langBtn = document.getElementById("langBtn");
  var langMenu = document.getElementById("langMenu");
  function setLangMenu(open) {
    if (!langMenu) return;
    langMenu.classList.toggle("open", open);
    langBtn.setAttribute("aria-expanded", String(open));
  }
  if (langBtn) {
    langBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      setLangMenu(!langMenu.classList.contains("open"));
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest("#lang")) setLangMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setLangMenu(false);
    });
    langMenu.addEventListener("click", function () {
      setLangMenu(false);
    });
  }
  document.addEventListener("langchange", function () {
    var c = document.getElementById("langCode");
    if (c) c.textContent = window.I18N.lang().toUpperCase();
    if (burger) burger.setAttribute("aria-label", T(document.body.classList.contains("menu-open") ? "Close menu" : "Open menu"));
  });

  /* ---------- headline word-split ---------- */
  function splitEl(el) {
    if (el.querySelector(".w")) return; // already split
    var idx = 0;
    function build(node) {
      var frag = document.createDocumentFragment();
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          c.textContent.split(/(\s+)/).forEach(function (tok) {
            if (!tok) return;
            if (/^\s+$/.test(tok)) return frag.appendChild(document.createTextNode(" "));
            var w = document.createElement("span");
            w.className = "w";
            var s = document.createElement("span");
            s.textContent = tok;
            s.style.setProperty("--wi", idx++);
            w.appendChild(s);
            frag.appendChild(w);
          });
        } else if (c.nodeType === 1) {
          var clone = c.cloneNode(false);
          clone.appendChild(build(c));
          frag.appendChild(clone);
        }
      });
      return frag;
    }
    var label = el.textContent.replace(/\s+/g, " ").trim();
    el.setAttribute("aria-label", label);
    var frag = build(el);
    el.textContent = "";
    el.appendChild(frag);
  }
  window.SITE = { splitEl: splitEl, paintStatus: paintStatus, getStatus: getStatus };
  // translate the pristine page first (this also re-splits translated headlines), then split whatever is left
  if (window.I18N) {
    window.I18N.init();
    var cc = document.getElementById("langCode");
    if (cc) cc.textContent = window.I18N.lang().toUpperCase();
  }
  document.querySelectorAll("[data-split]").forEach(splitEl);

  /* ---------- reveal on scroll + count-up ---------- */
  document.querySelectorAll("[data-stagger]").forEach(function (p) {
    Array.prototype.forEach.call(p.children, function (c, i) {
      c.style.setProperty("--i", i);
      if (!c.hasAttribute("data-reveal")) c.setAttribute("data-reveal", "");
    });
  });

  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    var dur = 1900,
      start = performance.now();
    function frame(now) {
      var p = Math.min((now - start) / dur, 1);
      var e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.innerHTML = Math.round(target * e).toLocaleString("en-US") + (suffix ? "<sup>" + suffix + "</sup>" : "");
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  var targets = document.querySelectorAll("[data-reveal], [data-split], .steps");
  var counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target;
          el.classList.add("in");
          if (el.hasAttribute("data-count")) countUp(el);
          io.unobserve(el);
          if (el.hasAttribute("data-reveal")) {
            // once revealed, hand transform/transition back to the element's own hover styles
            var wait = 1200 + (parseInt(el.style.getPropertyValue("--i"), 10) || 0) * 90;
            setTimeout(function () {
              el.removeAttribute("data-reveal");
            }, wait);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
    );
    targets.forEach(function (t) {
      io.observe(t);
    });
    // counters start as soon as any part of them shows (they can peek in at the fold on big screens)
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        countUp(en.target);
        cio.unobserve(en.target);
      });
    });
    counters.forEach(function (c) {
      cio.observe(c);
    });
  } else {
    Array.prototype.slice.call(targets).concat(Array.prototype.slice.call(counters)).forEach(function (t) {
      t.classList.add("in");
      if (t.hasAttribute("data-count")) t.textContent = t.getAttribute("data-count") + (t.getAttribute("data-suffix") || "");
    });
  }

  /* ---------- marquee: duplicate the track for a seamless loop ---------- */
  document.querySelectorAll(".marquee-track").forEach(function (t) {
    t.innerHTML += t.innerHTML;
  });

  /* ---------- spotlight cards ---------- */
  document.addEventListener(
    "pointermove",
    function (e) {
      var card = e.target.closest && e.target.closest(".card");
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    },
    { passive: true }
  );

  /* ---------- emblem tilt ---------- */
  var stage = document.querySelector(".stage");
  if (stage && window.matchMedia("(hover: hover)").matches) {
    var inner = stage.querySelector(".stage-inner");
    window.addEventListener(
      "pointermove",
      function (e) {
        var r = stage.getBoundingClientRect();
        var x = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
        var y = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
        inner.style.setProperty("--ry", (x * 22).toFixed(2) + "deg");
        inner.style.setProperty("--rx", (-y * 18).toFixed(2) + "deg");
      },
      { passive: true }
    );
  }

  /* ---------- testimonial slider ---------- */
  document.querySelectorAll(".slider").forEach(function (sl) {
    var slides = sl.querySelectorAll(".slide");
    var dotsWrap = sl.querySelector(".dots");
    var cur = 0,
      timer;
    slides.forEach(function (_, i) {
      var b = document.createElement("button");
      b.setAttribute("aria-label", "Show testimonial " + (i + 1));
      b.addEventListener("click", function () {
        go(i, true);
      });
      dotsWrap.appendChild(b);
    });
    function go(i, user) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) {
        s.classList.toggle("on", k === cur);
      });
      dotsWrap.querySelectorAll("button").forEach(function (d, k) {
        d.classList.toggle("on", k === cur);
      });
      if (user) restart();
    }
    function restart() {
      clearInterval(timer);
      timer = setInterval(function () {
        go(cur + 1);
      }, 7500);
    }
    sl.querySelector(".prev").addEventListener("click", function () {
      go(cur - 1, true);
    });
    sl.querySelector(".next").addEventListener("click", function () {
      go(cur + 1, true);
    });
    sl.addEventListener("mouseenter", function () {
      clearInterval(timer);
    });
    sl.addEventListener("mouseleave", restart);
    go(0);
    restart();
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq-item").forEach(function (item, _, all) {
    var q = item.querySelector(".faq-q");
    q.addEventListener("click", function () {
      var open = item.classList.contains("open");
      all.forEach(function (o) {
        o.classList.remove("open");
        o.querySelector(".faq-q").setAttribute("aria-expanded", "false");
      });
      if (!open) {
        item.classList.add("open");
        q.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- service filters ---------- */
  var filters = document.querySelectorAll(".filter");
  filters.forEach(function (f) {
    f.addEventListener("click", function () {
      filters.forEach(function (x) {
        x.classList.remove("active");
      });
      f.classList.add("active");
      var cat = f.getAttribute("data-filter"),
        k = 0;
      document.querySelectorAll(".svc").forEach(function (c) {
        var show = cat === "all" || c.getAttribute("data-cat") === cat;
        c.classList.toggle("hide", !show);
        c.classList.remove("pop");
        if (show) {
          c.style.setProperty("--k", k++);
          void c.offsetWidth; // restart animation
          c.classList.add("pop");
          c.classList.add("in");
        }
      });
    });
  });

  /* ---------- contact form → opens the visitor's email app ---------- */
  var contact = document.getElementById("contactForm");
  if (contact) {
    contact.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = new FormData(contact);
      var subject = "[" + (f.get("dept") || "General") + "] Message from " + f.get("name");
      var body = f.get("message") + "\n\n— " + f.get("name") + "\nPhone: " + f.get("phone");
      window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      document.getElementById("contactNote").classList.add("show");
    });
  }

  /* ---------- refill form → Google Form ----------
     Field names are the form's real question IDs (checked against the live form):
       211421422 Full Name · 1492344918 Phone · 1288867141 Date of Birth (date type)
       165663569 Auto Refill Request · 935030306 Medications · 421753319 Submission Time */
  var refill = document.getElementById("refillForm");
  if (refill) {
    var GOOGLE_FORM =
      "https://docs.google.com/forms/d/e/1FAIpQLScoRIHA8pobhH-7LjHTM_7QyZr3bgoax81dIDTgTY4LdJeIUQ/formResponse";
    var DOB_ENTRY = "entry.1288867141";
    refill.querySelector('[name="' + DOB_ENTRY + '"]').max = new Date().toISOString().slice(0, 10); // no future birthdays
    var okNote = document.getElementById("successMessage");
    var errNote = document.getElementById("errorMessage");

    function buildPayload() {
      var fd = new FormData(refill);
      // trim free-text answers
      fd.forEach(function (v, k) {
        if (typeof v === "string" && k !== DOB_ENTRY) fd.set(k, v.trim());
      });
      // Google date questions take year / month / day parts
      var parts = String(fd.get(DOB_ENTRY) || "").split("-");
      fd.delete(DOB_ENTRY);
      if (parts.length === 3) {
        fd.append(DOB_ENTRY + "_year", String(parseInt(parts[0], 10)));
        fd.append(DOB_ENTRY + "_month", String(parseInt(parts[1], 10)));
        fd.append(DOB_ENTRY + "_day", String(parseInt(parts[2], 10)));
      }
      // submission time, always in the pharmacy's time zone
      fd.set(
        "entry.421753319",
        new Date().toLocaleString("en-US", { timeZone: "America/New_York", dateStyle: "short", timeStyle: "short" }) + " ET"
      );
      return fd;
    }

    refill.addEventListener("submit", function (e) {
      e.preventDefault();
      okNote.classList.remove("show");
      errNote.classList.remove("show");
      var btn = refill.querySelector("button[type=submit]");
      var label = btn.innerHTML;
      btn.classList.add("loading");
      btn.innerHTML = '<i class="ri-loader-4-line"></i>' + T("Sending…");
      // no-cors: Google gives no readable response, so only network failures can be detected
      fetch(GOOGLE_FORM, { method: "POST", mode: "no-cors", body: buildPayload() })
        .then(function () {
          refill.reset();
          okNote.classList.add("show");
          okNote.scrollIntoView({ behavior: "smooth", block: "center" });
        })
        .catch(function (err) {
          console.error("Error submitting form:", err);
          errNote.classList.add("show");
          errNote.scrollIntoView({ behavior: "smooth", block: "center" });
        })
        .finally(function () {
          btn.classList.remove("loading");
          btn.innerHTML = label;
        });
    });
  }
})();
