// gen.js - Danh sách truyện theo bộ lọc
// input: "latest" | "picks" | "completed" | "ongoing" | "all" | "tag:<tên thể loại>"
// page : số trang (null = trang 1)

load("config.js");

function execute(input, page) {
  var data = loadData();
  if (!data) return Response.error("Không tải được dữ liệu từ heliumtg.com");

  var mode = String(input || "latest");
  var tag = "";
  if (mode.indexOf("tag:") === 0) {
    tag = normalize(mode.substring(4));
    mode = "tag";
  }

  var entries = [];
  for (var slug in data) {
    if (!data.hasOwnProperty(slug)) continue;
    var m = data[slug];
    if (!m || !m.title) continue;

    if (mode === "completed" && m.status !== "Completed") continue;
    if (mode === "ongoing" && m.status !== "Ongoing") continue;
    if (mode === "picks" && !m.adminPick) continue;
    if (mode === "tag") {
      var ok = false;
      var tags = m.tags || [];
      for (var t = 0; t < tags.length; t++) {
        if (normalize(tags[t]) === tag) { ok = true; break; }
      }
      if (!ok) continue;
    }

    var last = latestChapter(m);
    entries.push({
      slug: slug,
      manga: m,
      time: last ? timeKey(last.createAt) : "",
      order: m.pickOrder !== undefined ? m.pickOrder : (m.pickOder !== undefined ? m.pickOder : 9999)
    });
  }

  if (mode === "all") {
    entries.sort(function (a, b) {
      var x = normalize(a.manga.title), y = normalize(b.manga.title);
      return x < y ? -1 : (x > y ? 1 : 0);
    });
  } else if (mode === "picks") {
    entries.sort(function (a, b) { return a.order - b.order; });
  } else {
    // Mới cập nhật trước
    entries.sort(function (a, b) {
      return a.time < b.time ? 1 : (a.time > b.time ? -1 : 0);
    });
  }

  return paginate(entries, page);
}
