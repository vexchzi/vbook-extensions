// chap.js - Danh sách ảnh của 1 chương
// url: https://heliumtg.com/manga/<slug>/chapter/<id>/

load("config.js");

function execute(url) {
  var slug = getSlug(url);
  var chapId = getChapId(url);
  var data = loadData();
  if (!data) return Response.error("Không tải được dữ liệu từ heliumtg.com");
  var m = data[slug];
  if (!m) return Response.error("Không tìm thấy truyện: " + slug);

  var chaps = m.chapters || [];
  var chap = null;
  for (var i = 0; i < chaps.length; i++) {
    if (String(chaps[i].id) === String(chapId)) { chap = chaps[i]; break; }
  }
  if (!chap) return Response.error("Không tìm thấy chương " + chapId);

  if (!chap.folder || !chap.pages) return Response.error("Chương chưa có ảnh");

  // Giống trình đọc của web: ảnh thứ i = folder/(images[i-1] || i + ".jpg")
  var folder = String(chap.folder).replace(/\/+$/, "");
  var list = chap.images || [];
  var imgs = [];
  for (var j = 1; j <= chap.pages; j++) {
    var name = list[j - 1] ? String(list[j - 1]) : (j + ".jpg");
    imgs.push(name.indexOf("http") === 0 ? name : folder + "/" + name);
  }
  if (imgs.length === 0) return Response.error("Chương không có ảnh");
  return Response.success(imgs);
}
