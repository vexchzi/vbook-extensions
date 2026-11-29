// - Dán link trang chủ blog  → danh sách truyện của blog
// - Dán link bài tổng hợp (như hatdauthan "List tổng hợp") → danh sách link truyện ở các blog khác
// - Dán link truyện/chương → mở truyện
// - Gõ chữ → tìm trong các blog ở BLOGS
load("config.js");

function hubList(info, html) {
  var out = [], seen = {};
  var blocks = str(html).match(/<li\b[\s\S]*?<\/li>|<p\b[\s\S]*?<\/p>/gi) || [];
  for (var i = 0; i < blocks.length; i++) {
    var b = blocks[i];
    var as = b.match(/<a\b[^>]*href\s*=\s*["'][^"']+["'][^>]*>[\s\S]*?<\/a>/gi) || [];
    if (!as.length) continue;
    var label = stripTags(b).replace(/\s*[\-–—]\s*(link|đọc)\b[\s\S]*$/i, "").replace(/\s*\*+\s*$/, "").trim();
    var n = 0;
    for (var j = 0; j < as.length; j++) {
      var h = /href\s*=\s*["']([^"']+)["']/i.exec(as[j]);
      var href = decode(h[1]);
      var p = parseUrl(href);
      if (!p || p.host == info.host || p.kind == "root") continue;
      if (!/\.wordpress\.com$/.test(p.host) && !/\/\d{4}\/\d{2}\/\d{2}\//.test(href)) continue;
      if (seen[href]) continue;
      seen[href] = true;
      n++;
      var text = stripTags(as[j]);
      var name = label && label.length > 2 && !/^(link|\d+)$/i.test(label) ? label : text;
      out.push({ name: name + (n > 1 ? " (link " + n + ")" : ""), link: href, cover: "", description: p.host + (/<del\b/i.test(b) ? " · có thể đã xoá" : ""), host: "https://" + p.host });
    }
  }
  return out;
}

function execute2(key, page) {
  var k = str(key).trim();
  var info = parseUrl(k);
  if (info) {
    if (info.kind == "root") {
      var r = wp(info.host, "posts?per_page=100&_fields=id,link,title,categories,jetpack_featured_media_url");
      if (r.error) return Response.error(r.error);
      var pg = wp(info.host, "pages?per_page=50&parent=0&_fields=id,link,title");
      var items = [];
      if (!pg.error) for (var a = 0; a < pg.data.length; a++) { var t = itemTitle(pg.data[a]); if (t && !SKIP_PAGE.test(t)) items.push({ name: "📑 " + cleanStoryName(t), link: pg.data[a].link, cover: "", description: "Trang", host: "https://" + info.host }); }
      // gom như gen.js
      var catIds = {}; for (var i = 0; i < r.data.length; i++) { var cs = r.data[i].categories || []; for (var j = 0; j < cs.length; j++) catIds[cs[j]] = 1; }
      var ids = []; for (var x in catIds) ids.push(x);
      var cats = {}; var ci = categoryInfo(info.host, ids.slice(0, 90)); for (var c = 0; c < ci.length; c++) cats[ci[c].id] = ci[c];
      var seen = {};
      for (var p = 0; p < r.data.length; p++) {
        var po = r.data[p], lst = [], pcs = po.categories || [];
        for (var q = 0; q < pcs.length; q++) if (cats[pcs[q]]) lst.push(cats[pcs[q]]);
        var cat = pickCategory(lst), title = itemTitle(po), nm, ln, kk;
        if (cat) { nm = decode(cat.name); ln = "https://" + info.host + "/category/" + cat.slug + "/"; kk = "c" + cat.id; }
        else { nm = seriesName(title) || title; ln = po.link; kk = "s" + nm.toLowerCase(); }
        if (seen[kk]) continue; seen[kk] = true;
        items.push({ name: nm, link: ln, cover: str(po.jetpack_featured_media_url), description: "Mới: " + title, host: "https://" + info.host });
      }
      return Response.success(items, null);
    }
    if (info.kind == "post" || info.kind == "page") {
      var g = getItem(info);
      if (!g.error) {
        var hub = hubList(info, itemHtml(g.item));
        if (hub.length >= 5) return Response.success(hub, null);
      }
    }
    return Response.success([{ name: k, link: k, cover: "", description: "Mở link", host: "https://" + info.host }], null);
  }
  var out = [];
  for (var b = 0; b < BLOGS.length; b++) {
    var host = BLOGS[b][1];
    var s = wp(host, "posts?search=" + encodeURIComponent(k) + "&per_page=30&_fields=id,link,title,categories,jetpack_featured_media_url");
    if (s.error) continue;
    var sseen = {};
    for (var m = 0; m < s.data.length; m++) {
      var sp = s.data[m], st = itemTitle(sp), sn = seriesName(st) || st;
      if (sseen[sn.toLowerCase()]) continue;
      sseen[sn.toLowerCase()] = true;
      out.push({ name: sn, link: sp.link, cover: str(sp.jetpack_featured_media_url), description: BLOGS[b][0] + " · " + st, host: "https://" + host });
    }
  }
  return Response.success(out, null);
}

function execute(key, page) {
  try { return execute2(key, page); } catch (e) { return Response.error("Lỗi: " + e + (e && e.lineNumber ? " @" + e.lineNumber : "")); }
}
