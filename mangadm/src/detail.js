// detail.js - Thông tin truyện (bài viết WordPress)
load("config.js");

function execute(url) {
  var response = fetch(fixUrl(url));
  if (!response.ok) return Response.error("Không tải được trang: " + response.status);
  var doc = response.html();
  var content = doc.select(".entry-content").first();

  var name = str(doc.select("h1.entry-title, h1").first() ? doc.select("h1.entry-title, h1").first().text() : "").trim();
  var cover = content ? imgSrc(content.select("img").first()) : "";
  if (!cover) cover = fixUrl(doc.select("meta[property=og:image]").attr("content"));

  // Giới thiệu: các đoạn <p> không chứa link chương, dừng khi gặp danh sách chương
  var desc = [];
  var info = [];
  if (content) {
    var ps = content.select("> p, > blockquote");
    for (var i = 0; i < ps.size(); i++) {
      var p = ps.get(i);
      var text = str(p.text()).trim();
      if (!text || text === " ") continue;
      if (p.select("a").size() > 0) {
        if (desc.length > 0) break;   // tới danh sách chương / link truyện liên quan
        continue;
      }
      if (/^(Tác giả|Nhãn|Bối cảnh|Thể loại|Tên khác)/i.test(text)) { info.push(str(p.html())); continue; }
      desc.push(text);
      if (desc.length >= 12) break;
    }
  }

  return Response.success({
    name: name,
    cover: cover,
    host: HOST,
    author: "",
    description: desc.join("<br><br>"),
    detail: info.join("<br>"),
    ongoing: true,
    genres: []
  });
}
