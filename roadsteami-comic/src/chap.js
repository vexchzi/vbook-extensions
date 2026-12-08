load("config.js");
function execute(url) {
  try {
    var r = getDoc(absUrl(url));
    if (r.error) return Response.error(r.error);
    var ec = r.doc.select(".entry-content").first();
    if (!ec) return Response.error("Không thấy nội dung chương");
    ec.select("script, noscript, .code-block, .rc, .roadsteam-menu").remove();
    var imgs = ec.select("img");
    var out = [], seen = {};
    for (var i = 0; i < imgs.size(); i++) {
      var u = imgSrc(imgs.get(i));
      if (!u || seen[u] || /emoji|smilies|gravatar|\/uploads\/.*(logo|cropped|banner|avatar)/i.test(u)) continue;
      seen[u] = 1;
      out.push(u);
    }
    if (!out.length) return Response.error("Không thấy ảnh trong chương (có thể là chương khoá hoặc chương chữ)");
    return Response.success(out);
  } catch (e) { return Response.error("Lỗi: " + errText(e)); }
}
