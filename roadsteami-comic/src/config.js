// Roads Team (roadsteami.com) - dùng chung cho bản truyện tranh và bản novel
var HOST = "https://roadsteami.com";

function str(x) { return x === null || x === undefined ? "" : String(x); }
function errText(e) { return str(e) + (e && e.lineNumber ? " @" + e.lineNumber : ""); }

function absUrl(u) {
  u = str(u).trim();
  if (!u) return "";
  if (u.indexOf("//") === 0) return "https:" + u;
  if (/^https?:/i.test(u)) return u.replace(/^https?:\/\/(www\.)?roadsteami\.(net|com)/i, HOST);
  return HOST + (u.charAt(0) === "/" ? "" : "/") + u;
}

function imgSrc(img) {
  if (!img) return "";
  var keys = ["data-src", "data-lazy-src", "src"];
  for (var i = 0; i < keys.length; i++) {
    var v = str(img.attr(keys[i])).trim();
    if (v && v.indexOf("data:") !== 0) return absUrl(v);
  }
  return "";
}

function getDoc(url) {
  var res = fetch(url, { headers: { "Referer": HOST + "/" } });
  if (!res.ok) return { error: "HTTP " + res.status };
  return { doc: Html.parse(str(res.text())) };
}

function slugOf(url) {
  var m = /roadsteami\.(?:com|net)\/(?:manga\/)?([^\/?#]+)/i.exec(str(url));
  return m ? m[1] : "";
}

function isNovelUrl(url) { return /^novel-/.test(slugOf(url)); }
function isChapterUrl(url) { return /-chapter-\d/.test(slugOf(url)); }

// Đọc mọi kiểu thẻ truyện của trang (rg-card, rstf-card, nt-card)
function parseCards(doc) {
  var out = [], seen = {};
  var cards = doc.select("article.rg-card, article.rstf-card, article.nt-card");
  for (var i = 0; i < cards.size(); i++) {
    var c = cards.get(i);
    var a = c.select("a[href]").first();
    if (!a) continue;
    var link = absUrl(a.attr("href"));
    if (!slugOf(link) || isChapterUrl(link) || seen[link]) continue;
    var img = c.select("img").first();
    var name = str(a.attr("aria-label"));
    var h = c.select("h2, h3, h4, .nt-card-title, [class*=title]").first();
    if (!name && h) name = h.text();
    if (!name && img) name = str(img.attr("alt"));
    name = name.replace(/^\s*NOVEL\s+/i, "").trim();
    if (!name) continue;
    seen[link] = 1;
    out.push({ name: name, link: link, cover: imgSrc(img), description: "", host: HOST });
  }
  return out;
}

function hasNextPage(doc, param, page) {
  return doc.select("a[href*='" + param + "=" + (page + 1) + "']").size() > 0;
}

// Thứ tự chương lấy từ link: ...-chapter-24-1/ → 24.1
function chapNo(url, text) {
  var m = /-chapter-(\d+)(?:-(\d+))?\/?$/.exec(str(url).replace(/[?#].*$/, ""));
  if (m) return parseFloat(m[1] + (m[2] ? "." + m[2] : ""));
  var t = /(\d+(?:\.\d+)?)/.exec(str(text));
  return t ? parseFloat(t[1]) : 1e9;
}

// ---- Danh sách: "home" | "novel" | "loc:<query>" | "tag:<slug>" ----
var TAG_IDS = {};
function tagId(slug) {
  if (TAG_IDS[slug]) return TAG_IDS[slug];
  var res = fetch(HOST + "/wp-json/wp/v2/tags?slug=" + encodeURIComponent(slug) + "&_fields=id");
  try { var j = JSON.parse(str(res.text())); if (j && j.length) { TAG_IDS[slug] = j[0].id; return j[0].id; } } catch (e) {}
  return 0;
}

function listPage(input, page, wantNovel) {
  var p = parseInt(page || "1", 10); if (isNaN(p) || p < 1) p = 1;
  input = str(input);
  var url, param;
  if (input == "home") { url = HOST + "/?roadsteam_home_pg=" + p; param = "roadsteam_home_pg"; }
  else if (input == "novel") { url = HOST + "/?roadsteam_home_type=novel&roadsteam_home_pg=" + p; param = "roadsteam_home_pg"; }
  else {
    var q = input;
    if (q.indexOf("tag:") === 0) { var id = tagId(q.substring(4)); q = id ? "rstf_tags[]=" + id : ""; }
    else if (q.indexOf("loc:") === 0) q = q.substring(4);
    // bản novel: chỉ lấy truyện có tag "Tiểu thuyết" (chế độ lọc "all" = phải có đủ các tag)
    if (wantNovel) q += (q ? "&" : "") + "rstf_tags[]=1381";
    url = HOST + "/loc-truyen/?rstf_mode=all" + (/rstf_sort=/.test(q) ? "" : "&rstf_sort=updated") + (q ? "&" + q : "") + "&rstf_page=" + p;
    param = "rstf_page";
  }
  var r = getDoc(url);
  if (r.error) return r;
  var all = parseCards(r.doc), items = [];
  for (var i = 0; i < all.length; i++) if (isNovelUrl(all[i].link) == !!wantNovel) items.push(all[i]);
  return { items: items, next: all.length && hasNextPage(r.doc, param, p) ? String(p + 1) : null };
}

// ---- Chi tiết ----
function infoValue(doc, label) {
  var items = doc.select(".summary_content .post-content_item");
  for (var i = 0; i < items.size(); i++) {
    var h = items.get(i).select(".summary-heading").first();
    if (h && h.text().trim().toLowerCase() == label.toLowerCase()) {
      var v = items.get(i).select(".summary-content").first();
      return v ? v.text().trim() : "";
    }
  }
  return "";
}

function storyDetail(url) {
  var r = getDoc(absUrl(url));
  if (r.error) return Response.error(r.error);
  var doc = r.doc;
  var h1 = doc.select(".roadsteam-menu h1, h1").first();
  var cover = imgSrc(doc.select(".summary_image img").first());
  if (!cover) { var og = doc.select("meta[property='og:image']").first(); if (og) cover = og.attr("content"); }
  var genres = [], gtxt = [];
  var ga = doc.select(".roadsteam-menu a[href*='/tag/']");
  var seen = {};
  for (var i = 0; i < ga.size(); i++) {
    var m = /\/tag\/([^\/?#]+)/.exec(ga.get(i).attr("href"));
    if (!m || seen[m[1]]) continue;
    seen[m[1]] = 1;
    gtxt.push(ga.get(i).text().trim());
    genres.push({ title: ga.get(i).text().trim(), input: "tag:" + m[1], script: "gen.js" });
  }
  var desc = doc.select(".description-summary .summary__content").first();
  var d = desc ? desc.html() : "";
  if (!str(d).replace(/<[^>]+>/g, "").trim()) { var od = doc.select("meta[property='og:description'], meta[name='description']").first(); d = od ? od.attr("content") : ""; }
  var author = infoValue(doc, "Tác giả"), other = infoValue(doc, "Tên khác"), status = infoValue(doc, "Trạng thái"), count = infoValue(doc, "Số lượng chap");
  var lines = [];
  if (other) lines.push("Tên khác: " + other);
  if (author) lines.push("Tác giả: " + author);
  if (status) lines.push("Trạng thái: " + status);
  if (count) lines.push("Số chương: " + count);
  return Response.success({
    name: h1 ? h1.text().replace(/^\s*NOVEL\s+/i, "").trim() : slugOf(url),
    cover: cover,
    host: HOST,
    author: author,
    description: d,
    detail: lines.join("<br>"),
    ongoing: !/hoàn/i.test(status + " " + gtxt.join(" ")),
    genres: genres
  });
}

function storyToc(url) {
  var r = getDoc(absUrl(url));
  if (r.error) return Response.error(r.error);
  var as = r.doc.select(".listing-chapters_wrap .chap-item a[href]");
  var list = [], seen = {};
  for (var i = 0; i < as.size(); i++) {
    var a = as.get(i), href = absUrl(a.attr("href"));
    if (seen[href]) continue;
    seen[href] = 1;
    list.push({ name: a.text().trim(), url: href, host: HOST, _n: chapNo(href, a.text()), _i: i });
  }
  list.sort(function (x, y) { return x._n - y._n || x._i - y._i; });
  for (var k = 0; k < list.length; k++) { delete list[k]._n; delete list[k]._i; }
  if (!list.length) return Response.success([{ name: "⚠ Không thấy chương", url: url, host: HOST }]);
  return Response.success(list);
}

// Thể loại phổ biến trên trang (id tag WordPress)
var TAGS = [["BL", 21], ["Manhwa", 56], ["18+", 36], ["ABO", 256], ["Hài hước", 40], ["Ngọt ngào", 296], ["Hiện đại", 128],
  ["Truyện ngắn", 147], ["Manga", 35], ["Niên hạ", 58], ["Niên thượng", 309], ["Kịch tính", 706], ["Công chiếm hữu", 24],
  ["Học đường", 38], ["Chữa lành", 285], ["Đơn phương", 140], ["Sống chung", 170], ["Siêu nhiên", 41], ["Viễn tưởng", 88],
  ["Tổn thương", 1389], ["Hành động", 87], ["Nhân thú", 172], ["Xuyên không", 1227], ["Tình đầu", 108], ["Hiểu lầm", 207],
  ["Giới giải trí", 292], ["Cổ trang", 271], ["Tái hợp", 416], ["Giam cầm", 410], ["Nhất thụ đa công", 65],
  ["Văn phòng", 130], ["Xã hội đen", 639], ["Bạn thời thơ ấu", 1406]];

var WANT_NOVEL = false;
