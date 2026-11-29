load("config.js");

function execute2(url) {
  var info = parseUrl(url);
  if (!info || !info.slug && !info.id) return Response.error("Link chương không hợp lệ");
  var g = getItem(info);
  if (g.error) return Response.error(g.error);
  var it = g.item;
  var html = itemHtml(it);
  if (isProtected(it) || /post-password-form/i.test(html)) return Response.error("🔒 Chương có mật khẩu — hãy đọc trên web: " + url);
  html = html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<div[^>]*class="[^"]*(sharedaddy|jp-relatedposts|wpcnt|wordads|jetpack-likes)[^"]*"[\s\S]*?<\/div>/gi, "")
    .replace(/<!--nextpage-->/gi, "<hr>");
  // bỏ dòng chỉ chứa link chuyển chương
  html = html.replace(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, function (all, inner) {
    var t = stripTags(inner);
    var lt = stripTags((inner.match(/<a\b[\s\S]*?<\/a>/gi) || []).join(" "));
    if (t && lt && t.replace(/[\s|«»<>←→\-–]/g, "") == lt.replace(/[\s|«»<>←→\-–]/g, "") && t.length < 80) return "";
    return all;
  });
  if (!stripTags(html)) return Response.error("Chương trống");
  return Response.success("<h3>" + itemTitle(it) + "</h3>" + html);
}

function execute(url) {
  try { return execute2(url); } catch (e) { return Response.error("Lỗi: " + e + (e && e.lineNumber ? " @" + e.lineNumber : "")); }
}
