// config.js - WordPress AIO v2
// Dùng REST API chuẩn của WordPress (wp/v2):
//   *.wordpress.com / tên miền WP.com : https://public-api.wordpress.com/wp/v2/sites/<host>/...
//   WordPress tự cài                  : https://<host>/wp-json/wp/v2/...
// Không dùng parent()/outerHtml()/tagName() vì vBook không hỗ trợ.

// ==== Blog hiện ở Khám Phá: ["tên hiển thị", "tên miền"] ====
var BLOGS = [
  ["Lương Nguyệt Mãn Ốc", "nhuyenngoconhuong.wordpress.com"],
  ["Lạc Hoa Lưu Thuỷ", "lachoaluuthuy.wordpress.com"],
  ["These Letters That Matter", "theselettersthatmatter.wordpress.com"],
  ["Gió Bắc Nhỏ", "giobacnho.wordpress.com"],
  ["Cấp Ngã Giang Sơn", "capngagiangson.wordpress.com"],
  ["Minh Nguyệt Điện", "minhnguyetdien170320.wordpress.com"],
  ["Hoa Hoa Hoa", "hoahoahoa1104.wordpress.com"]
];

var SKIP_CAT = /^(uncategorized|chưa (được )?phân loại|khác|other|thông báo|review|tâm sự|linh tinh|tản mạn|life|social|film|academic|irrelevance|giới thiệu|news|blog)/i;
var SKIP_PAGE = /about|giới thiệu|liên hệ|contact|password|mật khẩu|pass\b|privacy|chính sách|thông báo|faq|donate|ủng hộ|request|order/i;

function str(x) { return x === null || x === undefined ? "" : String(x); }

