// Ô tìm kiếm của web cần "search identity" (chống bot) nên plugin không gọi nó.
// Thay vào đó: tải danh sách công khai (~500 bộ, 100/trang) rồi lọc theo tên / tác giả.
load("config.js");

function norm(s) { return str(s).toLowerCase().replace(/[^a-z0-9À-ỹ]+/g, " ").trim(); }

function execute(key, page) {
  try {
    var k = str(key).trim();
    var slug = slugOf(k);
    if (/webtoonlib\.to\/series\//i.test(k) && slug) return Response.success([{ name: slug, link: BASE + "/series/" + slug, cover: "", description: "Mở link", host: BASE }], null);
    var words = norm(k).split(" ");
    var out = [];
    for (var p = 1; p <= 10; p++) {
      var qs = "page=" + p + "&pageSize=100&sort=popularityAll" + (CONTENT_TYPE ? "&contentType=" + CONTENT_TYPE : "");
      var r = api("/webtoons?" + qs);
      if (r.error) { if (p == 1) return Response.error(r.error); break; }
      var items = r.data.items || [];
      for (var i = 0; i < items.length; i++) {
        var hay = norm(items[i].title + " " + items[i].author);
        var ok = true;
        for (var w = 0; w < words.length; w++) if (words[w] && hay.indexOf(words[w]) < 0) { ok = false; break; }
        if (ok) out.push(toItem(items[i]));
      }
      if (p * 100 >= (r.data.total || 0)) break;
    }
    return Response.success(out, null);
  } catch (e) { return Response.error("Lỗi: " + errText(e)); }
}
