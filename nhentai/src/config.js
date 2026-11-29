// config.js - nHentai
var HOST = "https://nhentai.net";

// Tag tình dục hoá trẻ vị thành niên: luôn bị loại khỏi danh sách và bị chặn khi mở.
var BLOCKED = ["lolicon", "shotacon", "toddlercon"];
var EXCLUDE = ' -tag:"lolicon" -tag:"shotacon" -tag:"toddlercon"';

function str(x) { return x === null || x === undefined ? "" : String(x); }

function absUrl(u) {
  u = str(u).trim();
  if (!u) return "";
  if (u.indexOf("//") === 0) return "https:" + u;
  if (u.indexOf("http") === 0) return u;
  return HOST + (u.charAt(0) === "/" ? "" : "/") + u;
}

function slugName(s) { return str(s).toLowerCase().replace(/^\s+|\s+$/g, "").replace(/\s+/g, "-"); }

function isBlockedName(name) {
  var n = slugName(name);
  for (var i = 0; i < BLOCKED.length; i++) if (n == BLOCKED[i]) return true;
  return false;
}

// Mọi danh sách đều đi qua trang tìm kiếm để kèm điều kiện loại tag
// query: chuỗi tìm kiếm nhentai, sort: "" | "popular" | "popular-week" | "popular-today"
function searchUrl(query, sort) {
  var clean = str(query).replace(/-?tag:"?(lolicon|shotacon|toddlercon)"?/gi, "").replace(/\b(lolicon|shotacon|toddlercon)\b/gi, "");
  var q = clean.replace(/\s+/g, " ").trim() + EXCLUDE;
  return HOST + "/search/?q=" + encodeURIComponent(q.trim()) + (sort ? "&sort=" + sort : "");
}

// Đổi link /tag/x/, /artist/x/, /parody/x/ ... thành tìm kiếm có loại tag
function toSearch(url) {
  url = absUrl(url);
  var m = /nhentai\.net\/(tag|artist|parody|character|group|language|category)\/([^\/?#]+)\/?(popular[-a-z]*)?/.exec(url);
  if (m) {
    if (m[1] == "tag" && isBlockedName(m[2])) return "";
    return searchUrl(m[1] + ':"' + decodeURIComponent(m[2]).replace(/-/g, " ") + '"', m[3] || "");
  }
  if (/nhentai\.net\/search/.test(url)) {
    var q = /[?&]q=([^&]*)/.exec(url);
    var s = /[?&]sort=([^&]*)/.exec(url);
    var query = q ? decodeURIComponent(q[1].replace(/\+/g, " ")) : "";
    // bỏ mọi điều kiện (kể cả tích cực) chứa tag bị chặn, rồi thêm lại điều kiện loại trừ
    query = query.replace(/-?tag:"?(lolicon|shotacon|toddlercon)"?/gi, "").replace(/\b(lolicon|shotacon|toddlercon)\b/gi, "");
    return searchUrl(query, s ? s[1] : "");
  }
  if (/^https?:\/\/(www\.)?nhentai\.net\/?(\?.*)?$/.test(url)) return searchUrl("", "");
  return url;
}

function parseList(doc) {
  var out = [];
  var el = doc.select(".container .gallery");
  for (var i = 0; i < el.size(); i++) {
    var e = el.get(i);
    var a = e.select("a.cover, a").first();
    if (!a) continue;
    var img = e.select("img").first();
    var cover = img ? str(img.attr("data-src")) : "";
    if (!cover || cover.indexOf("data:") === 0) cover = img ? str(img.attr("src")) : "";
    out.push({
      name: str(e.select(".caption").first() ? e.select(".caption").first().text() : "").trim(),
      link: absUrl(a.attr("href")),
      cover: absUrl(cover),
      description: "",
      host: HOST
    });
  }
  return out;
}

function listPage(url, page) {
  var p = parseInt(page || "1", 10);
  if (isNaN(p) || p < 1) p = 1;
  if (!url) return Response.error("Mục này không được hỗ trợ.");
  var res = fetch(url + (url.indexOf("?") >= 0 ? "&" : "?") + "page=" + p, { headers: { "User-Agent": UserAgent.chrome() } });
  if (!res.ok) return Response.error("nHentai trả lỗi " + res.status + (res.status == 403 ? " (Cloudflare – mở Trang nguồn để xác minh)" : ""));
  var doc = res.html();
  var items = parseList(doc);
  var next = doc.select(".pagination a.next").size() > 0 ? String(p + 1) : null;
  return Response.success(items, next);
}

// Lấy thông tin truyện qua API JSON (dự phòng: HTML)
function galleryId(url) {
  var m = /\/g\/(\d+)/.exec(str(url));
  return m ? m[1] : "";
}

function blockedTagsIn(names) {
  var hit = [];
  for (var i = 0; i < names.length; i++) if (isBlockedName(names[i])) hit.push(names[i]);
  return hit;
}
