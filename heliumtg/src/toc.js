// toc.js - Mục lục chương (cũ -> mới)

load("config.js");

function execute(url) {
  var slug = getSlug(url);
  var data = loadData();
  if (!data) return Response.error("Không tải được dữ liệu từ heliumtg.com");
  var m = data[slug];
  if (!m) return Response.error("Không tìm thấy truyện: " + slug);

  var chaps = getChapters(m);
  var result = [];
  for (var i = 0; i < chaps.length; i++) {
    result.push({
      name: chaps[i].title || ("Chap " + chaps[i].id),
      url: chapterUrl(slug, chaps[i].id),
      host: HOST
    });
  }
  return Response.success(result);
}
