// config.js - 推书君 (tuishujun.com) - API JSON công khai
//   Thư viện : /api/listBookRepository?first_type_id=2&second_type_id=25..28&is_can_read=1&page=N
//   Theo tag : /api/searchBookByTag?search_value=耽美&sort_field=score|word_number&page=N&pageSize=20
//   Tìm kiếm : /api/searchBook?search_value=..&page=N
//   Chi tiết : /api/getBookDetail?book_id=  | Mục lục: /api/bookDirectory?book_id=
//   Chương   : /api/getBookChapterDetail?book_id=&chapter_id=&is_preload=0

var HOST = "https://www.tuishujun.com";
var API = "https://pre-api.tuishujun.com/api/";

function str(x) { return x === null || x === undefined ? "" : String(x); }

function api(path) {
  var res = fetch(API + path, { headers: { "Referer": HOST + "/", "Origin": HOST } });
  if (!res.ok) return { error: "API lỗi " + res.status };
  var j = res.json();
  if (!j || j.code != 200) return { error: "API: " + str(j && j.message) };
  return { data: j.data };
}

function bookId(url) {
  var m = /\/books\/(?:read\/)?(\d+)/.exec(str(url));
  return m ? m[1] : "";
}

// URL "ảo" cho gen.js: lib:<query>, tag:<tên>:<sort>
function libInput(second, canRead, extra) {
  return "lib:first_type_id=2&second_type_id=" + second + "&source=0&word_number_type=0&update_type=0&is_exclude_selected=0&is_can_read=" + (canRead ? 1 : 0) + "&is_filter_added_score=0" + str(extra);
}

function toItem(b) {
  var tags = b.tag && b.tag.length ? " · " + b.tag.slice(0, 3).join("/") : "";
  var read = str(b.source_name) == "息壤" || str(b.source_name) == "有毒" ? "" : " · " + str(b.source_name);
  return {
    name: str(b.title),
    link: HOST + "/books/" + b.book_id,
    cover: str(b.cover),
    description: str(b.author_nickname) + " · " + str(b.word_number_name) + " · " + str(b.process_name) + read + tags,
    host: HOST
  };
}

function listFrom(path, page, size) {
  var p = parseInt(page || "1", 10);
  if (isNaN(p) || p < 1) p = 1;
  var r = api(path + (path.indexOf("?") >= 0 ? "&" : "?") + "page=" + p);
  if (r.error) return Response.error(r.error);
  var d = r.data || {};
  var arr = d.data || [];
  var items = [];
  for (var i = 0; i < arr.length; i++) items.push(toItem(arr[i]));
  var more = false;
  if (d.has_more_pages === true) more = true;
  else if (d.last_page) more = p < d.last_page;
  else if (d.total) more = p * (size || arr.length || 1) < d.total;
  else more = arr.length >= (size || 10);
  return Response.success(items, items.length > 0 && more ? String(p + 1) : null);
}
