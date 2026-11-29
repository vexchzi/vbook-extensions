// toc.js - Mục lục (cũ -> mới)
// Cách chính (giống các extension Madara chạy ổn trên vBook): GET trang truyện, đọc li.wp-manga-chapter.
// Chỉ khi trang không có chương nào mới thử POST /ajax/chapters/.
load("config.js");

function readChapters(doc) {
  var data = [];
  var seen = {};
  var el = doc.select("li.wp-manga-chapter a");
  for (var i = 0; i < el.size(); i++) {
    var e = el.get(i);
    var href = normalizeUrl(e.attr("href"));
    var name = str(e.text()).trim();
    if (!name || seen[href]) continue; // bỏ link "ngày đăng" không có chữ
    seen[href] = true;
    data.push({ name: name, url: href, host: HOST });
  }
  data.reverse(); // Madara xếp mới -> cũ
  return data;
}

function execute(url) {
  url = normalizeUrl(url);
  var q = url.indexOf("?");
  if (q >= 0) url = url.substring(0, q);
  if (url.charAt(url.length - 1) !== "/") url += "/";

  var data = [];
  var response = fetch(url);
  if (response.ok) data = readChapters(response.html());

  if (data.length === 0) {
    try {
      var ajax = fetch(url + "ajax/chapters/", {
        method: "POST",
        headers: { "X-Requested-With": "XMLHttpRequest", "Content-Type": "application/x-www-form-urlencoded" },
        body: "t=1"
      });
      if (ajax.ok) data = readChapters(ajax.html());
    } catch (e) {}
  }

  if (data.length === 0) return Response.error("Không tải được mục lục");
  return Response.success(data);
}
