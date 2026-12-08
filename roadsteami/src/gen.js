load("config.js");
function execute(input, page) {
  try {
    var r = listPage(input, page, WANT_NOVEL);
    if (r.error) return Response.error(r.error);
    return Response.success(r.items, r.next);
  } catch (e) { return Response.error("Lỗi: " + errText(e)); }
}
