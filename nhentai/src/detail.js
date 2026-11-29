load("config.js");

function execute(url) {
  var id = galleryId(url);
  if (!id) return Response.error("Link không hợp lệ");
  var res = fetch(HOST + "/g/" + id + "/", { headers: { "User-Agent": UserAgent.chrome() } });
  if (!res.ok) return Response.error("nHentai trả lỗi " + res.status + (res.status == 403 ? " (Cloudflare – mở Trang nguồn để xác minh)" : ""));
  var doc = res.html();

  var allNames = [];
  var genres = [];
  var tagLinks = doc.select("#tags a.tag");
  for (var i = 0; i < tagLinks.size(); i++) {
    var e = tagLinks.get(i);
    var name = str(e.select(".name").text()).trim();
    if (!name) continue;
    allNames.push(name);
    var href = absUrl(e.attr("href"));
    if (/\/tag\//.test(href) && isBlockedName(name)) continue;
    if (/\/(tag|artist|parody|character|group|language|category)\//.test(href))
      genres.push({ title: name, input: href, script: "gen.js" });
  }
  var hit = blockedTagsIn(allNames);
  if (hit.length) return Response.error("Plugin không hỗ trợ truyện này (nội dung liên quan trẻ vị thành niên).");

  var summary = "";
  var boxes = doc.select(".tag-container");
  for (var b = 0; b < boxes.size(); b++) {
    var box = boxes.get(b);
    var label = str(box.ownText ? box.ownText() : box.text()).split(":")[0].trim();
    var names = [];
    var ns = box.select(".tag .name");
    for (var k = 0; k < ns.size(); k++) names.push(str(ns.get(k).text()).trim());
    if (names.length && label && !/Pages|Uploaded/i.test(label)) summary += "<b>" + label + ":</b> " + names.join(", ") + "<br>";
  }

  var pages = "";
  var artists = [];
  for (var c = 0; c < boxes.size(); c++) {
    var t = str(boxes.get(c).text());
    if (/^\s*Pages/i.test(t)) pages = str(boxes.get(c).select(".name").text()).trim();
    if (/^\s*Artists/i.test(t)) {
      var an = boxes.get(c).select(".name");
      for (var a = 0; a < an.size(); a++) artists.push(str(an.get(a).text()).trim());
    }
  }

  var title = str(doc.select("#info h1 .pretty, .title .pretty").first() ? doc.select("#info h1 .pretty, .title .pretty").first().text() : "").trim();
  if (!title) title = str(doc.select("#info h1, h1").first() ? doc.select("#info h1, h1").first().text() : "").trim();
  var h2 = str(doc.select("#info h2").text()).trim();

  var coverEl = doc.select("#cover img").first();
  var cover = coverEl ? (str(coverEl.attr("data-src")) || str(coverEl.attr("src"))) : "";
  var time = doc.select("#info time").first();

  var detail = "<b>Mã:</b> #" + id + (pages ? "<br><b>Số trang:</b> " + pages : "") +
    (time ? "<br><b>Đăng:</b> " + str(time.text()).trim() : "") +
    (artists.length ? "<br><b>Tác giả:</b> " + artists.join(", ") : "") +
    (h2 ? "<br><b>Tên gốc:</b> " + h2 : "");

  return Response.success({
    name: title || ("#" + id),
    cover: absUrl(cover),
    host: HOST,
    author: artists.join(", "),
    description: summary,
    detail: detail,
    ongoing: false,
    genres: genres
  });
}
