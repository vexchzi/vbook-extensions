// search.js - Tìm truyện theo tên / tên gốc / tác giả (không phân biệt dấu)

load("config.js");

function execute(key, page) {
  var data = loadData();
  if (!data) return Response.error("Không tải được dữ liệu từ heliumtg.com");

  var q = normalize(key);
  var entries = [];
  for (var slug in data) {
    if (!data.hasOwnProperty(slug)) continue;
    var m = data[slug];
    if (!m || !m.title) continue;
    var hay = normalize(m.title) + " | " + normalize(m.original_title) + " | " +
      normalize(m.author) + " | " + normalize(slug.replace(/-/g, " "));
    if (q === "" || hay.indexOf(q) >= 0) {
      entries.push({ slug: slug, manga: m });
    }
  }
  return paginate(entries, page);
}
