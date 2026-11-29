// genre.js - Thể loại (lọc trong novel)
load("config.js");

function execute() {
  var response = fetch(novelSearchUrl("", ""));
  if (!response.ok) return Response.error("Không tải được thể loại: " + response.status);
  var doc = response.html();
  var list = [];
  var seen = {};
  var inputs = doc.select("input[name^=genre]");
  for (var i = 0; i < inputs.size(); i++) {
    var inp = inputs.get(i);
    var slug = str(inp.attr("value")).trim();
    if (!slug || slug == "novel" || seen[slug]) continue;
    seen[slug] = true;
    var label = str(inp.parent().text()).trim();
    var id = str(inp.attr("id"));
    if (!label && id) label = str(doc.select("label[for=" + id + "]").text()).trim();
    if (!label) label = slug;
    list.push({ title: label, input: novelSearchUrl("", "&genre%5B%5D=" + slug + "&op=1"), script: "gen.js" });
  }
  return Response.success(list);
}
