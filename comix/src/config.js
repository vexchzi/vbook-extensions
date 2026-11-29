// config.js - Comix.to
// Trang dùng API có token nên plugin KHÔNG gọi API; mọi trang được mở bằng
// trình duyệt trong vBook (Engine.newBrowser) để chính trang tự chạy, rồi đọc phần đã hiển thị.

var HOST = "https://comix.to";
var ALL_RATINGS = "safe,suggestive,erotica,pornographic";
var BL = "8";

function str(x) { return x === null || x === undefined ? "" : String(x); }

function absUrl(u) {
  u = str(u).trim();
  if (!u) return "";
  if (u.indexOf("//") === 0) return "https:" + u;
  if (u.indexOf("http") === 0) return u.replace(/^https?:\/\/(www\.)?comix\.(to|ws)/, HOST);
  return HOST + (u.charAt(0) === "/" ? "" : "/") + u;
}

// Trang browse: genres = "8,98966", extra = "&types=manhwa&sort=score:desc"
function browseUrl(genres, extra) {
  var q = "content_rating=" + ALL_RATINGS;
  if (genres) q = "genres_in=" + genres + "&" + q;
  return HOST + "/browse?" + q + str(extra);
}

function setParam(url, key, value) {
  url = str(url);
  var re = new RegExp("([?&])" + key + "=[^&#]*");
  if (re.test(url)) return url.replace(re, "$1" + key + "=" + value);
  return url + (url.indexOf("?") >= 0 ? "&" : "?") + key + "=" + value;
}

function now() { return new Date().getTime(); }

// Mở trình duyệt, chờ tới khi test(doc) đúng hoặc hết giờ. Trả {b, doc}
function openPage(url, test, waitMs) {
  var b = Engine.newBrowser();
  try { b.setUserAgent(UserAgent.system()); } catch (e) { b.setUserAgent(UserAgent.android()); }
  b.launch(url, 25000);
  var doc = waitDoc(b, test, waitMs || 15000);
  return { b: b, doc: doc };
}

function waitDoc(b, test, ms) {
  var end = now() + ms;
  var doc = b.html();
  while (!test(doc) && now() < end) {
    sleep(500);
    doc = b.html();
  }
  return doc;
}

// Thông tin chẩn đoán khi trang không ra nội dung
function diag(doc, url) {
  try {
    var title = str(doc.select("title").text()).trim();
    var html = str(doc.html());
    var body = str(doc.select("body").text()).replace(/\s+/g, " ").trim();
    var nLink = doc.select("a[href*=/title/]").size();
    var cf = /Just a moment|Verify you are human|cf-chl|challenge-platform/i.test(html) ? " [Cloudflare]" : "";
    return "v2 | " + title + cf + " | html=" + html.length + " | link=" + nLink + " | " + body.substring(0, 160);
  } catch (e) {
    return "v2 | diag lỗi: " + e;
  }
}

function isDone(doc) { return doc.select("html[data-vbdone]").size() > 0; }

// ---- Danh sách truyện (browse / search) ----
function hasCards(doc) {
  return doc.select("a[href^=/title/] img").size() > 0 || str(doc.text()).indexOf("No comics match") >= 0;
}

function parseCards(doc) {
  var map = {};
  var order = [];
  var links = doc.select("a[href^=/title/]");
  for (var i = 0; i < links.size(); i++) {
    var a = links.get(i);
    var path = str(a.attr("href")).split("?")[0].split("#")[0].replace(/\/+$/, "");
    if (!/^\/title\/[^\/]+$/.test(path)) continue;
    var it = map[path];
    if (!it) {
      it = { name: "", link: HOST + path, cover: "", description: "", host: HOST };
      map[path] = it;
      order.push(path);
    }
    var t = str(a.text()).replace(/\s+/g, " ").trim();
    var img = a.select("img").first();
    if (img) {
      if (!it.cover) it.cover = absUrl(img.attr("src"));
      if (!it.name) it.name = str(img.attr("alt")).trim();
    }
    var m = /Ch\.\s*[\d.]+/.exec(t);
    if (m && !it.description) it.description = m[0];
    // thẻ <a> chỉ chứa tên truyện
    if (!img && t && t.length < 200 && !/^Ch\./.test(t)) it.name = t;
  }
  var out = [];
  for (var j = 0; j < order.length; j++) if (map[order[j]].name) out.push(map[order[j]]);
  return out;
}

function hasNextPage(doc, p) {
  if (doc.select("button[aria-label='Next page']:not([disabled])").size() > 0) return true;
  var btns = doc.select("nav[aria-label='Pagination'] button, nav[aria-label='Pagination'] a");
  for (var i = 0; i < btns.size(); i++) {
    if (str(btns.get(i).text()).trim() == String(p + 1)) return true;
  }
  return false;
}

function listPage(url, page) {
  var p = parseInt(page || "1", 10);
  if (isNaN(p) || p < 1) p = 1;
  var r = null;
  try {
    r = openPage(setParam(url, "page", p), hasCards, 20000);
    var items = parseCards(r.doc);
    if (items.length == 0 && str(r.doc.text()).indexOf("No comics match") < 0)
      return Response.success([{ name: "⚠ " + diag(r.doc), link: url, cover: "", description: "Chụp màn hình dòng này gửi lại để sửa", host: HOST }], null);
    return Response.success(items, items.length > 0 && hasNextPage(r.doc, p) ? String(p + 1) : null);
  } catch (e) {
    return Response.success([{ name: "⚠ v2 lỗi: " + e, link: url, cover: "", description: "", host: HOST }], null);
  } finally {
    if (r) r.b.close();
  }
}
