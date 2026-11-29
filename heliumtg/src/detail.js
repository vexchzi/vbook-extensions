// detail.js - Thông tin chi tiết truyện
// url: https://heliumtg.com/manga/<slug>/

load("config.js");

function execute(url) {
  var slug = getSlug(url);
  if (!slug) return Response.error("URL truyện không hợp lệ");

  var data = loadData();
  if (!data) return Response.error("Không tải được dữ liệu từ heliumtg.com");
  var m = data[slug];
  if (!m) return Response.error("Không tìm thấy truyện: " + slug);

  var genres = [];
  var tags = m.tags || [];
  for (var i = 0; i < tags.length; i++) {
    var t = String(tags[i]).trim();
    if (!t) continue;
    genres.push({ title: t, input: "tag:" + t, script: "gen.js" });
  }

  var chaps = getChapters(m);
  var info = [];
  if (m.original_title) info.push("Tên gốc: " + m.original_title);
  if (m.author) info.push("Tác giả: " + m.author);
  if (m.team) info.push("Nhóm dịch: " + m.team);
  info.push("Tình trạng: " + statusText(m.status));
  info.push("Số chương: " + chaps.length);

  return Response.success({
    name: m.title || slug,
    cover: fixCover(m.cover),
    host: HOST,
    author: m.author || m.team || "",
    description: m.description || "",
    detail: info.join("<br>"),
    ongoing: m.status !== "Completed",
    genres: genres
  });
}
