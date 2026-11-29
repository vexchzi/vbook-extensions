// detail.js - Thông tin truyện
load("config.js");

function execute(url) {
  url = cleanUrl(url);
  var response = fetch(url);
  if (!response.ok) return Response.error("Không tải được trang: " + response.status);
  var doc = response.html();

  var h1 = doc.select("main h1, h1").first();
  var name = h1 ? String(h1.text()).trim() : "";
  var ogTitle = String(doc.select("meta[property=og:title]").attr("content") || "");
  if (!name) name = String(ogTitle || "").replace(/\s*\|\s*DesireScans.*$/, "");

  // Tác giả: <title>Tên by Tác giả | DesireScans</title>
  var author = "";
  var m = / by (.+?) \| DesireScans/.exec(String(doc.select("title").text()));
  if (m) author = m[1].trim();

  var cover = realImage(doc.select("meta[property=og:image]").attr("content"));
  if (!cover) cover = imgSrc(doc.select("main img").first());

  var description = String(doc.select("meta[property=og:description]").attr("content") || "").trim();
  if (!description) description = String(doc.select("meta[name=description]").attr("content") || "").trim();

  // Tên gốc: đoạn <p> ngay sau h1
  var altEl = doc.select("h1 + p").first();
  var altName = altEl ? String(altEl.text()).trim() : "";

  var genres = [];
  var seen = {};
  var gl = doc.select("a[href^=/genres/], a[href*=desirescans.com/genres/]");
  for (var i = 0; i < gl.size(); i++) {
    var g = gl.get(i);
    var gUrl = cleanUrl(g.attr("href"));
    var gName = String(g.text()).trim();
    if (!gName || seen[gUrl]) continue;
    seen[gUrl] = true;
    genres.push({ title: gName, input: gUrl, script: "gen.js" });
  }

  var bodyText = String(doc.select("main").text());
  var ongoing = bodyText.indexOf("Series completed") < 0;

  var info = [];
  if (altName) info.push("Original title: " + altName);
  if (author) info.push("Author: " + author);
  info.push("Status: " + (ongoing ? "Ongoing" : "Completed"));
  info.push("Paid (coin) chapters are marked 🔒 and can only be read on the website.");
  info.push("Plugin v4");

  return Response.success({
    name: name,
    cover: cover,
    host: HOST,
    author: author,
    description: description,
    detail: info.join("<br>"),
    ongoing: ongoing,
    genres: genres
  });
}
