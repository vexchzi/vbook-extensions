// gen.js - Danh sách truyện từ trang mục lục (1 trang, không phân trang)
load("config.js");

function execute(url, page) {
  if (page && page !== "1") return Response.success([], null);
  var response = fetch(url);
  if (!response.ok) return Response.error("Không tải được trang: " + response.status);
  return Response.success(parseGallery(response.html()), null);
}
