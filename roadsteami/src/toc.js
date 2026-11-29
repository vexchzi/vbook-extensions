// toc.js - Mục lục (có sẵn trong HTML trang truyện)
load("config.js");

function execute(url) {
  try {
    url = normalizeUrl(url).replace(/\?.*$/, "");
    if (url.charAt(url.length - 1) !== "/") url += "/";
    var response = fetch(url);
    if (!response.ok) return Response.error("Không tải được mục lục: " + response.status);
    var doc = response.html();
    var links = doc.select("li.wp-manga-chapter > a");
    if (links.size() == 0) links = doc.select("li.wp-manga-chapter a");
    if (links.size() == 0) {
      // dự phòng: Madara tải mục lục bằng ajax
      var r2 = fetch(url + "ajax/chapters/", { method: "POST", body: "t=1", headers: { "X-Requested-With": "XMLHttpRequest", "Content-Type": "application/x-www-form-urlencoded" } });
      if (r2.ok) links = r2.html().select("li.wp-manga-chapter a");
    }
    var list = [];
    var seen = {};
    for (var i = links.size() - 1; i >= 0; i--) {
      var a = links.get(i);
      var name = str(a.text()).trim();
      var href = normalizeUrl(a.attr("href"));
      if (!name || !href || seen[href]) continue;
      seen[href] = true;
      list.push({ name: name, url: href, host: HOST });
    }
    if (list.length == 0) list.push({ name: "⚠ Không tìm thấy chương", url: url, host: HOST });
    return Response.success(list);
  } catch (e) {
    return Response.success([{ name: "⚠ Lỗi: " + e, url: url, host: HOST }]);
  }
}
