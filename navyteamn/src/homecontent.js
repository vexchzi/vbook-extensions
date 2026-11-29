// homecontent.js - Lấy danh sách truyện từ các trang listing
// url: URL của trang listing (mới cập nhật, hot, đã hoàn)
// page: Số trang tiếp theo (null nếu là trang đầu)

var HOST = "https://navyteamn.com";

function execute(url, page) {
  var targetUrl = url;
  if (page) {
    targetUrl = url + "?page=" + page;
  }

  var response = fetch(targetUrl);
  if (!response.ok) {
    return Response.error("Không thể tải trang: " + response.status);
  }

  var doc = response.html();
  var items = doc.select(".comic-item");
  var result = [];

  for (var i = 0; i < items.size(); i++) {
    var item = items.get(i);
    var linkEl = item.select("a").first();
    var imgEl = item.select("img").first();
    var titleEl = item.select("h3").first();

    if (!linkEl || !titleEl) continue;

    var name = titleEl.text().trim();
    var link = linkEl.attr("href");
    var cover = imgEl ? imgEl.attr("src") : "";

    // Lấy mô tả phụ nếu có (VD: "Chương 12")
    var descEl = item.select(".chapter-info, .latest-chapter, span");
    var description = descEl.size() > 0 ? descEl.first().text().trim() : "";

    result.push({
      name: name,
      link: link,
      host: HOST,
      cover: cover.indexOf("http") === 0 ? cover : HOST + cover,
      description: description,
    });
  }

  // Tìm trang tiếp theo
  var nextPage = null;
  var pagination = doc.select(".pagination a");
  for (var j = 0; j < pagination.size(); j++) {
    var pageLink = pagination.get(j);
    var linkText = pageLink.text();
    var linkClass = pageLink.attr("class") + "";
    if (
      linkText.indexOf("›") >= 0 ||
      linkText.indexOf("Next") >= 0 ||
      linkClass.indexOf("next") >= 0
    ) {
      var href = pageLink.attr("href");
      if (href.indexOf("page=") >= 0) {
        var parts = href.split("page=");
        if (parts.length > 1) {
          var pageNum = parts[1].split("&")[0];
          nextPage = pageNum;
        }
      }
      break;
    }
  }

  return Response.success(result, nextPage);
}
