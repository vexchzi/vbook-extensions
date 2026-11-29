// config.js - Dưa Leo Truyện (tên miền hay đổi: dualeotruyenXX.com → sửa HOST ở đây)
var HOST = "https://dualeotruyentj.com";
var STAGE = "";
function errText(e) { return "v3 [" + STAGE + "] " + e + (e && e.lineNumber ? " @dòng " + e.lineNumber : "") + (e && e.fileName ? " " + e.fileName : ""); }

function str(x) { return x === null || x === undefined ? "" : String(x); }

function absUrl(u) {
  u = str(u).trim();
  if (!u) return "";
  if (u.indexOf("//") === 0) return "https:" + u;
  if (u.indexOf("http") === 0) return u.replace(/^https?:\/\/(www\.)?dualeotruyen[a-z0-9]*\.[a-z]+/i, HOST);
  return HOST + (u.charAt(0) === "/" ? "" : "/") + u;
}

// Lấy link ảnh thật từ thẻ img (ưu tiên data-*, bỏ ảnh chờ)
function imgUrl(img) {
  if (!img) return "";
  var keys = ["data-original", "data-src", "data-lazy-src", "data-url", "data-cfsrc", "src"];
  for (var i = 0; i < keys.length; i++) {
    var v = str(img.attr(keys[i])).trim();
    if (v && v.indexOf("data:") !== 0 && !/load(ing)?\.gif|lazy\.|placeholder/i.test(v)) return absUrl(v);
  }
  return "";
}

function getDoc(url) {
  STAGE = "fetch"; var res = fetch(url);
  STAGE = "html";
  if (!res.ok) return { error: "v3 " + "Trang trả lỗi " + res.status + (res.status == 403 || res.status == 503 ? " (thử mở Trang nguồn để xác minh)" : "") };
  return { doc: res.html() };
}

// Thẻ truyện: <a href="/truyen-tranh/slug"> chứa <img>
function parseList(doc) {
  STAGE = "parseList";
  var out = [];
  var seen = {};
  STAGE = "select";
  var as = doc.select("a[href*='/truyen-tranh/']");
  for (var i = 0; i < as.size(); i++) {
    var a = as.get(i);
    var href = str(a.attr("href")).split("?")[0].split("#")[0];
    var m = /\/truyen-tranh\/([^\/]+)\/?$/.exec(href);
    if (!m) continue;
    STAGE = "img";
    var img = a.select("img").first();
    if (!img) continue;
    var link = HOST + "/truyen-tranh/" + m[1];
    if (seen[link]) continue;
    seen[link] = true;
    STAGE = "name";
    var name = str(img.attr("alt")).trim() || str(a.attr("title")).trim() || str(a.text()).trim();
    // chương mới nhất nằm ngay sau thẻ
    var desc = "";

    STAGE = "cover";
    var cv = imgUrl(img);
    STAGE = "push";
    out.push({ name: name, link: link, cover: cv, description: desc, host: HOST });
  }
  return out;
}

function listPage(url, page) {
  try { return listPage2(url, page); }
  catch (e) { return Response.success([{ name: "⚠ " + errText(e), link: HOST + "/truyen-tranh/loi", cover: "", description: str(url), host: HOST }], null); }
}

function listPage2(url, page) {
  var p = parseInt(page || "1", 10);
  if (isNaN(p) || p < 1) p = 1;
  var u = url.replace(/([?&])page=\d+/, "$1").replace(/[?&]$/, "");
  u += (u.indexOf("?") >= 0 ? "&" : "?") + "page=" + p;
  STAGE = "url"; 
  var r = getDoc(u);
  if (r.error) return Response.error(r.error);
  var items = parseList(r.doc);
  STAGE = "next";
  if (!items.length) {
    var t = str(r.doc.select("title").text());
    return Response.success([{ name: "⚠ v3: không thấy truyện | " + t + " | a=" + r.doc.select("a").size() + " img=" + r.doc.select("img").size(), link: HOST + "/truyen-tranh/loi", cover: "", description: u, host: HOST }], null);
  }
  var next = r.doc.select("a[href*='page=" + (p + 1) + "']").size() > 0 ? String(p + 1) : null;
  return Response.success(items, items.length ? next : null);
}
