// config.js - Hằng số & hàm dùng chung cho DesireScans
// Web dùng Next.js nhưng HTML trả về từ server đã có sẵn danh sách truyện, mục lục và ảnh chương.
//   Danh sách : /series?sort=newest&type=...&page=N   (24 truyện / trang)
//   Tìm kiếm  : /series?q=<từ khóa>&page=N
//   Thể loại  : /genres/<slug>?page=N
//   Truyện    : /series/comic/<slug>            (mục lục 100 chương / trang, ?page=N)
//   Chương    : /series/comic/<slug>/chapter/<n> (ảnh trên media.desirescans.com)
// Chương trả phí (coin) KHÔNG có ảnh trong HTML -> plugin chỉ đọc được chương miễn phí.

var HOST = "https://desirescans.com";
var COMIC_TYPES = "Manhwa,Manhua,Manga,Webtoon";

function absUrl(u) {
  if (!u) return "";
  u = String(u).trim();
  if (u.indexOf("//") === 0) return "https:" + u;
  if (u.indexOf("http") === 0) return u;
  return HOST + (u.charAt(0) === "/" ? "" : "/") + u;
}

// Bỏ ?ref=... và dấu / cuối
function cleanUrl(u) {
  u = absUrl(u);
  var q = u.indexOf("?");
  if (q >= 0) u = u.substring(0, q);
  q = u.indexOf("#");
  if (q >= 0) u = u.substring(0, q);
  while (u.length > 0 && u.charAt(u.length - 1) === "/") u = u.substring(0, u.length - 1);
  return u;
}

// Ảnh qua /_next/image?url=... -> lấy URL gốc
function realImage(u) {
  if (!u) return "";
  u = String(u);
  var i = u.indexOf("/_next/image?url=");
  if (i >= 0) {
    var v = u.substring(i + 17);
    var amp = v.indexOf("&");
    if (amp >= 0) v = v.substring(0, amp);
    try { v = decodeURIComponent(v); } catch (e) {}
    return absUrl(v);
  }
  return absUrl(u);
}

function imgSrc(img) {
  if (!img) return "";
  var s = String(img.attr("src") || "");
  if (!s || s.indexOf("data:") === 0) s = String(img.attr("data-src") || "");
  if (!s) {
    var set = String(img.attr("srcset") || "");
    if (set) s = String(set).split(",")[0].trim().split(" ")[0];
  }
  return realImage(s);
}

function addParam(url, key, value) {
  return url + (url.indexOf("?") >= 0 ? "&" : "?") + key + "=" + value;
}

// Lấy danh sách truyện từ 1 trang listing / tìm kiếm / thể loại.
// Mỗi thẻ truyện có 2 link cùng URL: 1 link ảnh bìa (img alt = tên) và 1 link tiêu đề (h3).
function parseList(doc) {
  var result = [];
  var map = {};
  var links = doc.select("a[href*=/series/comic/]");
  for (var i = 0; i < links.size(); i++) {
    var a = links.get(i);
    var href = String(a.attr("href"));
    if (href.indexOf("/chapter/") >= 0) continue;
    var link = cleanUrl(href);
    if (!/\/series\/comic\/[^\/]+$/.test(link)) continue;

    var item = map[link];
    if (!item) {
      item = { name: "", link: link, cover: "", description: "", host: HOST };
      map[link] = item;
      result.push(item);
    }
    var img = a.select("img").first();
    if (img) {
      if (!item.cover) item.cover = imgSrc(img);
      if (!item.name) item.name = String(img.attr("alt") || "").trim();
      var badge = String(a.text()).trim();          // MANHWA / MANGA ...
      if (badge && badge.length < 15 && !item.description) item.description = badge;
    }
    var h3 = a.select("h3").first();
    if (h3 && !item.name) item.name = String(h3.text()).trim();
  }
  var out = [];
  for (var j = 0; j < result.length; j++) {
    if (!result[j].name) continue;          // link phụ (bộ sưu tập, gợi ý...) không có tên
    out.push(result[j]);
  }
  return out;
}

// Trang kế tiếp: dựa vào "Page X of Y", nếu không có thì đủ 24 truyện coi như còn trang
function nextPage(html, page, count) {
  var m = /Page (\d+) of (\d+)/.exec(html);
  if (m) {
    var cur = parseInt(m[1], 10), total = parseInt(m[2], 10);
    return cur < total ? String(cur + 1) : null;
  }
  return count >= 24 ? String(page + 1) : null;
}

function listPage(url, page) {
  var p = parseInt(page || "1", 10);
  if (isNaN(p) || p < 1) p = 1;
  var target = p > 1 ? addParam(url, "page", p) : url;
  var response = fetch(target);
  if (!response.ok) return Response.error("Không tải được trang: " + response.status);
  var html = String(response.text());
  var doc = Html.parse(html);
  var items = parseList(doc);
  return Response.success(items, items.length > 0 ? nextPage(html, p, items.length) : null);
}
