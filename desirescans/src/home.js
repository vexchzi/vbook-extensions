// home.js - Các tab ở màn hình Khám Phá
load("config.js");

function execute() {
  return Response.success([
    { title: "Latest Updates", input: HOST + "/series?type=" + COMIC_TYPES, script: "gen.js" },
    { title: "New Comics", input: HOST + "/series?sort=newest&type=" + COMIC_TYPES, script: "gen.js" },
    { title: "Popular", input: HOST + "/series?sort=popular&type=" + COMIC_TYPES, script: "gen.js" },
    { title: "Yaoi", input: HOST + "/genres/yaoi", script: "gen.js" }
  ]);
}
