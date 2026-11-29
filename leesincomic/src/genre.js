// genre.js - Thể loại có từ 10 truyện trở lên (gộp tên trùng kiểu "Boy Love" / "BoyLove")
load("config.js");

function execute() {
  try {
    var all = loadCatalog();
    var counts = {}, names = {};
    for (var i = 0; i < all.length; i++) {
      var seen = {};
      for (var k = 0; k < all[i].g.length; k++) {
        var key = normalize(all[i].g[k]);
        if (!key || seen[key]) continue;
        seen[key] = true;
        counts[key] = (counts[key] || 0) + 1;
        if (!names[key]) names[key] = str(all[i].g[k]).trim();
      }
    }
    var keys = [];
    for (var g in counts) if (counts.hasOwnProperty(g) && counts[g] >= 10) keys.push(g);
    keys.sort(function (a, b) { return counts[b] - counts[a]; });
    var result = [];
    for (var j = 0; j < keys.length; j++) {
      result.push({ title: names[keys[j]] + " (" + counts[keys[j]] + ")", input: "genre:" + names[keys[j]], script: "gen.js" });
    }
    return Response.success(result);
  } catch (e) {
    return Response.error("Không tải được thể loại: " + e);
  }
}
