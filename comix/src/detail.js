load("config.js");

function execute(url) {
  url = absUrl(url).split("?")[0].replace(/\/+$/, "");
  var r = null;
  try {
    r = openPage(url, function (d) { return d.select("h1.mpage__title, .mpage__title").size() > 0; }, 20000);
    var doc = r.doc;
    var name = str(doc.select(".mpage__title").text()).trim();
    if (!name) name = str(doc.select("meta[property=og:title]").attr("content")).trim();
    if (!name) return Response.error("Không tải được trang truyện: " + diag(doc));

    var img = doc.select(".mpage__poster img, article img").first();
    var cover = img ? absUrl(img.attr("src")) : "";

    var authors = [];
    var cr = doc.select(".mpage__credit");
    for (var i = 0; i < cr.size(); i++) {
      var n = str(cr.get(i).select(".mpage__credit-name").text()).trim();
      if (n && authors.indexOf(n) < 0) authors.push(n);
    }

    var badges = [];
    var bs = doc.select(".mpage__badges .mpage__badge");
    for (var k = 0; k < bs.size(); k++) badges.push(str(bs.get(k).text()).trim());
    var status = "";
    for (var s = 0; s < badges.length; s++) if (/RELEASING|FINISHED|HIATUS|CANCELLED|DISCONTINUED/i.test(badges[s])) status = badges[s];

    var desc = str(doc.select("meta[property=og:description]").attr("content")).trim();
    if (!desc) desc = str(doc.select("meta[name=description]").attr("content")).trim();

    var genres = [];
    var seen = {};
    var gl = doc.select("article a[href*=genres_in=]");
    for (var g = 0; g < gl.size(); g++) {
      var a = gl.get(g);
      var m = /genres_in=([\d,]+)/.exec(str(a.attr("href")));
      var t = str(a.text()).trim();
      if (!m || !t || seen[m[1]]) continue;
      seen[m[1]] = true;
      genres.push({ title: t, input: browseUrl(m[1], "&sort=follows_total:desc"), script: "gen.js" });
    }

    var info = [];
    var alts = str(doc.select(".mpage__alts-summary").text()).trim();
    if (alts) info.push("Tên khác: " + alts);
    if (authors.length) info.push("Tác giả: " + authors.join(", "));
    if (badges.length) info.push(badges.join(" · "));
    var stats = str(doc.select(".mpage__byline").text()).replace(/\s+/g, " ").trim();
    if (stats) info.push(stats);

    return Response.success({
      name: name,
      cover: cover,
      host: HOST,
      author: authors.join(", "),
      description: desc,
      detail: info.join("<br>"),
      ongoing: !/FINISHED|CANCELLED|DISCONTINUED/i.test(status),
      genres: genres
    });
  } finally {
    if (r) r.b.close();
  }
}
