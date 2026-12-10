/* Base: your original script (from Ivan Grozdic's portfolio pen). Theme switch from his menu pen. */
(function ($) { "use strict";
  var body = $("body"), root = document.documentElement, opener = null;

  // Page cursors
  var cursors = $("#cursor, #cursor2, #cursor3"), rings = $("#cursor2, #cursor3");
  $(document).on("mousemove", function (e) { cursors.css({ left: e.clientX, top: e.clientY }); });
  $(".hover-target").on("mouseenter", function () { rings.addClass("hover"); })
                    .on("mouseleave", function () { rings.removeClass("hover"); });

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
