// home.js
load("config.js");

function execute() {
  return Response.success([
    { title: "Mục lục (tất cả)", input: HOST + "/", script: "gen.js" },
    { title: "Manhwa", input: HOST + "/2020/08/30/manhwa-2/", script: "gen.js" }
  ]);
}
