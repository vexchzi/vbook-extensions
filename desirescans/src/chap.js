// chap.js - Ảnh của 1 chương
// Ảnh nằm trên https://media.desirescans.com/series/<truyện>/<chương>/p-....webp
// Lấy mọi URL ảnh media trong HTML, gom theo thư mục và chọn thư mục nhiều ảnh nhất (= trang truyện),
// tránh lẫn ảnh bìa / ảnh gợi ý.
load("config.js");

function execute(url) {
  var response = fetch(cleanUrl(url));
  if (!response.ok) return Response.error("Không tải được chương: " + response.status);
  var html = String(response.text());

  var re = /https:\/\/media\.desirescans\.com\/series\/[^"'\s\\)<>]+?\.(?:webp|jpe?g|png|gif|avif)/g;
  var groups = {};
  var order = [];
  var m;
  while ((m = re.exec(html)) !== null) {
    var img = m[0];
    var dir = img.substring(0, img.lastIndexOf("/"));
    if (!groups[dir]) { groups[dir] = { list: [], seen: {} }; order.push(dir); }
    if (!groups[dir].seen[img]) {
      groups[dir].seen[img] = true;
      groups[dir].list.push(img);
    }
  }

  var best = null;
  for (var i = 0; i < order.length; i++) {
    var g = groups[order[i]];
    if (!best || g.list.length > best.list.length) best = g;
  }

  if (!best || best.list.length === 0) {
    if (html.indexOf("Unlock") >= 0) {
      return Response.error("Chương này trả phí (coin). Hãy mở khoá và đọc trên desirescans.com.");
    }
    return Response.error("Không tìm thấy ảnh chương");
  }
  return Response.success(best.list);
}
