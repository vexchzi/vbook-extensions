// config.js - AO3 (archiveofourown.org)
//   Tìm/lọc : /works/search?work_search[query]=..&work_search[sort_column]=..&page=N
//   Tag     : /tags/<tag>/works?page=N
//   Truyện  : /works/<id>?view_adult=true
//   Mục lục : /works/<id>/navigate
//   Chương  : /works/<id>/chapters/<cid>?view_adult=true

var HOST = "https://archiveofourown.org";

function str(x) { return x === null || x === undefined ? "" : String(x); }

function absUrl(u) {
  u = str(u).trim();
  if (!u) return "";
  if (u.indexOf("//") === 0) return "https:" + u;
  if (u.indexOf("http") === 0) return u;
  return HOST + (u.charAt(0) === "/" ? "" : "/") + u;
}

function workId(url) {
  var m = /\/works\/(\d+)/.exec(str(url));
  return m ? m[1] : "";
}

// Thêm/ghi đè tham số query
function setParam(url, key, value) {
  url = str(url);
  var hash = "";
  var h = url.indexOf("#");
  if (h >= 0) { hash = url.substring(h); url = url.substring(0, h); }
  var re = new RegExp("([?&])" + key.replace(/[\[\]]/g, "\\$&") + "=[^&]*");
  if (re.test(url)) url = url.replace(re, "$1" + key + "=" + value);
  else url += (url.indexOf("?") >= 0 ? "&" : "?") + key + "=" + value;
  return url + hash;
}

function adultUrl(url) { return setParam(url, "view_adult", "true"); }

function searchUrl(query, extra) {
  return HOST + "/works/search?work_search%5Bquery%5D=" + encodeURIComponent(str(query)) + str(extra);
}

// Tải trang + phát hiện chặn bot / giới hạn / cần đăng nhập. Trả {doc} hoặc {error}
function getDoc(url) {
  var res = fetch(url, { headers: { "Accept-Language": "en-US,en;q=0.9" } });
  if (res.status == 429) return { error: "AO3 đang giới hạn lượt tải (429). Đợi vài phút rồi thử lại." };
  if (res.status == 404) return { error: "Không tìm thấy trang (404)." };
  if (!res.ok) return { error: "AO3 trả lỗi " + res.status };
  var html = str(res.text());
  if (html.indexOf("Retry later") >= 0 && html.length < 3000)
    return { error: "AO3 đang quá tải, thử lại sau ít phút." };
  if (html.indexOf("bot servers are currently overloaded") >= 0)
    return { error: "AO3 tạm chặn kết nối (nghi là bot). Tắt VPN rồi thử lại sau." };
  var doc = Html.parse(html);
  if (doc.select("#loginform, form#new_user_session_small").size() > 0 &&
      (html.indexOf("only available to registered users") >= 0 || html.indexOf("restricted=true") >= 0 || doc.select("#workskin").size() == 0))
    return { error: "Truyện này chỉ dành cho thành viên đã đăng nhập AO3. Hãy đọc trên web." };
  return { doc: doc };
}

function tagTexts(el, sel) {
  var out = [];
  var tags = el.select(sel);
  for (var i = 0; i < tags.size(); i++) {
    var t = str(tags.get(i).text()).trim();
    if (t) out.push(t);
  }
  return out;
}

// Danh sách truyện (blurb) dùng chung cho tìm kiếm / tag
function parseList(doc) {
  var result = [];
  var seen = {};
  var items = doc.select("li.work.blurb, li.bookmark.blurb");
  for (var i = 0; i < items.size(); i++) {
    var it = items.get(i);
    var a = it.select("h4.heading a[href^=/works/]").first();
    if (!a) continue;
    var id = workId(a.attr("href"));
    if (!id || seen[id]) continue;
    seen[id] = true;
    var authors = tagTexts(it, "h4.heading a[rel=author]");
    var fandoms = tagTexts(it, "h5.fandoms a.tag");
    var chapters = str(it.select("dl.stats dd.chapters").text()).trim();
    var desc = [];
    if (authors.length) desc.push(authors.join(", "));
    if (fandoms.length) desc.push(fandoms.slice(0, 2).join(", "));
    if (chapters) desc.push("Ch " + chapters);
    result.push({
      name: str(a.text()).trim(),
      link: HOST + "/works/" + id,
      cover: "",
      description: desc.join(" • "),
      host: HOST
    });
  }
  return result;
}

function listPage(url, page) {
  var p = parseInt(page || "1", 10);
  if (isNaN(p) || p < 1) p = 1;
  var r = getDoc(setParam(url, "page", p));
  if (r.error) return Response.error(r.error);
  var items = parseList(r.doc);
  var more = r.doc.select("ol.pagination li.next a, ol.pagination a[rel=next]").size() > 0;
  return Response.success(items, items.length > 0 && more ? String(p + 1) : null);
}
