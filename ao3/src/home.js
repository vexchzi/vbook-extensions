// home.js - Tab Khám Phá
load("config.js");

function execute() {
  var vi = "&work_search%5Blanguage_id%5D=vi";
  var en = "&work_search%5Blanguage_id%5D=en";
  function s(col) { return "&work_search%5Bsort_column%5D=" + col; }
  return Response.success([
    { title: "Tiếng Việt - Mới cập nhật", input: searchUrl("", vi + s("revised_at")), script: "gen.js" },
    { title: "Tiếng Việt - Nhiều kudos", input: searchUrl("", vi + s("kudos_count")), script: "gen.js" },
    { title: "Tiếng Việt - Đã hoàn", input: searchUrl("", vi + "&work_search%5Bcomplete%5D=T" + s("revised_at")), script: "gen.js" },
    { title: "Mới cập nhật (tất cả)", input: searchUrl("", s("revised_at")), script: "gen.js" },
    { title: "English - Nhiều kudos", input: searchUrl("", en + s("kudos_count")), script: "gen.js" },
    { title: "English - Nhiều lượt xem", input: searchUrl("", en + s("hits")), script: "gen.js" }
  ]);
}
