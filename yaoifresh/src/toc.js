// Danh sách chương: /manga/<slug>/chapter/page/N/  (mới → cũ)
load("config.js");
function execute(url) {
  try {
    var slug = mangaSlug(url);
    var list = [], seen = {};
    for (var p = 1; p <= 50; p++) {
      var r = getDoc(BASE + "/manga/" + slug + "/" + (p > 1 ? "chapter/page/" + p + "/" : ""));
      if (r.error) break;
      var items = r.doc.select(".chapter-list .chapter-item");
      var added = 0;
      for (var i = 0; i < items.size(); i++) {
        var it = items.get(i);
        var a = it.select("a[href*='/chapter']").first();
        if (!a) continue;
        var href = a.attr("href");
        if (seen[href]) continue;
        seen[href] = 1; added++;
        var h = it.select("h3").first();
        var name = (h ? h.text() : a.text()).replace(/^.*?[–-]\s*(Chapter)/i, "$1").trim();
        var locked = /lock|coin|vip|premium/i.test(it.html());
        list.push({ name: (locked ? "🔒 " : "") + name, url: abs(href), host: BASE });
      }
      if (!added) break;
      if (r.doc.select("a[href*='/chapter/page/" + (p + 1) + "/']").size() == 0) break;
    }
    list.reverse();
    if (!list.length) return Response.success([{ name: "⚠ Không thấy chương", url: url, host: BASE }]);
    return Response.success(list);
  } catch (e) { return Response.success([{ name: "⚠ Lỗi: " + errText(e), url: url, host: BASE }]); }
}
