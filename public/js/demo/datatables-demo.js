/* Tables with id="dataTable" get DataTables, unless the page already set it up. */
(function ($) {
  $(function () {
    var $t = $("#dataTable");
    if ($t.length && $.fn.DataTable && !$.fn.DataTable.isDataTable($t)) $t.DataTable();
  });
})(jQuery);
