/* Admin layout behaviour (rebuilt 2026-12-23): side nav toggle + Bootstrap tooltips/popovers. */
(function ($) {
  "use strict";
  $(function () {
    $("#sidebarToggle").on("click", function (e) {
      e.preventDefault();
      $("body").toggleClass("sidenav-toggled");
    });
    // Tap outside the menu on small screens closes it.
    $("#layoutSidenav_content").on("click", function () {
      if (window.innerWidth < 992 && $("body").hasClass("sidenav-toggled")) {
        $("body").removeClass("sidenav-toggled");
      }
    });
    if ($.fn.tooltip) $('[data-toggle="tooltip"]').tooltip();
    if ($.fn.popover) $('[data-toggle="popover"]').popover();
  });
})(jQuery);
