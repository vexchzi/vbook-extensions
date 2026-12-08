load("config.js");
function execute(key, page) {
  try {
    var k = str(key).trim();
    if (/roadsteami\.(com|net)\//i.test(k)) return Response.success([{ name: slugOf(k), link: absUrl(k), cover: "", description: "Mở link", host: HOST }], null);
    var r = listPage("loc:rstf_q=" + encodeURIComponent(k), page, WANT_NOVEL);
    if (r.error) return Response.error(r.error);
    return Response.success(r.items, r.next);
  } catch (e) { return Response.error("Lỗi: " + errText(e)); }
}
