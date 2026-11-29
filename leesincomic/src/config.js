// config.js - Leesin Comic (web React, dữ liệu lấy qua /api.php)
//   get_comics              : TOÀN BỘ ~700 truyện + chương (6MB) -> chỉ tải 1 lần, rút gọn rồi lưu cacheStorage 15 phút
//   get_comic&slug=         : 1 truyện + danh sách chương (~24KB)
//   get_chapter&comicSlug=&chapterNumber=&id= : ảnh của 1 chương (~3KB)
// Chương đặt mật khẩu (isPasswordProtected) KHÔNG đọc trong app - phải nhập mật khẩu trên web.
// Chương hẹn giờ (scheduledDate ở tương lai) được ẩn tới khi ra.

var HOST = "https://leesincomic.com";
var API = HOST + "/api.php";
var CACHE_KEY = "leesin_catalog_v1";
var CACHE_MS = 15 * 60 * 1000;
var PAGE_SIZE = 30;

function str(x) { return x === null || x === undefined ? "" : String(x); }

function getJson(url) {
  var res = fetch(url, { headers: { "Accept": "application/json", "Referer": HOST + "/" } });
  if (!res.ok) throw new Error("HTTP " + res.status + " - " + url);
  return JSON.parse(str(res.text()));
}

// "2026-11-13 20:18:44" | "2025-09-13T05:00:00.000Z" -> "2026-11-13 20:18:44" (so sánh được)
function timeKey(s) {
  return str(s).replace("T", " ").substring(0, 19);
}

function nowKey() {
  return new Date().toISOString().replace("T", " ").substring(0, 19);
}

function isFuture(chap) {
  var sd = chap.scheduledDate || chap.scheduled_date;
  return sd ? timeKey(sd) > nowKey() : false;
}

function normalize(s) {
  s = str(s).toLowerCase();
  s = s.replace(/[àáạảãâầấậẩẫăằắặẳẵ]/g, "a").replace(/[èéẹẻẽêềếệểễ]/g, "e").replace(/[ìíịỉĩ]/g, "i")
    .replace(/[òóọỏõôồốộổỗơờớợởỡ]/g, "o").replace(/[ùúụủũưừứựửữ]/g, "u").replace(/[ỳýỵỷỹ]/g, "y").replace(/đ/g, "d");
  return s.replace(/\s+/g, " ").trim();
}

function comicUrl(slug) { return HOST + "/truyen/" + slug; }

function slugFromUrl(url) {
  var m = /\/truyen\/([^\/?#]+)/.exec(str(url));
  return m ? decodeURIComponent(m[1]) : "";
}

// Danh sách truyện rút gọn (có cache)
function loadCatalog() {
  try {
    var cached = cacheStorage.getItem(CACHE_KEY);
    if (cached) {
      var obj = JSON.parse(str(cached));
      if (obj && obj.time && (new Date().getTime() - obj.time) < CACHE_MS && obj.list && obj.list.length) return obj.list;
    }
  } catch (e) {}

  var data = getJson(API + "?action=get_comics");
  var comics = data.comics || [];
  var list = [];
  for (var i = 0; i < comics.length; i++) {
    var c = comics[i];
    if (!c || !c.slug) continue;
    var chaps = c.chapters || [];
    var last = null, lastTime = "", count = 0;
    for (var k = 0; k < chaps.length; k++) {
      if (isFuture(chaps[k])) continue;
      count++;
      var t = timeKey(chaps[k].createdAt || chaps[k].created_at);
      if (!last || Number(chaps[k].chapterNumber) > Number(last.chapterNumber)) last = chaps[k];
      if (t > lastTime) lastTime = t;
    }
    list.push({
      t: str(c.title),
      s: str(c.slug),
      c: str(c.coverImage || c.cover_image),
      st: str(c.status),
      g: c.genres || [],
      v: Number(c.views) || 0,
      h: !!(c.isHot || c.is_hot == 1),
      tr: !!(c.isTrending || c.is_trending == 1),
      lc: last ? str(last.chapterNumber) : "",
      n: count,
      u: lastTime || timeKey(c.updated_at),
      cr: timeKey(c.createdAt || c.created_at),
      o: str(c.otherNames || c.other_names)
    });
  }
  try { cacheStorage.setItem(CACHE_KEY, JSON.stringify({ time: new Date().getTime(), list: list })); } catch (e) {}
  return list;
}

// Thứ tự "mới cập nhật" chuẩn của web: danh sách 100 truyện trong HTML gốc trang chủ (~25KB)
function latestRank() {
  var rank = {};
  try {
    var res = fetch(HOST + "/");
    if (res.ok) {
      var html = str(res.text());
      var re = /href="\/truyen\/([^"\/?#]+)"/g, m, i = 0;
      while ((m = re.exec(html)) !== null) {
        if (rank[m[1]] === undefined) rank[m[1]] = i++;
      }
    }
  } catch (e) {}
  return rank;
}

function isCompleted(st) { return /hoàn thành|full|completed/i.test(st); }

function toItem(x) {
  var desc = x.lc ? "Chương " + x.lc : "";
  if (x.st) desc = desc ? desc + " • " + x.st : x.st;
  return { name: x.t, link: comicUrl(x.s), cover: x.c, description: desc, host: HOST };
}

function paginate(list, page) {
  var p = parseInt(page || "1", 10);
  if (isNaN(p) || p < 1) p = 1;
  var start = (p - 1) * PAGE_SIZE;
  var end = Math.min(start + PAGE_SIZE, list.length);
  var items = [];
  for (var i = start; i < end; i++) items.push(toItem(list[i]));
  return Response.success(items, end < list.length ? String(p + 1) : null);
}
