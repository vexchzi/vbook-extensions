load("config.js");
function execute(url) {
  try {
    var r = getDoc(url);
    if (r.error) return Response.error(r.error);
    if (r.doc.select("#unlock-chapter").size() > 0) return Response.error("🔒 Chương này cần mở khoá (VIP/coin) trên web, plugin không mở được.");
    var imgs = r.doc.select(".image-based img, .uk-article img");
    var out = [], seen = {};
    for (var i = 0; i < imgs.size(); i++) {
      var im = imgs.get(i);
      var u = im.attr("data-original-src") || im.attr("data-src") || im.attr("src");
      if (!u || /^data:/.test(u) || /mascot|LOGO|gravatar|\/themes\//i.test(u) || seen[u]) continue;
      seen[u] = 1;
      out.push(abs(u));
    }
    if (!out.length) return Response.error("Không thấy ảnh trong chương");
    return Response.success(out);
  } catch (e) { return Response.error("Lỗi: " + errText(e)); }
}
