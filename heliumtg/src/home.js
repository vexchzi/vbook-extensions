// home.js - Các tab ở màn hình Khám Phá

function execute() {
  return Response.success([
    { title: "Mới cập nhật", input: "latest", script: "gen.js" },
    { title: "Admin's Picks", input: "picks", script: "gen.js" },
    { title: "Truyện hoàn thành", input: "completed", script: "gen.js" },
    { title: "Đang tiến hành", input: "ongoing", script: "gen.js" },
    { title: "Tất cả (A-Z)", input: "all", script: "gen.js" }
  ]);
}
