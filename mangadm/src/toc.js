// toc.js - Mục lục: lấy các link chương trong bài viết của truyện.
// Link chương có nhãn ngắn: 01, 22a, b (= chương 22b), 3.5, a11, Xmas Special, ONESHOT...
// Bỏ: link điều hướng (MỤC LỤC, CHƯƠNG TRƯỚC/SAU), link ngoài, link dài (truyện liên quan).
// Có lỗi thì trả về 1 dòng "⚠ Lỗi: ..." để thấy nguyên nhân ngay trong app.
load("config.js");

var SKIP = /^(mục lục|chương trước|chương sau|trang chủ|facebook|discord|đọc|tham gia|tại đây|link)/i;

function execute(url) {
  var step = "tải trang truyện";
  try {
    var response = fetch(fixUrl(url));
    if (!response.ok) return debugItem(url, "HTTP " + response.status);
    step = "đọc trang truyện";
    var doc = response.html();
    var content = doc.select(".entry-content").first();
    if (!content) return debugItem(url, "Không thấy nội dung bài viết");

    var result = [];
    var seen = {};
    var base = "";        // số chương của nhãn "a" gần nhất (22a -> 22, để đặt tên "b" = 22b)
    var skip = false;     // đang ở phần NOVEL/TRUYỆN CHỮ (không có ảnh) -> bỏ qua
    var prefix = "";      // "Ngoại truyện " khi đang ở phần ngoại truyện

    step = "đọc danh sách chương";
    var blocks = content.select("> p, > h2, > h3, > h4, > div");
    for (var b = 0; b < blocks.size(); b++) {
      var block = blocks.get(b);
      var head = str(block.select("strong, b").text());
      if (/novel|truyện chữ/i.test(head)) { skip = true; prefix = ""; }
      else if (/manhwa|manga|manhua|webtoon|truyện tranh/i.test(head)) { skip = false; prefix = ""; }
      if (/ngoại truyện|side story|extra/i.test(head)) prefix = "Ngoại truyện ";
      else if (/mùa|season|chính truyện/i.test(head)) prefix = "";
      if (skip) continue;

      var links = block.select("a");
      for (var i = 0; i < links.size(); i++) {
        var a = links.get(i);
        var href = fixUrl(a.attr("href"));
        if (!isInternal(href)) continue;
        var label = str(a.text()).replace(/[|\s]+$/g, "").replace(/^[|\s]+/g, "").trim();
        if (!label || label.length > 20 || SKIP.test(label)) continue;
        if (a.select("img").size() > 0) continue;
        if (seen[href]) continue;
        seen[href] = true;

        var m = /^(\d+(?:\.\d+)?)/.exec(label);
        if (m) base = m[1];                                   // 22a, 22 -> 22
        else if (/^b$/i.test(label) && base) label = base + "b"; // "b" đứng sau 22a / 22 -> 22b

        var name = /^\d/.test(label) ? (prefix || "Chương ") + label : label;
        result.push({ name: name, url: href, host: HOST });
      }
    }

    // Truyện 1 chương (không có danh sách) -> chính bài viết là chương
    if (result.length === 0) {
      if (content.select("img").size() > 1) return Response.success([{ name: "Đọc truyện", url: fixUrl(url), host: HOST }]);
      return debugItem(url, "Không tìm thấy link chương");
    }
    return Response.success(result);
  } catch (e) {
    return debugItem(url, String(e) + " (bước: " + step + ")");
  }
}

function debugItem(url, msg) {
  return Response.success([{ name: "⚠ Lỗi: " + msg, url: fixUrl(url), host: HOST }]);
}
