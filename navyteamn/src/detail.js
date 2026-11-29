// detail.js - Lấy thông tin chi tiết truyện
// url: URL trang detail (VD: /truyen/ten-truyen)

var HOST = "https://navyteamn.com";

function execute(url) {
  var response = fetch(url);
  if (!response.ok) {
    return Response.error("Không thể tải trang: " + response.status);
  }

  var doc = response.html();

  // Tên truyện
  var titleEl = doc.select("h1.manga-title").first();
  var name = titleEl ? titleEl.text().trim() : "Không rõ";

  // Cover
  var coverEl = doc.select(".manga-cover img, .manga-thumbnail img").first();
  var cover = "";
  if (coverEl) {
    cover = coverEl.attr("src");
    if (cover.indexOf("http") !== 0) {
      cover = HOST + cover;
    }
  }

  // Tác giả - tìm trong .manga-meta
  var author = "N/A";
  var metaRows = doc.select(".manga-meta .meta-row, .manga-info .meta-row");
  for (var i = 0; i < metaRows.size(); i++) {
    var row = metaRows.get(i);
    var rowText = row.text();
    if (rowText.indexOf("Tác giả") >= 0 || rowText.indexOf("Author") >= 0) {
      var valueEl = row.select(".meta-value, a, span").first();
      if (valueEl) {
        author = valueEl.text().trim();
      }
      break;
    }
  }

  // Nếu không tìm được tác giả, tìm nhóm dịch
  if (author === "N/A" || author === "") {
    for (var j = 0; j < metaRows.size(); j++) {
      var row2 = metaRows.get(j);
      var rowText2 = row2.text();
      if (rowText2.indexOf("Nhóm dịch") >= 0 || rowText2.indexOf("Group") >= 0) {
        var valueEl2 = row2.select(".meta-value, a, span").first();
        if (valueEl2) {
          author = valueEl2.text().trim();
        }
        break;
      }
    }
  }

  // Mô tả - lấy từ .manga-description
  // Dùng text() của Jsoup thay vì regex (Rhino không hỗ trợ regex flags)
  var description = "";
  var descEl = doc.select(".manga-description").first();
  if (descEl) {
    // Lấy text trực tiếp từ Jsoup - tự xử lý whitespace
    description = descEl.text().trim();
  }
  // Fallback: thử selector khác nếu trống
  if (description === "") {
    var descEl2 = doc.select(".content-section, .description, .summary").first();
    if (descEl2) {
      description = descEl2.text().trim();
    }
  }

  // Thể loại - CHỈ lấy tag trong .manga-tags
  var genres = [];
  var tagEls = doc.select(".manga-tags a.tag");
  if (tagEls.size() === 0) {
    // Fallback: thử selector khác
    tagEls = doc.select(".manga-tags a");
  }
  for (var m = 0; m < tagEls.size(); m++) {
    var tagEl = tagEls.get(m);
    var tagName = tagEl.text();
    var tagHref = tagEl.attr("href");
    if (tagName && tagName.trim().length > 0) {
      var genre = {};
      genre.title = tagName.trim();
      genre.input = tagHref.indexOf("http") === 0 ? tagHref : HOST + tagHref;
      genre.script = "homecontent.js";
      genres.push(genre);
    }
  }

  // ongoing: true = đang ra, false = hoàn thành
  var ongoing = true;
  for (var k = 0; k < metaRows.size(); k++) {
    var row3 = metaRows.get(k);
    var rowText3 = row3.text();
    if (rowText3.indexOf("Tình trạng") >= 0 || rowText3.indexOf("Status") >= 0) {
      if (rowText3.indexOf("Complete") >= 0 || rowText3.indexOf("Hoàn") >= 0) {
        ongoing = false;
      }
      break;
    }
  }

  return Response.success({
    name: name,
    cover: cover,
    host: HOST,
    author: author,
    description: description,
    detail: "",
    ongoing: ongoing,
    genres: genres
  });
}
