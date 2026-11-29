// detail.js - Thông tin truyện
load("config.js");

function execute(url) {
  var id = workId(url);
  if (!id) return Response.error("Link không phải truyện AO3");
  var r = getDoc(adultUrl(HOST + "/works/" + id));
  if (r.error) return Response.error(r.error);
  var doc = r.doc;

  var name = str(doc.select("h2.title").first() ? doc.select("h2.title").first().text() : "").trim();
  var authors = tagTexts(doc, "h3.byline a[rel=author]");
  if (!authors.length) {
    var by = doc.select("h3.byline").first();
    if (by) authors.push(str(by.text()).trim());
  }
  var sum = doc.select("div.preface div.summary blockquote, div.summary blockquote").first();
  var description = sum ? str(sum.html()) : "";

  var meta = doc.select("dl.work.meta").first() || doc;
  var genres = [];
  var groups = ["dd.fandom", "dd.relationship", "dd.freeform"];
  for (var g = 0; g < groups.length; g++) {
    var tags = meta.select(groups[g] + " a.tag");
    for (var i = 0; i < tags.size() && genres.length < 30; i++) {
      var t = tags.get(i);
      genres.push({ title: str(t.text()).trim(), input: absUrl(t.attr("href")), script: "gen.js" });
    }
  }

  var chapters = str(meta.select("dd.chapters").text()).trim();
  var parts = chapters.split("/");
  var ongoing = parts.length == 2 ? (parts[1] == "?" || parts[0] != parts[1]) : true;

  var info = [];
  function add(label, sel) {
    var v = tagTexts(meta, sel + " a.tag, " + sel + " li");
    if (!v.length) { var t = str(meta.select(sel).text()).trim(); if (t) v = [t]; }
    if (v.length) info.push("<b>" + label + ":</b> " + v.join(", "));
  }
  add("Rating", "dd.rating");
  add("Cảnh báo", "dd.warning");
  add("Category", "dd.category");
  add("Fandom", "dd.fandom");
  add("Cặp đôi", "dd.relationship");
  add("Nhân vật", "dd.character");
  var lang = str(meta.select("dd.language").text()).trim();
  if (lang) info.push("<b>Ngôn ngữ:</b> " + lang);
  var words = str(meta.select("dl.stats dd.words").text()).trim();
  if (words) info.push("<b>Số chữ:</b> " + words);
  if (chapters) info.push("<b>Chương:</b> " + chapters);
  var kudos = str(meta.select("dl.stats dd.kudos").text()).trim();
  if (kudos) info.push("<b>Kudos:</b> " + kudos);
  var upd = str(meta.select("dl.stats dd.status, dl.stats dd.published").first() ? meta.select("dl.stats dd.status, dl.stats dd.published").first().text() : "").trim();
  if (upd) info.push("<b>Cập nhật:</b> " + upd);

  return Response.success({
    name: name || ("Work " + id),
    cover: "",
    host: HOST,
    author: authors.join(", "),
    description: description,
    detail: info.join("<br>"),
    ongoing: ongoing,
    genres: genres
  });
}
