// WebtoonLib - config
var BASE = "https://webtoonlib.to";
var API = "https://api.webtoonlib.to";
// HARDSUB = ảnh đã dịch sẵn tiếng Anh. Đổi thành "" để hiện cả bản SOFTSUB.
var CONTENT_TYPE = "HARDSUB";

function str(x) { return x === null || x === undefined ? "" : String(x); }
function abs(u) { u = str(u); if (!u) return ""; if (/^https?:/i.test(u)) return u; if (u.indexOf("//") == 0) return "https:" + u; return BASE + (u.charAt(0) == "/" ? "" : "/") + u; }

function headers() { return { "Referer": BASE + "/", "Origin": BASE, "Accept": "application/json, text/plain, */*" }; }

// Ảnh bìa gốc là .avif → đi qua bộ chuyển ảnh của chính trang để ra webp/jpg
function cover(u) {
  u = str(u).replace(/\?.*$/, "");
  if (!u) return "";
  return BASE + "/_next/image?url=" + encodeURIComponent(u) + "&w=384&q=75";
}

function api(path) {
  var res = fetch(API + path, { headers: headers() });
  var t = "";
  try { t = str(res.text()); } catch (e) {}
  var j = null;
  try { j = JSON.parse(t); } catch (e2) {}
  if (!res.ok || !j) return { error: (j && j.message ? str(j.message) : "API lỗi " + res.status) };
  return { data: j };
}

// input dạng "genre=Yaoi&sort=latestChapter&status=COMPLETED"
function listApi(input, page, q) {
  var p = parseInt(page || "1", 10); if (isNaN(p) || p < 1) p = 1;
  var qs = "page=" + p + "&pageSize=40";
  if (input) qs += "&" + input;
  if (!/sort=/.test(qs)) qs += "&sort=latestChapter";
  if (CONTENT_TYPE && !/contentType=/.test(qs)) qs += "&contentType=" + CONTENT_TYPE;
  var r = api("/webtoons?" + qs);
  if (r.error) return r;
  var items = r.data.items || [];
  var out = [];
  for (var i = 0; i < items.length; i++) out.push(toItem(items[i]));
  var total = r.data.total || 0;
  return { items: out, next: p * 40 < total ? String(p + 1) : null };
}

function toItem(w) {
  var st = str(w.status).toLowerCase();
  var desc = (w.totalChapters ? w.totalChapters + " ch" : "") + (st ? " · " + st : "") + (w.genres && w.genres.length ? " · " + w.genres.slice(0, 3).join(", ") : "");
  return { name: str(w.title), link: BASE + "/series/" + w.slug, cover: cover(w.cover), description: desc, host: BASE };
}

function slugOf(url) {
  var m = /\/series\/([a-z0-9-]+)/i.exec(str(url));
  return m ? m[1] : "";
}

function errText(e) { return str(e) + (e && e.lineNumber ? " @" + e.lineNumber : ""); }
