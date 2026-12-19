/* Base: your original script (from Ivan Grozdic's portfolio pen). Theme switch from his menu pen. */
(function ($) { "use strict";
  var body = $("body"), root = document.documentElement, opener = null;

  // Page cursors
  var cursors = $("#cursor, #cursor2, #cursor3"), rings = $("#cursor2, #cursor3");
  $(document).on("mousemove", function (e) { cursors.css({ left: e.clientX, top: e.clientY }); });
  $(".hover-target").on("mouseenter", function () { rings.addClass("hover"); })
                    .on("mouseleave", function () { rings.removeClass("hover"); });
  // Bubble pop on click
  var ring = $("#cursor2");
  $(document).on("click", function () {
    ring.removeClass("pop"); void ring[0].offsetWidth; ring.addClass("pop");
  });

  // About, Contact, Resume panels
  $(".panel").prop("inert", true);
  function close() {
    body.removeClass("about-on contact-on wildlife-on");
    rings.removeClass("hover");
    $(".panel").prop("inert", true);
    $(".hero-section").prop("inert", false);
    if (opener) { opener.focus({ preventScroll: true }); opener = null; }
  }
  $("[data-open]").on("click", function () {
    var id = $(this).data("open");
    opener = this;
    rings.removeClass("hover");
    $("#" + id).prop("inert", false).find(".scroll").scrollTop(0);
    $(".hero-section").prop("inert", true);
    body.addClass(id + "-on");
  });
  $(".close-x").on("click", close);
  $(document).on("keydown", function (e) { if (e.key === "Escape") close(); });

  // Smooth (eased) mouse-wheel scrolling inside the panels
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
