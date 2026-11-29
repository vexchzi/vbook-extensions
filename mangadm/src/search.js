// search.js - Ô tìm kiếm của web không tìm theo truyện, nên lọc theo tên trong mục lục trang chủ
load("config.js");

function execute(key, page) {
  if (page && page !== "1") return Response.success([], null);
  var response = fetch(HOST + "/");
  if (!response.ok) return Response.error("Không tải được trang: " + response.status);
  var all = parseGallery(response.html());
  var q = normalize(key);
  var out = [];
  for (var i = 0; i < all.length; i++) {
    if (normalize(all[i].name + " " + all[i].description).indexOf(q) >= 0) out.push(all[i]);
  }
  return Response.success(out, null);
}
