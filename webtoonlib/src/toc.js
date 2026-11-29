// Danh sách chương nằm sẵn trong trang truyện, 50 chương/trang (?cp=2, ?cp=3 ...)
load("config.js");

function execute(url) {
  try {
    var slug = slugOf(url);
    var link = BASE + "/series/" + slug;
    var list = [], seen = {};
    for (var cp = 1; cp <= 60; cp++) {
      var res = fetch(link + (cp > 1 ? "?cp=" + cp : ""), { headers: { "Referer": BASE + "/" } });
      if (!res.ok) break;
      var doc = Html.parse(str(res.text()));
      var as = doc.select("a[href*='/chapter-'][aria-label]");
      var added = 0;
      for (var i = 0; i < as.size(); i++) {
        var a = as.get(i);
        var href = a.attr("href");
        if (seen[href]) continue;
        var nm = a.select("span.font-semibold").first();
        var name = nm ? nm.text() : a.attr("aria-label").replace(/^.*? - /, "");
        if (!/^#/.test(a.text().trim()) && !nm) continue;
        seen[href] = 1;
        added++;
        list.push({ name: name, url: abs(href), host: BASE });
      }
      if (!added) break;
      if (doc.select("a[href*='cp=" + (cp + 1) + "']").size() == 0) break;
    }
    list.reverse();
    if (!list.length) return Response.success([{ name: "⚠ Không thấy chương", url: link, host: BASE }]);
    return Response.success(list);
  } catch (e) { return Response.success([{ name: "⚠ Lỗi: " + errText(e), url: url, host: BASE }]); }
}