function decode(s) {
  return str(s).replace(/&#(\d+);/g, function (m, n) { return String.fromCharCode(parseInt(n, 10)); })
    .replace(/&#x([0-9a-f]+);/gi, function (m, n) { return String.fromCharCode(parseInt(n, 16)); })
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;| /g, " ");
}

function stripTags(h) { return decode(str(h).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim(); }

function safeDecode(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }

// ---------- API ----------
var BASES = {};

function getJson(url) {
  var res = fetch(url);
  var txt = "";
  try { txt = str(res.text()); } catch (e) { txt = ""; }
  var j = null;
  try { j = JSON.parse(txt); } catch (e2) { j = null; }
  return { ok: res.ok, status: res.status, json: j };
}

function apiError(r) {
  if (r.json && r.json.message) return str(r.json.message).replace("This site has been suspended.", "Blog này đã bị WordPress khoá.") + (r.json.code ? " (" + r.json.code + ")" : "");
  return "API lỗi " + r.status;
}

function base(host) {
  if (BASES[host]) return BASES[host];
  var wpcom = "https://public-api.wordpress.com/wp/v2/sites/" + host;
  if (/\.wordpress\.com$/i.test(host)) { BASES[host] = wpcom; return wpcom; }
  var t = getJson(wpcom + "/posts?per_page=1&_fields=id");
  if (t.ok && t.json && t.json.length !== undefined) { BASES[host] = wpcom; return wpcom; }
  BASES[host] = "https://" + host + "/wp-json/wp/v2";
  return BASES[host];
}

// Trả {data} hoặc {error}
function wp(host, path) {
  var r = getJson(base(host) + "/" + path);
  if (!r.ok || !r.json || (r.json.code && !r.json.length)) return { error: apiError(r) };
  return { data: r.json };
}

var POST_FIELDS = "id,link,title,content,categories,tags,parent,type,jetpack_featured_media_url,date";

// ---------- Phân tích link ----------
function parseUrl(url) {
  url = str(url).trim();
  var m = /^https?:\/\/([^\/?#]+)(\/[^?#]*)?(\?[^#]*)?/i.exec(url);
  if (!m) return null;
  var host = m[1].toLowerCase().replace(/^www\./, "");
  var path = m[2] || "/";
  var query = m[3] || "";
  var r = { host: host, origin: "https://" + host, url: url };
  var q = /[?&](p|page_id)=(\d+)/.exec(query);
  if (q) { r.id = q[2]; r.kind = q[1] == "p" ? "post" : "page"; return r; }
  var segs = [];
  var raw = path.split("/");
  for (var i = 0; i < raw.length; i++) if (raw[i]) segs.push(safeDecode(raw[i]));
  // bỏ /page/N và số trang cuối (bài chia trang)
  if (segs.length >= 2 && segs[segs.length - 2] == "page" && /^\d+$/.test(segs[segs.length - 1])) segs = segs.slice(0, segs.length - 2);
  if (segs.length >= 2 && /^\d{1,3}$/.test(segs[segs.length - 1]) && !/^\d{4}$/.test(segs[segs.length - 2])) segs = segs.slice(0, segs.length - 1);
  if (!segs.length) { r.kind = "root"; return r; }
  if (segs[0] == "category" && segs.length > 1) { r.kind = "category"; r.slug = segs[segs.length - 1]; return r; }
  if (segs[0] == "tag" && segs.length > 1) { r.kind = "tag"; r.slug = segs[segs.length - 1]; return r; }
  if (segs.length >= 4 && /^\d{4}$/.test(segs[0]) && /^\d{2}$/.test(segs[1])) { r.kind = "post"; r.slug = segs[3]; return r; }
  r.kind = "page"; r.slug = segs[segs.length - 1];
  return r;
}

function slugParam(s) { return encodeURIComponent(str(s).toLowerCase()); }

// Lấy bài/trang theo link. Trả {item} hoặc {error}
function getItem(info) {
  var tries = [];
  if (info.id) tries = [(info.kind == "page" ? "pages/" : "posts/") + info.id + "?_fields=" + POST_FIELDS];
  else if (info.kind == "post") tries = ["posts?slug=" + slugParam(info.slug) + "&_fields=" + POST_FIELDS, "pages?slug=" + slugParam(info.slug) + "&_fields=" + POST_FIELDS];
  else tries = ["pages?slug=" + slugParam(info.slug) + "&_fields=" + POST_FIELDS, "posts?slug=" + slugParam(info.slug) + "&_fields=" + POST_FIELDS];
  var lastErr = "Không tìm thấy bài (có thể đã xoá hoặc riêng tư)";
  for (var i = 0; i < tries.length; i++) {
    var r = wp(info.host, tries[i]);
    if (r.error) { lastErr = r.error; if (/khoá|suspended|disabled/i.test(r.error)) break; continue; }
    var d = r.data;
    if (d && d.length !== undefined) { if (d.length) return { item: d[0] }; continue; }
    if (d && d.id) return { item: d };
  }
  return { error: lastErr };
}

function itemTitle(it) { return decode(it && it.title ? (it.title.rendered !== undefined ? it.title.rendered : it.title) : ""); }
function itemHtml(it) { return str(it && it.content ? (it.content.rendered !== undefined ? it.content.rendered : it.content) : ""); }
function isProtected(it) { return !!(it && it.content && it.content["protected"]); }

// ---------- Số chương ----------
function chapOrder(title) {
  var t = decode(title);
  var nt = /(ngoại truyện|phiên ngoại|\bNT|\bPN|extra|side story|番外)\s*[:.\-]?\s*(\d+(?:\.\d+)?)?/i.exec(t);
  if (nt) return 100000 + (nt[2] ? parseFloat(nt[2]) : 0);
  var m = /(?:chương|chap(?:ter)?|ch\.?|c\.?|hồi|tiết|phần|第)\s*0*(\d+(?:\.\d+)?)/i.exec(t);
  if (m) return parseFloat(m[1]);
  var tail = /(?:^|[\s\-–—#:])0*(\d+(?:\.\d+)?)\s*(\(.*\))?\s*$/.exec(t);
  if (tail) return parseFloat(tail[1]);
  return null;
}

// Tên truyện từ tên chương: "Crush c16" → "Crush", "Không mừng – Chương 1" → "Không mừng"
function seriesName(title) {
  var t = decode(title).replace(/^\s*\[[^\]]*\]\s*/, "");
  return t.replace(/\s*[\-–—:|]*\s*(chương|chap(ter)?|ch\.?|c\.?|tập|phần|hồi|ngoại truyện|phiên ngoại|NT|PN)\s*\d+.*$/i, "")
    .replace(/\s*[\-–—:#]\s*\d+(\.\d+)?\s*(\(.*\))?\s*$/, "").replace(/\s+0*\d{1,4}(\.\d+)?\s*(\(.*\))?\s*$/, "").trim();
}

function cleanStoryName(t) {
  return decode(t).replace(/^\s*\[(mục lục|ml|đam mỹ|dm|edit|bl|ngôn tình)[^\]]*\]\s*/i, "")
    .replace(/\s*[\-–—:|]\s*m[ụu]c l[ụu]c\s*$/i, "").replace(/^\s*m[ụu]c l[ụu]c\s*[\-–—:|]\s*/i, "").trim();
}

// ---------- Đọc mục lục trong bài ----------
// Trả [{name, url}] theo thứ tự; tự nhận tiêu đề mục (Chính truyện / Ngoại truyện / Quyển ...)
function tocLinks(info, html, selfLink) {
  html = str(html);
  var start = 0;
  var mk = html.search(/m[ụu]c\s*l[ụu]c|danh sách chương/i);
  if (mk > 0) {
    var after = html.substring(mk).match(/<a\b/gi);
    if (after && after.length >= 3) start = mk;
  }
  var src = html.substring(start);
  var re = /<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>|<(h[1-6]|strong|b|th)\b[^>]*>([\s\S]*?)<\/\3>/gi;
  var m, section = "", out = [], idx = {};
  var self = str(selfLink).replace(/[#?].*$/, "").replace(/\/+$/, "");
  var selfInfo = selfLink ? parseUrl(selfLink) : null;
  while ((m = re.exec(src)) !== null) {
    if (m[3]) {
      if (/<a\b/i.test(m[4])) continue;
      var h = stripTags(m[4]);
      if (h && h.length <= 60 && !/m[ụu]c\s*l[ụu]c/i.test(h)) section = h;
      continue;
    }
    var href = decode(m[1]).replace(/#.*$/, "");
    var text = stripTags(m[2]);
    if (!text) continue;
    var p = parseUrl(href);
    if (!p || p.host != info.host || p.kind == "root" || p.kind == "category" || p.kind == "tag") continue;
    var key = href.replace(/\?.*$/, "").replace(/\/+$/, "");
    if (selfInfo && p.slug && p.slug == selfInfo.slug) continue;
    if (key == self || /\/(password|pass|mat-khau)\/?$/i.test(key) || /wp-content\/uploads|\.(jpe?g|png|gif|webp)$/i.test(key)) continue;
    if (/^(trước|sau|prev|next|«|»|←|→|mục lục|ml|home|trang chủ)$/i.test(text)) continue;
    var name = text;
    if (/^(c\.?|ch\.?|chap\.?)?\s*\d+(\.\d+)?$/i.test(text)) {
      var n = text.replace(/^[^\d]*/, "").replace(/^0+(\d)/, "$1");
      if (/ngoại|phiên|extra|NT\b|PN\b|番外/i.test(section)) name = "Ngoại truyện " + n;
      else name = "Chương " + n;
    }
    if (idx[key] !== undefined) {
      var it = out[idx[key]];
      if (name != it.name && it.name.indexOf(name) < 0 && name.length > 1) it.name = it.name + " · " + name;
      continue;
    }
    idx[key] = out.length;
    out.push({ name: name, url: href });
  }
  return out;
}

function firstImage(html) {
  var re = /<img\b[^>]*>/gi, m;
  while ((m = re.exec(str(html))) !== null) {
    var tag = m[0];
    var s = /(?:data-orig-file|data-large-file|src)\s*=\s*["']([^"']+)["']/i.exec(tag);
    if (!s) continue;
    var u = decode(s[1]);
    if (/smilies|emoji|wpcom-smileys|gravatar|\.gif(\?|$)|pixel|stats/i.test(u)) continue;
    var w = /width\s*=\s*["']?(\d+)/i.exec(tag);
    if (w && parseInt(w[1], 10) < 100) continue;
    return u.replace(/\?.*$/, "");
  }
  return "";
}

// ---------- Truyện từ bài ----------
// Trả {story} = {name, host, tocItem?, category?, series?, item}
function categoryInfo(host, ids) {
  if (!ids || !ids.length) return [];
  var r = wp(host, "categories?include=" + ids.join(",") + "&_fields=id,name,slug,count");
  return r.error ? [] : r.data;
}

function pickCategory(cats) {
  var best = null;
  for (var i = 0; i < cats.length; i++) {
    var c = cats[i];
    if (!c || SKIP_CAT.test(decode(c.name)) || (c.count || 0) < 2) continue;
    if (!best || c.count < best.count) best = c;
  }
  return best;
}

function categoryPosts(host, catId, max) {
  var all = [];
  for (var page = 1; page <= (max || 20); page++) {
    var r = wp(host, "posts?categories=" + catId + "&per_page=100&page=" + page + "&orderby=date&order=asc&_fields=id,link,title,date,jetpack_featured_media_url");
    if (r.error || !r.data || !r.data.length) break;
    for (var i = 0; i < r.data.length; i++) all.push(r.data[i]);
    if (r.data.length < 100) break;
  }
  return all;
}

function seriesPosts(host, name) {
  var r = wp(host, "posts?search=" + encodeURIComponent(name) + "&per_page=100&_fields=id,link,title,date");
  if (r.error) return [];
  var out = [];
  var key = name.toLowerCase();
  for (var i = 0; i < r.data.length; i++) {
    var t = itemTitle(r.data[i]);
    if (seriesName(t).toLowerCase() == key) out.push(r.data[i]);
  }
  return out;
}

function findStory(info) {
  if (info.kind == "category") {
    var cr = wp(info.host, "categories?slug=" + slugParam(info.slug) + "&_fields=id,name,slug,count");
    if (cr.error || !cr.data.length) return { error: cr.error || "Không tìm thấy chuyên mục" };
    return { story: { host: info.host, category: cr.data[0], name: decode(cr.data[0].name) } };
  }
  if (info.kind == "root" || info.kind == "tag") return { error: "Đây là trang chủ/tag của blog. Dán link vào ô Tìm kiếm để xem danh sách truyện." };
  var g = getItem(info);
  if (g.error) return { error: g.error };
  var it = g.item;
  var story = { host: info.host, item: it, name: "" };
  var links = isProtected(it) ? [] : tocLinks(info, itemHtml(it), it.link);
  if (links.length >= 3) { story.tocItem = it; story.links = links; }
  if (str(it.type) == "page" || it.parent !== undefined && it.type == "page") story.isPage = true;
  var cats = categoryInfo(info.host, it.categories || []);
  var cat = pickCategory(cats);
  if (cat) story.category = cat;
  if (!story.tocItem && cat) {
    // tìm bài mục lục trong chuyên mục
    var r = wp(info.host, "posts?categories=" + cat.id + "&search=" + encodeURIComponent("mục lục") + "&per_page=5&_fields=" + POST_FIELDS);
    if (!r.error && r.data.length) {
      var tl = tocLinks({ host: info.host }, itemHtml(r.data[0]), r.data[0].link);
      if (tl.length >= 3) { story.tocItem = r.data[0]; story.links = tl; }
    }
  }
  if (!story.tocItem && !cat) {
    var sn = seriesName(itemTitle(it));
    if (sn && sn != itemTitle(it)) story.series = sn;
  }
  story.name = story.tocItem ? cleanStoryName(itemTitle(story.tocItem)) : (cat ? decode(cat.name) : (story.series || itemTitle(it)));
  return { story: story };
}

function storyLink(host, story) {
  if (story.tocItem) return story.tocItem.link;
  if (story.category) return "https://" + host + "/category/" + story.category.slug + "/";
  return story.item ? story.item.link : "";
}
