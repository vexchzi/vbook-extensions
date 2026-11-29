// Mục lục = (1) link trong bài/trang mục lục, giữ thứ tự của tác giả
//         + (2) trang con của trang mục lục
//         + (3) bài trong chuyên mục / chuỗi bài cùng tên chưa có trong (1), xếp theo số chương
load("config.js");

function execute2(url) {
  var info = parseUrl(url);
  if (!info) return Response.error("Link không hợp lệ");
  var f = findStory(info);
  if (f.error) return Response.success([{ name: "⚠ " + f.error, url: url, host: "https://" + (info.host || "") }]);
  var s = f.story;
  var host = "https://" + info.host;
  var list = [], seen = {};
  function key(u) { return str(u).replace(/[#?].*$/, "").replace(/\/+$/, ""); }
  function add(name, link) {
    var k = key(link);
    if (!k || seen[k]) return;
    seen[k] = true;
    list.push({ name: decode(name), url: link, host: host });
  }
  if (s.tocItem) seen[key(s.tocItem.link)] = true;
  var links = s.links || [];
  for (var i = 0; i < links.length; i++) add(links[i].name, links[i].url);

  // trang con
  var pageItem = s.tocItem || s.item;
  if (pageItem && (s.isPage || str(pageItem.type) == "page")) {
    var ch = wp(info.host, "pages?parent=" + pageItem.id + "&per_page=100&orderby=menu_order&order=asc&_fields=id,link,title,menu_order");
    if (!ch.error && ch.data.length) {
      var kids = ch.data.slice(0);
      kids.sort(function (a, b) {
        var x = chapOrder(itemTitle(a)), y = chapOrder(itemTitle(b));
        if (x !== null && y !== null) return x - y;
        return (a.menu_order || 0) - (b.menu_order || 0);
      });
      for (var c = 0; c < kids.length; c++) add(itemTitle(kids[c]), kids[c].link);
    }
  }

  // chuyên mục / chuỗi bài
  var extra = [];
  if (s.category) extra = categoryPosts(info.host, s.category.id, 20);
  else if (s.series) extra = seriesPosts(info.host, s.series);
  var rest = [];
  for (var e = 0; e < extra.length; e++) {
    var t = itemTitle(extra[e]);
    if (seen[key(extra[e].link)]) continue;
    if (list.length && chapOrder(t) === null) continue; // có mục lục rồi thì chỉ bổ sung bài có số chương
    if (!list.length && /m[ụu]c\s*l[ụu]c|giới thiệu|văn án/i.test(t) && chapOrder(t) === null) continue;
    rest.push({ name: t, link: extra[e].link, ord: chapOrder(t), i: e });
  }
  var last = 0;
  for (var r = 0; r < rest.length; r++) { if (rest[r].ord === null) rest[r].ord = last + 0.001 * (r + 1) / (rest.length + 1); else last = rest[r].ord; }
  rest.sort(function (a, b) { return a.ord - b.ord || a.i - b.i; });
  for (var k = 0; k < rest.length; k++) add(rest[k].name, rest[k].link);

  if (!list.length && s.item) add(itemTitle(s.item) || "Đọc", s.item.link);
  if (!list.length) list.push({ name: "⚠ Không tìm thấy chương", url: url, host: host });
  return Response.success(list);
}

function execute(url) {
  try { return execute2(url); } catch (e) { return Response.success([{ name: "⚠ Lỗi: " + e + (e && e.lineNumber ? " @" + e.lineNumber : ""), url: url, host: "" }]); }
}
