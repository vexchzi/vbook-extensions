load("config.js");
function execute(input, page) {
  try {
    var p = parseInt(page || "1", 10); if (isNaN(p) || p < 1) p = 1;
    var url = BASE + "/advanced-filter/" + (p > 1 ? "page/" + p + "/" : "") + "?type=comic&" + str(input);
    var r = getDoc(url);
    if (r.error) return p > 1 ? Response.success([], null) : Response.error(r.error);
    var items = parseCards(r.doc);
    return Response.success(items, items.length && hasNext(r.doc) ? String(p + 1) : null);
  } catch (e) { return Response.error("Lỗi: " + errText(e)); }
}
