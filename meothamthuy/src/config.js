// config.js - Dùng chung cho Mèo Thâm Thuý (WordPress + theme Madara)
//   Danh sách : /page/N/?m_orderby=latest|views|trending|new-manga|alphabet   (12 truyện / trang)
//   Thể loại  : /manga-genre/<slug>/page/N/
//   Tìm kiếm  : /page/N/?s=<từ khóa>&post_type=wp-manga
//   Truyện    : /manga/<slug>/   - mục lục lấy bằng POST /manga/<slug>/ajax/chapters/
//   Chương    : /manga/<slug>/<chương>/  - ảnh trong .reading-content img

var HOST = "https://meothamthuy123.com";

function str(x) { return x === null || x === undefined ? "" : String(x); }

function absUrl(u) {
  u = str(u).trim();
  if (!u) return "";
  if (u.indexOf("//") === 0) return "https:" + u;
  if (u.indexOf("http") === 0) return u;
  return HOST + (u.charAt(0) === "/" ? "" : "/") + u;
}

// Đưa link về domain hiện tại (web từng đổi domain meothamthuy1.com, ...123.com)
function normalizeUrl(u) {
  u = absUrl(u);
  return u.replace(/^https?:\/\/(www\.)?meothamthuy\d*\.com/, HOST);
}

// Ảnh Madara: data-src / data-lazy-src / srcset / src (thường có khoảng trắng, xuống dòng)
function imgSrc(img) {
  if (!img) return "";
  var keys = ["data-src", "data-lazy-src", "data-cfsrc", "src"];
  for (var i = 0; i < keys.length; i++) {
    var v = str(img.attr(keys[i])).trim();
    if (v && v.indexOf("data:") !== 0) return absUrl(v);
  }
  var set = str(img.attr("srcset")).trim();
  if (set) return absUrl(set.split(",")[0].trim().split(" ")[0]);
  return "";
}

// Thêm /page/N/ vào URL (giữ nguyên query)
function pageUrl(url, page) {
  var p = parseInt(page || "1", 10);
  if (isNaN(p) || p <= 1) return url;
  var q = "";
  var i = url.indexOf("?");
  if (i >= 0) { q = url.substring(i); url = url.substring(0, i); }
  url = url.replace(/\/page\/\d+\/?$/, "");
  if (url.charAt(url.length - 1) !== "/") url += "/";
  return url + "page/" + p + "/" + q;
}

// Danh sách truyện: .page-item-detail (listing) và .c-tabs-item__content (tìm kiếm)
function parseList(doc) {
  var result = [];
  var seen = {};
  var items = doc.select(".page-item-detail, .c-tabs-item__content");
  for (var i = 0; i < items.size(); i++) {
    var it = items.get(i);
    var a = it.select(".post-title a").first();
    if (!a) a = it.select("a[href*=/manga/]").first();
    if (!a) continue;
    var link = normalizeUrl(a.attr("href"));
    if (seen[link]) continue;
    seen[link] = true;
    var name = str(a.text()).trim();
    if (!name) name = str(a.attr("title")).trim();
    var chap = it.select(".chapter-item .chapter a, .chapter-item a, .latest-chap .chapter a").first();
    result.push({
      name: name,
      link: link,
      cover: imgSrc(it.select("img").first()),
      description: chap ? str(chap.text()).trim() : "",
      host: HOST
    });
  }
  return result;
}

function hasNext(doc, count) {
  if (doc.select(".nav-previous a, a.nextpostslink, .wp-pagenavi a.next, a.next.page-numbers").size() > 0) return true;
  return count >= 12;
}

function listPage(url, page) {
  var p = parseInt(page || "1", 10);
  if (isNaN(p) || p < 1) p = 1;
  var response = fetch(pageUrl(url, p));
  if (!response.ok) {
    if (response.status == 404) return Response.success([], null); // hết trang
    return Response.error("Không tải được trang: " + response.status);
  }
  var doc = response.html();
  var items = parseList(doc);
  var next = items.length > 0 && hasNext(doc, items.length) ? String(p + 1) : null;
  return Response.success(items, next);
}
