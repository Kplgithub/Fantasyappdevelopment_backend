/* Admin layout behaviour: side menu toggle (icons-only on desktop, drawer on mobile) + Bootstrap tooltips/popovers. */
(function ($) {
  "use strict";
  $(function () {
    $("#sidebarToggle").on("click", function (e) {
      e.preventDefault();
      $("body").toggleClass("sidenav-toggled");
      if (window.innerWidth >= 992) {
        try { localStorage.setItem("admSidenavMini", $("body").hasClass("sidenav-toggled") ? "1" : "0"); } catch (err) {}
      }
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
