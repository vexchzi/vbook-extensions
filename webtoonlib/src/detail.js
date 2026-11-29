load("config.js");

function execute(url) {
  try {
    var slug = slugOf(url);
    var link = BASE + "/series/" + slug;
    var res = fetch(link, { headers: { "Referer": BASE + "/" } });
    if (!res.ok) return Response.error("Không tải được trang (" + res.status + ")");
    var html = str(res.text());
    var doc = Html.parse(html);
    var name = doc.select("main h1").first() ? doc.select("main h1").first().text() : (doc.select("h1").first() ? doc.select("h1").first().text() : slug);
    var desc = "", author = "";
    var lds = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g) || [];
    for (var i = 0; i < lds.length; i++) {
      var j = null;
      try { j = JSON.parse(lds[i].replace(/^<script[^>]*>/, "").replace(/<\/script>$/, "")); } catch (e) {}
      if (j && j["@type"] == "ComicSeries") {
        desc = str(j.description);
        if (j.author) author = str(j.author.name || (j.author.length && j.author[0].name) || "");
      }
    }
    if (!desc) { var md = doc.select("meta[name='description']").first(); if (md) desc = md.attr("content"); }
    var og = doc.select("meta[property='og:image']").first();
    var genres = [], seen = {};
    var ga = doc.select("main a[href*='genre=']");
    for (var g = 0; g < ga.size(); g++) {
      var t = ga.get(g).text().trim();
      var key = t.toLowerCase().replace(/_/g, " ");
      if (!t || seen[key]) continue;
      seen[key] = 1;
      genres.push({ title: t.replace(/_/g, " "), input: "genre=" + encodeURIComponent(t.charAt(0).toUpperCase() + t.substring(1)) + "&sort=latestChapter", script: "gen.js" });
    }
    var status = (/>(Ongoing|Completed|Hiatus)</i.exec(html) || [])[1] || "";
    return Response.success({
      name: name,
      cover: og ? og.attr("content") : "",
      host: BASE,
      author: author,
      description: desc.replace(/\n/g, "<br>"),
      detail: (author ? "Tác giả: " + author + "<br>" : "") + (status ? "Trạng thái: " + status : ""),
      ongoing: !/completed/i.test(status),
      genres: genres
    });
  } catch (e) { return Response.error("Lỗi: " + errText(e)); }
}
