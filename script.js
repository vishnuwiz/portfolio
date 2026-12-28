/* Base: your original script (from Ivan Grozdic's portfolio pen). Theme switch from his menu pen. */
(function ($) { "use strict";
  var body = $("body"), root = document.documentElement, opener = null;
  var site = window.SITE || { services: [], certifications: [] };
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Content from config.js (built before the cursor handlers so new elements get them too)
  (site.services || []).forEach(function (s) {
    var card = $('<div class="card-x">').append(
      $("<h4>").text(s.name), $('<p class="org">').text(s.desc),
      $('<div class="price">').text(s.price ? "From " + s.price : "Quote on request"));
    $("#services").append($('<div class="col-md-6 mb-3">').append(card));
  });
  (site.certifications || []).forEach(function (c) {
    var link = /^https:\/\//.test(c.verify || "");
    var badge = $(link ? "<a>" : "<span>").addClass("badge-x hover-target").append(
      $('<b aria-hidden="true">').text("✓"), $("<span>").text(c.name + (c.issuer ? " · " + c.issuer : "")));
    if (link) badge.attr({ href: c.verify, target: "_blank", rel: "noopener" }).append($("<em>").text("Verify ↗"));
    $("#badges").append(badge);
  });
  if (site.bookingUrl) $("#book").attr({ href: site.bookingUrl, target: "_blank", rel: "noopener" }).text("Book a call");
  else $("#book").attr("href", "mailto:" + site.email + "?subject=" + encodeURIComponent("Call request"));

  // Figures that count up. Work periods are [start, end] as [year, month]; null end = present.
  var periods = [[[2018, 1], [2022, 1]], [[2022, 7], null]], now = new Date();
  var months = periods.reduce(function (sum, p) {
    var end = p[1] || [now.getFullYear(), now.getMonth() + 1];
    return sum + (end[0] - p[0][0]) * 12 + end[1] - p[0][1];
  }, 0);
  var figures = { years: Math.floor(months / 12), tools: $("#tool-chips span").length,
    languages: $("#language-chips span").length, companies: parseInt(site.companiesHandled, 10) || 0 };
  if (figures.companies) $("#stat-companies").prop("hidden", false);
  $("[data-count]").each(function () { $(this).text(figures[$(this).data("count")]); });
  function countUp(panel) {
    if (still) return;
    panel.find("[data-count]").each(function () {
      var el = this, end = figures[$(el).data("count")], start = null;
      cancelAnimationFrame(el.raf);
      el.textContent = "0";
      el.raf = requestAnimationFrame(function step(t) {
        if (start === null) start = t + 600; // wait for the panel to slide in
        var p = Math.max(0, Math.min(1, (t - start) / 1200));
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) el.raf = requestAnimationFrame(step);
      });
    });
  }

  // Page cursors
  var cursors = $("#cursor, #cursor2, #cursor3"), rings = $("#cursor2, #cursor3");
  $(document).on("mousemove", function (e) { cursors.css({ left: e.clientX, top: e.clientY }); });
  $(".hover-target").on("mouseenter", function () { rings.addClass("hover"); })
                    .on("mouseleave", function () { rings.removeClass("hover"); });
  // Ledger burst on click: small rupee signs and figures fly out
  var marks = ["₹", "₹", "₹", "1", "5", "+1", "100", "%"];
  $(document).on("click", function (e) {
    var click = e.originalEvent;
    if (still || !click || !click.detail || !document.body.animate) return; // detail 0 = keyboard "click"
    for (var i = 0; i < 7; i++) {
      var m = document.createElement("span");
      m.className = "coin";
      m.setAttribute("aria-hidden", "true");
      m.textContent = i ? marks[Math.floor(Math.random() * marks.length)] : "₹";
      m.style.left = e.clientX + "px";
      m.style.top = e.clientY + "px";
      document.body.appendChild(m);
      var angle = (i / 7) * Math.PI * 2 + Math.random() * 0.6, far = 28 + Math.random() * 30;
      m.animate([
        { transform: "translate(-50%,-50%) scale(.6)", opacity: 1 },
        { transform: "translate(calc(-50% + " + Math.cos(angle) * far + "px), calc(-50% + " + (Math.sin(angle) * far - 14) + "px)) scale(1)", opacity: 0 }
      ], { duration: 650, easing: "ease-out", fill: "forwards" }).onfinish = (function (el) {
        return function () { el.remove(); };
      })(m);
    }
  });

  // Slide-in panels
  $(".panel").prop("inert", true);
  function close() {
    body.removeClass("about-on contact-on wildlife-on work-on templates-on");
    rings.removeClass("hover");
    $(".panel").prop("inert", true);
    $(".hero-section").prop("inert", false);
    if (opener) { opener.focus({ preventScroll: true }); opener = null; }
  }
  function open(id, from) {
    close();
    opener = from;
    rings.removeClass("hover");
    var panel = $("#" + id).prop("inert", false);
    panel.find(".scroll").scrollTop(0);
    $(".hero-section").prop("inert", true);
    body.addClass(id + "-on");
    countUp(panel);
  }
  $("[data-open]").on("click", function () { open($(this).data("open"), this); });
  $(".close-x").on("click", close);

  // Keyboard shortcuts
  var keys = { r: "wildlife", a: "about", c: "contact" };
  $(document).on("keydown", function (e) {
    if (e.key === "Escape") return close();
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || $(e.target).is("input, textarea, select, [contenteditable]")) return;
    var key = (e.key || "").toLowerCase();
    if (key === "t") $("#switch").trigger("click");
    else if (keys.hasOwnProperty(key) && !body.hasClass(keys[key] + "-on")) {
      open(keys[key], document.querySelector('[data-open="' + keys[key] + '"]'));
      $("#" + keys[key] + " .close-x").trigger("focus");
    }
  });

  // Links such as index.html#work open that panel
  var wanted = location.hash.slice(1);
  if (["about", "contact", "wildlife", "work", "templates"].indexOf(wanted) > -1) {
    open(wanted, document.querySelector('[data-open="' + wanted + '"]'));
  }

  // Smooth (eased) mouse-wheel scrolling inside the panels
  if (!still) {
    $(".scroll").each(function () {
      var el = this, cur = 0, target = 0, raf = null;
      function tick() {
        var diff = target - cur;
        if (Math.abs(diff) < 0.5) { cur = target; el.scrollTop = cur; raf = null; return; }
        cur += diff * 0.12;
        el.scrollTop = cur;
        raf = requestAnimationFrame(tick);
      }
      el.addEventListener("wheel", function (e) {
        if (e.ctrlKey) return;
        var max = el.scrollHeight - el.clientHeight;
        if (max <= 0) return;
        e.preventDefault();
        var dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * el.clientHeight : e.deltaY;
        if (raf === null) { cur = el.scrollTop; target = cur; }
        target = Math.max(0, Math.min(max, target + dy));
        if (raf === null) raf = requestAnimationFrame(tick);
      }, { passive: false });
    });
  }

  // Light / dark switch
  function paint() {
    var dark = !$(root).hasClass("light");
    $("#switch").toggleClass("switched", dark).attr("aria-pressed", dark);
  }
  $("#switch").on("click", function () {
    $(root).toggleClass("light");
    try { localStorage.setItem("theme", $(root).hasClass("light") ? "light" : "dark"); } catch (e) {}
    paint();
  });
  paint();

  // Entrance animation
  setTimeout(function () { body.removeClass("hero-anime"); }, 100);
})(jQuery);
