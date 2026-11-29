load("config.js");
function execute(key, page) {
  try {
    var k = str(key).trim();
    if (/yaoifresh\.com\/manga\//i.test(k)) return Response.success([{ name: mangaSlug(k), link: BASE + "/manga/" + mangaSlug(k) + "/", cover: "", description: "Mở link", host: BASE }], null);
    var p = parseInt(page || "1", 10); if (isNaN(p) || p < 1) p = 1;
    var r = getDoc(BASE + "/" + (p > 1 ? "page/" + p + "/" : "") + "?s=" + encodeURIComponent(k));
    if (r.error) return p > 1 ? Response.success([], null) : Response.error(r.error);
    var arts = r.doc.select("article");
    var out = [], seen = {};
    for (var i = 0; i < arts.size(); i++) {
      var a = arts.get(i).select("h2 a[href*='/manga/']").first();
      if (!a) continue;
      var link = BASE + "/manga/" + mangaSlug(a.attr("href")) + "/";
      if (seen[link] || /\/chapter[-\/]/.test(a.attr("href"))) continue;
      var name = a.text().trim();
      if (BLOCKED.test(name)) continue;
      seen[link] = 1;
      var img = arts.get(i).select("img").first();
      out.push({ name: name, link: link, cover: img ? bigCover(img.attr("src")) : "", description: "", host: BASE });
    }
    return Response.success(out, out.length && hasNext(r.doc) ? String(p + 1) : null);
  } catch (e) { return Response.error("Lỗi: " + errText(e)); }
}
