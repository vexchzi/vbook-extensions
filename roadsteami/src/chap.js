load("config.js");
function execute(url) {
  try {
    var r = getDoc(absUrl(url));
    if (r.error) return Response.error(r.error);
    var t = r.doc.select(".nt-reader .nt-text").first() || r.doc.select(".entry-content").first();
    if (!t) return Response.error("Không thấy nội dung chương");
    t.select("script, noscript, .code-block, nav, .nt-nav, .nt-controls, select, button, .rc").remove();
    var html = str(t.html());
    // Một số chương bị đăng nhầm dạng chữ "<img src=...>" → đổi lại thành ảnh
    html = html.replace(/&lt;img\s+src=['’‘"]([^'’‘"<>]+)['’‘"]\s*\/?&gt;/gi, '<img src="$1">');
    if (!html.replace(/<[^>]+>/g, "").trim() && !/<img/i.test(html)) return Response.error("Chương trống hoặc bị khoá");
    return Response.success(html);
  } catch (e) { return Response.error("Lỗi: " + errText(e)); }
}
