// config.js - Hằng số & hàm dùng chung cho extension Helium Team
// Toàn bộ dữ liệu truyện của heliumtg.com nằm trong 1 file JSON tĩnh:
//   /assets/data/data.json  =>  { "<slug>": { title, cover, author, status, tags, chapters: [...] }, ... }
// Ảnh chương = chapter.folder + "/" + chapter.images[i]

var HOST = "https://heliumtg.com";
var DATA_URL = HOST + "/assets/data/data.json";
var PAGE_SIZE = 24;

function loadData() {
  var response = fetch(DATA_URL);
  if (!response.ok) return null;
  try {
    return JSON.parse(response.text());
  } catch (e) {
    return null;
  }
}

function mangaUrl(slug) {
  return HOST + "/manga/" + encodeURIComponent(slug) + "/";
}

function chapterUrl(slug, chapId) {
  return HOST + "/manga/" + encodeURIComponent(slug) + "/chapter/" + encodeURIComponent(String(chapId)) + "/";
}

// Lấy slug truyện từ URL /manga/<slug>/...
function getSlug(url) {
  var m = /\/manga\/([^\/?#]+)/.exec(url);
  return m ? decodeURIComponent(m[1]) : "";
}

// Lấy id chương từ URL /manga/<slug>/chapter/<id>/
function getChapId(url) {
  var m = /\/chapter\/([^\/?#]+)/.exec(url);
  return m ? decodeURIComponent(m[1]) : "";
}

// Chuỗi thời gian so sánh được ("2025-09-08T19:00:00")
function timeKey(s) {
  return s ? String(s).substring(0, 19) : "";
}

function nowKey() {
  return new Date().toISOString().substring(0, 19);
}

// Danh sách chương đã phát hành, sắp xếp cũ -> mới
function getChapters(manga) {
  var list = [];
  var chaps = manga.chapters || [];
  var now = nowKey();
  for (var i = 0; i < chaps.length; i++) {
    var c = chaps[i];
    if (!c || !c.folder || !c.pages) continue; // chương chưa có ảnh (web cũng ẩn)
    if (c.createAt && timeKey(c.createAt) > now) continue; // chương hẹn giờ chưa ra
    list.push(c);
  }
  list.sort(function (a, b) {
    var x = parseFloat(a.id), y = parseFloat(b.id);
    if (isNaN(x) || isNaN(y)) return String(a.id) < String(b.id) ? -1 : 1;
    return x - y;
  });
  return list;
}

function latestChapter(manga) {
  var list = getChapters(manga);
  return list.length > 0 ? list[list.length - 1] : null;
}

function statusText(status) {
  if (status === "Completed") return "Hoàn thành";
  if (status === "Ongoing") return "Đang tiến hành";
  if (status === "Hiatus") return "Tạm ngưng";
  return status || "";
}

// Bỏ dấu tiếng Việt + chữ thường, dùng cho tìm kiếm / so khớp tag
function normalize(s) {
  if (!s) return "";
  s = String(s).toLowerCase();
  s = s.replace(/[àáạảãâầấậẩẫăằắặẳẵ]/g, "a");
  s = s.replace(/[èéẹẻẽêềếệểễ]/g, "e");
  s = s.replace(/[ìíịỉĩ]/g, "i");
  s = s.replace(/[òóọỏõôồốộổỗơờớợởỡ]/g, "o");
  s = s.replace(/[ùúụủũưừứựửữ]/g, "u");
  s = s.replace(/[ỳýỵỷỹ]/g, "y");
  s = s.replace(/đ/g, "d");
  s = s.replace(/\s+/g, " ");
  return s.trim();
}

function fixCover(c) {
  if (!c) return "";
  c = String(c);
  if (c.indexOf("http") === 0) return c;
  return HOST + (c.charAt(0) === "/" ? "" : "/") + c;
}

// Chuyển 1 truyện thành item cho danh sách của vBook
function toItem(slug, manga) {
  var last = latestChapter(manga);
  var desc = last ? last.title : "";
  var st = statusText(manga.status);
  if (st) desc = desc ? desc + " • " + st : st;
  return {
    name: manga.title || slug,
    link: mangaUrl(slug),
    cover: fixCover(manga.cover),
    description: desc,
    host: HOST
  };
}

// Phân trang 1 mảng [{slug, manga}] -> Response.success(items, next)
function paginate(entries, page) {
  var p = parseInt(page || "1", 10);
  if (isNaN(p) || p < 1) p = 1;
  var start = (p - 1) * PAGE_SIZE;
  var end = Math.min(start + PAGE_SIZE, entries.length);
  var items = [];
  for (var i = start; i < end; i++) {
    items.push(toItem(entries[i].slug, entries[i].manga));
  }
  var next = end < entries.length ? String(p + 1) : null;
  return Response.success(items, next);
}
