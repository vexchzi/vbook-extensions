load("config.js");
function execute(url) {
  try {
    var link = BASE + "/manga/" + mangaSlug(url) + "/";
    var r = getDoc(link);
    if (r.error) return Response.error(r.error);
    var doc = r.doc;
    var name = doc.select("h1").first() ? doc.select("h1").first().text() : mangaSlug(url);
    var genres = [], seen = {}, gtxt = "";
    var ga = doc.select("a[href*='/genre/']");
    for (var i = 0; i < ga.size(); i++) {
      var t = ga.get(i).text().trim(), h = ga.get(i).attr("href");
      var m = /\/genre\/([^\/]+)/.exec(h);
      if (!t || !m || seen[m[1]]) continue;
      seen[m[1]] = 1; gtxt += " " + t;
      genres.push({ title: t, input: "genre[]=" + m[1] + "&sort=updated", script: "gen.js" });
    }
    if (BLOCKED.test(name + gtxt)) return Response.error("Truyện này bị chặn trong plugin.");
    var og = doc.select("meta[property='og:image']").first();
    var dsc = doc.select("meta[property='og:description']").first() || doc.select("meta[name='description']").first();
    var desc = dsc ? dsc.attr("content") : "";
    var body = doc.select("#manga-description").first();
    if (body && body.text().length > 10) desc = body.html();
    var se = doc.select("#manga-status").first();
    var st = se ? se.text().trim() : "";
    return Response.success({
      name: name,
      cover: og ? og.attr("content") : "",
      host: BASE,
      author: "",
      description: desc,
      detail: st ? "Trạng thái: " + st : "",
      ongoing: !/completed/i.test(st),
      genres: genres
    });
  } catch (e) { return Response.error("Lỗi: " + errText(e)); }
}
