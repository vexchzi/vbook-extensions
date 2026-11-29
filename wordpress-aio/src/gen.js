// recent:<host> | cats:<host> | pages:<host> | cat:<host>:<id> | hub:<url>
load("config.js");

// Gom bài mới thành truyện: theo chuyên mục, không có thì theo tên chuỗi
function storiesFromPosts(host, posts) {
  var catIds = {};
  for (var i = 0; i < posts.length; i++) { var cs = posts[i].categories || []; for (var j = 0; j < cs.length; j++) catIds[cs[j]] = 1; }
  var ids = []; for (var k in catIds) ids.push(k);
  var cats = {};
  for (var a = 0; a < ids.length; a += 80) {
    var part = categoryInfo(host, ids.slice(a, a + 80));
    for (var b = 0; b < part.length; b++) cats[part[b].id] = part[b];
  }
  var out = [], seen = {};
  for (var p = 0; p < posts.length; p++) {
    var po = posts[p];
    var list = [];
    var pcs = po.categories || [];
    for (var q = 0; q < pcs.length; q++) if (cats[pcs[q]]) list.push(cats[pcs[q]]);
    var cat = pickCategory(list);
    var title = itemTitle(po);
    var keyName, link, name;
    if (cat) { keyName = "c" + cat.id; name = decode(cat.name); link = "https://" + host + "/category/" + cat.slug + "/"; }
    else { name = seriesName(title) || title; keyName = "s" + name.toLowerCase(); link = po.link; }
    if (seen[keyName]) continue;
    seen[keyName] = true;
    out.push({ name: name, link: link, cover: str(po.jetpack_featured_media_url), description: "Mới: " + title, host: "https://" + host });
  }
  return out;
}

function execute2(url, page) {
  url = str(url);
  var p = parseInt(page || "1", 10); if (isNaN(p) || p < 1) p = 1;
  var m = /^(recent|cats|pages|cat):([^:]+)(?::(\d+))?$/.exec(url);
  if (!m) return Response.error("Mục không hợp lệ");
  var host = m[2];
  if (m[1] == "recent") {
    var r = wp(host, "posts?per_page=100&page=" + p + "&_fields=id,link,title,categories,jetpack_featured_media_url");
    if (r.error) return Response.error(r.error);
    return Response.success(storiesFromPosts(host, r.data), r.data.length >= 100 ? String(p + 1) : null);
  }
  if (m[1] == "cats") {
    var c = wp(host, "categories?per_page=100&page=" + p + "&orderby=count&order=desc&_fields=id,name,slug,count");
    if (c.error) return Response.error(c.error);
    var items = [];
    for (var i = 0; i < c.data.length; i++) {
      var ct = c.data[i];
      if ((ct.count || 0) < 2 || SKIP_CAT.test(decode(ct.name))) continue;
      items.push({ name: decode(ct.name), link: "https://" + host + "/category/" + ct.slug + "/", cover: "", description: ct.count + " bài", host: "https://" + host });
    }
    return Response.success(items, c.data.length >= 100 ? String(p + 1) : null);
  }
  if (m[1] == "pages") {
    var pg = wp(host, "pages?per_page=100&page=" + p + "&parent=0&_fields=id,link,title,jetpack_featured_media_url");
    if (pg.error) return Response.error(pg.error);
    var out = [];
    for (var j = 0; j < pg.data.length; j++) {
      var t = itemTitle(pg.data[j]);
      if (!t || SKIP_PAGE.test(t)) continue;
      out.push({ name: cleanStoryName(t), link: pg.data[j].link, cover: str(pg.data[j].jetpack_featured_media_url), description: "Trang", host: "https://" + host });
    }
    return Response.success(out, pg.data.length >= 100 ? String(p + 1) : null);
  }
  // cat:<host>:<id> → các truyện cùng chuyên mục (dùng khi bấm chuyên mục ở trang chi tiết)
  var cp = wp(host, "categories/" + m[3] + "?_fields=id,name,slug,count");
  if (cp.error) return Response.error(cp.error);
  return Response.success([{ name: decode(cp.data.name), link: "https://" + host + "/category/" + cp.data.slug + "/", cover: "", description: cp.data.count + " bài", host: "https://" + host }], null);
}

function execute(url, page) {
  try { return execute2(url, page); } catch (e) { return Response.error("Lỗi: " + e + (e && e.lineNumber ? " @" + e.lineNumber : "")); }
}
