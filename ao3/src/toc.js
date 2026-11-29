// toc.js - Mục lục từ /works/<id>/navigate
load("config.js");

function execute(url) {
  var id = workId(url);
  var work = HOST + "/works/" + id;
  try {
    var r = getDoc(adultUrl(work + "/navigate"));
    if (r.error) return Response.success([{ name: "⚠ " + r.error, url: work, host: HOST }]);
    var links = r.doc.select("ol.chapter.index li a, ol.index li a[href*=/chapters/]");
    var list = [];
    var seen = {};
    for (var i = 0; i < links.size(); i++) {
      var a = links.get(i);
      var href = str(a.attr("href"));
      var m = /\/works\/\d+\/chapters\/(\d+)/.exec(href);
      if (!m || seen[m[1]]) continue;
      seen[m[1]] = true;
      list.push({ name: str(a.text()).trim(), url: work + "/chapters/" + m[1], host: HOST });
    }
    // Truyện 1 chương: đọc thẳng trang truyện
    if (list.length == 0) list.push({ name: "Đọc truyện", url: work, host: HOST });
    return Response.success(list);
  } catch (e) {
    return Response.success([{ name: "⚠ Lỗi: " + e, url: work, host: HOST }]);
  }
}
