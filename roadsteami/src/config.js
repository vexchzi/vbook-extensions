// config.js - Roads Team (WordPress + theme Madara), chỉ lấy NOVEL
//   Novel     : /?s=<từ khóa>&post_type=wp-manga&genre[]=novel  (lọc đúng thể loại NOVEL)
//   Truyện    : /manga/<slug>/  - mục lục nằm sẵn trong HTML (li.wp-manga-chapter)
//   Chương    : /manga/<slug>/<chương>/ - chữ trong .reading-content .text-left

var HOST = "https://roadsteami.net";

function str(x) { return x === null || x === undefined ? "" : String(x); }

function absUrl(u) {
  u = str(u).trim();
  if (!u) return "";
  if (u.indexOf("//") === 0) return "https:" + u;
  if (u.indexOf("http") === 0) return u;
  return HOST + (u.charAt(0) === "/" ? "" : "/") + u;
}

function normalizeUrl(u) {
  return absUrl(u).replace(/^https?:\/\/(www\.)?roadsteami\.net/, HOST);
}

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

// Link tìm kiếm chỉ novel; extra = các tham số thêm (vd "&genre[]=hai-huoc&op=1")
function novelSearchUrl(keyword, extra) {
  return HOST + "/?s=" + encodeURIComponent(str(keyword)) + "&post_type=wp-manga&genre%5B%5D=novel" + str(extra);
}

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

function cleanTitle(name) {
  return str(name).replace(/^\s*NOVEL\s*[–\-:]\s*/i, "").trim();
}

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
      name: cleanTitle(name),
      link: link,
      cover: imgSrc(it.select("img").first()),
      description: chap ? str(chap.text()).trim() : "",
      host: HOST
    });
  }
  return result;
}

function listPage(url, page) {
  var p = parseInt(page || "1", 10);
  if (isNaN(p) || p < 1) p = 1;
  var response = fetch(pageUrl(url, p));
  if (!response.ok) {
    if (response.status == 404) return Response.success([], null);
    return Response.error("Không tải được trang: " + response.status);
  }
  var doc = response.html();
  var items = parseList(doc);
  var more = doc.select(".nav-previous a, a.nextpostslink, a.next.page-numbers").size() > 0;
  return Response.success(items, items.length > 0 && more ? String(p + 1) : null);
}
