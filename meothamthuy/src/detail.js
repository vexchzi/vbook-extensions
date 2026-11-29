// detail.js - Thông tin truyện
load("config.js");

function summaryValue(doc, keys) {
  var rows = doc.select(".post-content_item");
  for (var i = 0; i < rows.size(); i++) {
    var row = rows.get(i);
    var head = str(row.select(".summary-heading").text());
    for (var k = 0; k < keys.length; k++) {
      if (head.indexOf(keys[k]) >= 0) return str(row.select(".summary-content").text()).trim();
    }
  }
  return "";
}

function execute(url) {
  url = normalizeUrl(url);
  var response = fetch(url);
  if (!response.ok) return Response.error("Không tải được trang: " + response.status);
  var doc = response.html();

  var h1 = doc.select(".post-title h1, h1").first();
  if (h1) h1.select("span").remove(); // bỏ nhãn HOT/NEW
  var name = h1 ? str(h1.text()).trim() : "";

  var cover = imgSrc(doc.select(".summary_image img").first());
  if (!cover) cover = absUrl(doc.select("meta[property=og:image]").attr("content"));

  var authors = [];
  var al = doc.select(".author-content a, .artist-content a");
  for (var i = 0; i < al.size(); i++) {
    var n = str(al.get(i).text()).trim();
    if (n && authors.indexOf(n) < 0) authors.push(n);
  }

  var descEl = doc.select(".summary__content, .description-summary, .manga-excerpt").first();
  var description = descEl ? str(descEl.html()) : "";
  if (!description) description = str(doc.select("meta[property=og:description]").attr("content")).trim();

  var genres = [];
  var gl = doc.select(".genres-content a");
  for (var j = 0; j < gl.size(); j++) {
    genres.push({ title: str(gl.get(j).text()).trim(), input: normalizeUrl(gl.get(j).attr("href")), script: "gen.js" });
  }

  var status = summaryValue(doc, ["Trạng thái", "Status"]);
  var ongoing = !/hoàn|completed|end|full/i.test(status);

  var info = [];
  var other = summaryValue(doc, ["Tên khác", "Alternative"]);
  if (other) info.push("Tên khác: " + other);
  if (authors.length) info.push("Tác giả: " + authors.join(", "));
  if (status) info.push("Tình trạng: " + status);

  return Response.success({
    name: name,
    cover: cover,
    host: HOST,
    author: authors.join(", "),
    description: description,
    detail: info.join("<br>"),
    ongoing: ongoing,
    genres: genres
  });
}
