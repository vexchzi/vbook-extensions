// gen.js - Danh sách theo bộ lọc: latest | hot | trending | views | new | completed | genre:<tên>
load("config.js");

function execute(input, page) {
  try {
    var all = loadCatalog();
    var mode = str(input || "latest");
    var genre = "";
    if (mode.indexOf("genre:") === 0) { genre = normalize(mode.substring(6)); mode = "genre"; }

    var list = [];
    for (var i = 0; i < all.length; i++) {
      var x = all[i];
      if (mode === "hot" && !x.h) continue;
      if (mode === "trending" && !x.tr) continue;
      if (mode === "completed" && !isCompleted(x.st)) continue;
      if (mode === "genre") {
        var ok = false;
        for (var k = 0; k < x.g.length; k++) if (normalize(x.g[k]) === genre) { ok = true; break; }
        if (!ok) continue;
      }
      list.push(x);
    }

    var rank = (mode === "latest") ? latestRank() : {};
    list.sort(function (a, b) {
      if (mode === "views") return b.v - a.v;
      if (mode === "latest") {
        var ra = rank[a.s], rb = rank[b.s];
        if (ra !== undefined || rb !== undefined) {
          if (ra === undefined) return 1;
          if (rb === undefined) return -1;
          return ra - rb;
        }
      }
      if (mode === "new") return a.cr < b.cr ? 1 : (a.cr > b.cr ? -1 : 0);
      return a.u < b.u ? 1 : (a.u > b.u ? -1 : 0);   // mới cập nhật trước
    });
    return paginate(list, page);
  } catch (e) {
    return Response.error("Không tải được danh sách: " + e);
  }
}
