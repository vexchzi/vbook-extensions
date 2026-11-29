// genre.js - Thể loại: lấy từ bộ lọc của trang tìm kiếm nâng cao (input name="genre[]")
load("config.js");

function execute() {
  var result = [];
  var response = fetch(HOST + "/?s=&post_type=wp-manga");
  if (response.ok) {
    var doc = response.html();
    var inputs = doc.select("input[name^=genre]");
    for (var i = 0; i < inputs.size(); i++) {
      var inp = inputs.get(i);
      var slug = str(inp.attr("value")).trim();
      if (!slug) continue;
      var label = inp.parent() ? str(inp.parent().text()).trim() : "";
      result.push({ title: label || slug, input: HOST + "/manga-genre/" + slug + "/", script: "gen.js" });
    }
  }
  if (result.length === 0) {
    var fallback = [["18+", "18"], ["Drama", "drama"], ["Romance", "romance"], ["Manhwa", "manhwa"],
      ["Yaoi", "yaoi"], ["Fantasy", "fantasy"], ["Học đường", "hoc-duong"], ["Hài hước", "hai-huoc"]];
    for (var j = 0; j < fallback.length; j++) {
      result.push({ title: fallback[j][0], input: HOST + "/manga-genre/" + fallback[j][1] + "/", script: "gen.js" });
    }
  }
  return Response.success(result);
}
