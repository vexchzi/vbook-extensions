// home.js
function execute() {
  return Response.success([
    { title: "Mới cập nhật", input: "latest", script: "gen.js" },
    { title: "Truyện Hot", input: "hot", script: "gen.js" },
    { title: "Thịnh hành", input: "trending", script: "gen.js" },
    { title: "Xem nhiều", input: "views", script: "gen.js" },
    { title: "Truyện mới", input: "new", script: "gen.js" },
    { title: "Hoàn thành", input: "completed", script: "gen.js" }
  ]);
}
